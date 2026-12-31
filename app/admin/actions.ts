'use server';

import { and, eq, ne, inArray, sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { revalidatePath, updateTag } from 'next/cache';
import { after } from 'next/server';
import { notifyOrder } from '@/lib/order-push';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';
import { generateThumbHash } from '@/lib/generate-thumbhash';
import { db } from '@/db';
import {
    groups,
    dishes,
    deals,
    members,
    roles,
    settings,
    orders,
    grants,
    session,
    user,
} from '@/db/schema';
import { staff } from '@/lib/auth';
import { catalog } from '@/db/store';
import { dishBadges } from '@/features/dining/badges';
import { permissions, statuses } from '@/features/order/options';

function value(form: FormData, key: string) {
    const raw = form.get(key);
    return typeof raw === 'string' ? raw.trim() : '';
}
function fail(tab: string, message: string): never {
    redirect(`/admin?tab=${tab}&error=${encodeURIComponent(message)}`);
}
function done(tab: string): never {
    updateTag('store');
    revalidatePath('/admin');
    redirect(`/admin?tab=${tab}&saved=1`);
}
function amount(raw: string, tab: string) {
    if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(raw))
        fail(tab, 'Enter a valid amount with up to two decimal places.');
    return Math.round(Number(raw) * 100);
}
async function uploadPhoto(file: FormDataEntryValue | null, tab: 'menu' | 'settings') {
    if (!(file instanceof File) || !file.size) return;
    if (file.size > 3000000 || !['image/jpeg', 'image/webp', 'image/png'].includes(file.type))
        fail(tab, 'Upload a JPG, PNG or WebP up to 3 MB.');
    try {
        const data = Buffer.from(await file.arrayBuffer());
        const thumbhash = await generateThumbHash(data);
        const result = await cloudinary.uploader.upload(
            `data:${file.type};base64,${data.toString('base64')}`,
            {
                folder: 'restaurant',
                resource_type: 'image',
                allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
            },
        );
        return { image: result.secure_url, thumbhash };
    } catch {
        fail(tab, 'Upload failed. Check Cloudinary configuration and file format.');
    }
}

export async function saveSettings(form: FormData) {
    await staff('settings');
    const brand = value(form, 'brand');
    const currency = value(form, 'currency').toUpperCase();
    if (!brand || brand.length > 70 || !Intl.supportedValuesOf('currency').includes(currency))
        fail('settings', 'Check the brand and currency code.');
    const delivery = amount(value(form, 'delivery'), 'settings');
    const photo = form.get('deliveryPhoto');
    const reset = form.has('resetDeliveryPhoto');
    if (reset && photo instanceof File && photo.size)
        fail('settings', 'Choose a replacement photo or restore the default, one at a time.');
    const deliveryPhoto = reset ? null : await uploadPhoto(photo, 'settings');
    await db
        .update(settings)
        .set({
            brand,
            currency,
            delivery,
            deliveryPhoto,
            accepting: form.has('accepting'),
        })
        .where(eq(settings.id, 'main'));
    done('settings');
}
export async function saveGroup(form: FormData) {
    await staff('menu');
    const name = value(form, 'name'),
        id = value(form, 'id');
    const position = Number(value(form, 'position'));
    if (
        !name ||
        name.length > 45 ||
        !Number.isInteger(position) ||
        position < 0 ||
        position > 10000
    )
        fail('categories', 'Check the category name and position.');
    const data = { name, position, active: form.has('active') };
    try {
        if (id) await db.update(groups).set(data).where(eq(groups.id, id));
        else await db.insert(groups).values({ ...data, id: crypto.randomUUID() });
    } catch {
        fail('categories', 'Could not save category. Check for a duplicate name.');
    }
    done('categories');
}
export async function saveDeal(form: FormData) {
    await staff('menu');
    const id = value(form, 'id');
    const title = value(form, 'title');
    const rawPrice = value(form, 'price');
    const price = rawPrice ? amount(rawPrice, 'deals') : null;
    if (price === 0) fail('deals', 'Enter a positive deal price or leave it blank.');
    const position = z.coerce.number().int().min(0).max(9999).safeParse(value(form, 'position'));
    const selected = z.array(z.string().min(1)).min(2).max(150).safeParse(form.getAll('dish'));
    if (!title || title.length > 100 || !position.success)
        fail('deals', 'Check the deal name and display order.');
    if (!selected.success || new Set(selected.data).size !== selected.data.length)
        fail('deals', 'Choose at least two different dishes.');
    const ids = selected.data;
    const active = form.has('active');
    const store = await catalog();
    const items = ids.map((key) => store.items.find((d) => d.productId === key));
    if (items.some((d) => !d)) fail('deals', 'A selected dish no longer exists.');
    if (
        active &&
        (!items[0]?.image ||
            items.some(
                (d) =>
                    !d?.active ||
                    d.price === null ||
                    !store.categories.some((c) => c.id === d.category && c.active),
            ))
    )
        fail('deals', 'Choose available dishes and a cover photo before publishing.');
    const data = { title, ids, price, active, position: position.data };
    if (id) {
        const [updated] = await db
            .update(deals)
            .set(data)
            .where(eq(deals.id, id))
            .returning({ id: deals.id });
        if (!updated) fail('deals', 'Deal not found.');
    } else {
        await db.insert(deals).values({ ...data, id: crypto.randomUUID() });
    }
    done('deals');
}

