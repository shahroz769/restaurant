import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { carts } from '@/db/schema';
import { identity } from '@/lib/auth';
import { AccountCartHydrator } from './account-cart-hydrator';

export async function AccountCartSync() {
    const actor = await identity();
    if (!actor) return null;
    const [existing] = await db.select().from(carts).where(eq(carts.userId, actor.id));
    return <AccountCartHydrator uid={actor.id} existing={existing} />;
}
