import { db } from './index';
import { roles, members, settings, groups, dishes } from './schema';
import { defaults, defaultRoles } from './defaults';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
if (!process.env.DATABASE_URL) throw Error('DATABASE_URL required');
await db.transaction(async (tx) => {
    await tx.insert(roles).values(defaultRoles).onConflictDoNothing();
    await tx.insert(settings).values(defaults.config).onConflictDoNothing();
    await tx.insert(groups).values(defaults.categories).onConflictDoNothing();
    await tx.insert(dishes).values(defaults.items).onConflictDoNothing();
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
console.log('Seed complete. Existing products and store settings preserved.');