export async function deleteDeal(form: FormData) {
    await staff('menu');
    await db.delete(deals).where(eq(deals.id, value(form, 'id')));
    done('deals');
}

export async function saveDish(form: FormData) {
    await staff('menu');
    const badge = z.enum(['None', ...dishBadges]).safeParse(value(form, 'badge'));
    if (!badge.success) fail('menu', 'Choose a valid dish badge.');
    const id = value(form, 'id'),
        engName = value(form, 'name'),
        category = value(form, 'category'),
        description = value(form, 'description');
    if (!engName || engName.length > 100 || description.length > 600 || !category)
        fail('menu', 'Check the item details.');
    const price = amount(value(form, 'price'), 'menu');
    if (!price) fail('menu', 'Enter a positive price.');
    const cheese = value(form, 'cheese') ? amount(value(form, 'cheese'), 'menu') : null;
    const [current] = id ? await db.select().from(dishes).where(eq(dishes.productId, id)) : [];
    if (id && !current) fail('menu', 'Item not found.');
    const photo = await uploadPhoto(form.get('image'), 'menu');
    const data = {
        engName,
        badge: badge.data === 'None' ? null : badge.data,
        category,
        description,
        price,
        cheese,
        ...photo,
        spicy: form.has('spicy'),
        sizes: form.has('sizes'),
        active: form.has('active'),
    };
    if (id) await db.update(dishes).set(data).where(eq(dishes.productId, id));
    else await db.insert(dishes).values({ image: '', ...data, productId: crypto.randomUUID() });
    done('menu');
}
export async function assign(form: FormData) {
    await staff('staff');
    const email = z.email().safeParse(value(form, 'email').toLowerCase());
    const role = value(form, 'role');
    if (!email.success || role === 'owner' || !role)
        fail('staff', 'Choose a valid email and non-owner role.');
    const updated = await db.transaction(async (tx) => {
        const [assignment] = await tx
            .insert(members)
            .values({ email: email.data, role })
            .onConflictDoUpdate({
                target: members.email,
                set: { role },
                setWhere: ne(members.role, 'owner'),
            })
            .returning();
        if (assignment) {
            const sessions = tx
                .select({ id: session.id })
                .from(session)
                .innerJoin(user, eq(user.id, session.userId))
                .where(eq(sql`lower(${user.email})`, email.data));
            await tx.delete(grants).where(inArray(grants.sessionId, sessions));
        }
        return assignment;
    });
    if (!updated) fail('staff', 'The super admin cannot be changed here.');
    done('staff');
}
export async function createRole(form: FormData) {
    await staff('staff');
    const name = value(form, 'name');
    const allowed = permissions.filter((p) => p !== 'staff' && form.has(p));
    if (!name || name.length > 50 || !allowed.length || name.toLowerCase() === 'super admin')
        fail('staff', 'Choose a role name and at least one permission.');
    const [created] = await db
        .insert(roles)
        .values({ id: crypto.randomUUID(), name, permissions: allowed })
        .onConflictDoNothing()
        .returning();
    if (!created) fail('staff', 'That role already exists.');
    done('staff');
}
export async function updateStatus(form: FormData) {
    await staff('orders');
    const status = value(form, 'status'),
        number = value(form, 'number'),
        before = value(form, 'before');
    const allowed = statuses.slice(0, 3).findIndex((s) => s === before);
    if (allowed < 0 || (status !== 'Cancelled' && status !== statuses[allowed + 1]))
        fail('orders', 'Invalid order transition.');
    const [changed] = await db
        .update(orders)
        .set({ status, updatedAt: new Date() })
        .where(and(eq(orders.number, number), eq(orders.status, before)))
        .returning({ number: orders.number });
    if (!changed) fail('orders', 'Order already updated. Refresh and try again.');
    after(() => notifyOrder(number, status));
    revalidatePath('/admin');
}
