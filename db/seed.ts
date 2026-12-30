import { db } from './index';
import { roles, members, settings, groups, dishes, deals } from './schema';
import { defaults, defaultRoles } from './defaults';
import { eq, notInArray } from 'drizzle-orm';
import { z } from 'zod';
if (!process.env.DATABASE_URL) throw Error('DATABASE_URL required');
await db.transaction(async (tx) => {
    await tx.insert(roles).values(defaultRoles).onConflictDoNothing();
    await tx
        .insert(settings)
        .values(defaults.config)
        .onConflictDoUpdate({ target: settings.id, set: { brand: defaults.config.brand, currency: defaults.config.currency } });
    for (const category of defaults.categories)
        await tx
            .insert(groups)
            .values(category)
            .onConflictDoUpdate({ target: groups.id, set: { name: category.name, position: category.position, active: true } });
    for (const item of defaults.items)
        await tx
            .insert(dishes)
            .values(item)
            .onConflictDoUpdate({
                target: dishes.productId,
                set: { badge: item.badge, engName: item.engName, description: item.description, image: item.image, category: item.category, price: item.price, sizes: item.sizes, spicy: item.spicy, cheese: item.cheese, active: true },
            });
    for (const deal of defaults.deals)
        await tx
            .insert(deals)
            .values(deal)
            .onConflictDoUpdate({ target: deals.id, set: { title: deal.title, ids: deal.ids, price: deal.price, position: deal.position, active: true } });
    await tx.delete(deals).where(notInArray(deals.id, defaults.deals.map((d) => d.id)));
    // Remove the old restaurant catalog; orders/users are untouched.
    await tx.delete(dishes).where(notInArray(dishes.productId, defaults.items.map((i) => i.productId)));
    await tx.delete(groups).where(notInArray(groups.id, defaults.categories.map((c) => c.id)));
    if (process.env.SUPER_ADMIN_EMAIL) {
        const email = z.email().parse(process.env.SUPER_ADMIN_EMAIL.trim().toLowerCase());
        const [current] = await tx.select().from(members).where(eq(members.role, 'owner'));
        if (current && current.email !== email) throw Error('A super admin already exists');
        await tx
            .insert(members)
            .values({ email, role: 'owner' })
            .onConflictDoUpdate({ target: members.email, set: { role: 'owner' } });
    }
});
console.log(`Seed complete: ${defaults.categories.length} Krunchy Palace categories, ${defaults.items.length} items. Old catalog removed.`);
