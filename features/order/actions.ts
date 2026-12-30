'use server';

import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { and, eq, sql } from 'drizzle-orm';
import { identity, staff } from '@/lib/auth';
import { db } from '@/db';
import { orders, carts } from '@/db/schema';
import { storefront } from '@/db/store';
import { fixedDealLine, makeLine, merge, optionsFor, quote, type Line } from './options';

const cartSchema = z
    .array(
        z.object({
            productId: z.string().max(80),
            dealIds: z.array(z.string().max(80)).min(2).max(150).optional(),
            size: z.string().max(32),
            preference: z.string().max(32),
            cheese: z.boolean(),
            notes: z.string().max(300),
            quantity: z.number().int().min(1).max(99),
            price: z.number().int().nonnegative(),
        }),
    )
    .max(150);
const deliverySchema = z.object({
    name: z.string().trim().min(1).max(100),
    address: z.string().trim().min(1).max(500),
    phone: z
        .string()
        .trim()
        .regex(/^\+?(?:[0-9] ?){7,15}$/),
    requestId: z.uuid(),
    currency: z.string().length(3),
    delivery: z.number().int(),
});

async function validate(input: unknown) {
    const parsed = cartSchema.safeParse(input);
    if (!parsed.success) return null;
    const { items, deals } = await storefront();
    const lines: Line[] = [];
    for (const row of parsed.data) {
        if (row.dealIds) {
            const deal = deals.find((d) => d.id === row.productId);
            if (
                !deal ||
                deal.ids.length !== row.dealIds.length ||
                row.dealIds.some((id, i) => id !== deal.ids[i])
            )
                return null;
            const line = fixedDealLine(deal, items, row.quantity);
            if (!line || line.price !== row.price) return null;
            lines.push(line);
            continue;
        }
        const dish = items.find((d) => d.productId === row.productId);
        if (!dish || !optionsFor(dish).flavors.includes(row.preference)) return null;
        const price = quote(dish, row.size, row.cheese);
        if (price === null || price !== row.price) return null;
        lines.push(makeLine({ ...row, name: dish.engName, price }, row.quantity));
    }
    return merge([], lines);
}

export async function saveCart(input: unknown, version: number, uid: string) {
    const actor = await identity();
    if (!actor || actor.id !== uid || !Number.isSafeInteger(version)) return null;
    const lines = await validate(input);
    if (!lines) return null;
    const [result] = await db
        .insert(carts)
        .values({ userId: actor.id, lines, version: 1 })
        .onConflictDoUpdate({
            target: carts.userId,
            set: { lines, version: sql`${carts.version}+1` },
            setWhere: eq(carts.version, version),
        })
        .returning({ version: carts.version });
    return result?.version ?? null;
}

export async function placeOrder(input: unknown, details: unknown, manual = false) {
    const actor = manual ? await staff('create') : await identity();
    const parsed = deliverySchema.safeParse(details);
    if (!parsed.success) return { error: 'Check your name, phone number and delivery address.' };
    if (!process.env.DATABASE_URL) return { error: 'Ordering is not configured yet.' };
    const { config } = await storefront();
    if (!config.accepting && !manual) return { error: 'We are currently closed for orders.' };
    const lines = await validate(input);
    const { currency, delivery, requestId, name, address, phone } = parsed.data;
    if (!lines?.length || config.currency !== currency || config.delivery !== delivery)
        return { error: 'The menu or pricing has changed. Refresh and re-add any changed dishes.' };
    const total = lines.reduce((sum, l) => sum + l.price * l.quantity, delivery);
    if (total > 2147483647) return { error: 'Order total is too large.' };
    const number = randomBytes(12).toString('hex').toUpperCase();
    const confirmed = await db.transaction(async (tx) => {
        const [result] = await tx
            .insert(orders)
            .values({
                requestId,
                number,
                name,
                phone,
                address,
                lines,
                currency,
                total,
                delivery,
                status: 'Received',
                customer: manual ? null : actor?.id,
                createdBy: manual ? actor?.id : null,
            })
            .onConflictDoNothing({ target: orders.requestId })
            .returning({ number: orders.number });
        if (!result) {
            const [existing] = await tx
                .select({ number: orders.number })
                .from(orders)
                .where(and(eq(orders.requestId, requestId), eq(orders.phone, phone)));
            return existing?.number;
        }
        if (actor && !manual)
            await tx
                .update(carts)
                .set({ lines: [], version: sql`${carts.version}+1` })
                .where(eq(carts.userId, actor.id));
        return result.number;
    });
    return confirmed ? { number: confirmed } : { error: 'Please refresh checkout and try again.' };
}
