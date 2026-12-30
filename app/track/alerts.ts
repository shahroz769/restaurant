'use server';

import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { orderAlerts, orders } from '@/db/schema';
import { pushConfig } from '@/lib/order-push';

// Only send to known browser push services, never arbitrary supplied URLs.
const subscriptionSchema = z.object({
    endpoint: z
        .url()
        .max(1500)
        .refine((endpoint) => {
            const url = URL.parse(endpoint);
            if (!url) return false;
            return (
                !url.username &&
                !url.password &&
                [
                    'https://fcm.googleapis.com',
                    'https://updates.push.services.mozilla.com',
                    'https://web.push.apple.com',
                ].includes(url.origin)
            );
        }),
    keys: z.object({
        auth: z.string().regex(/^[\w-]{22}$/),
        p256dh: z.string().regex(/^[\w-]{87}$/),
    }),
});

export async function orderAlert(
    number: string,
    input: unknown,
    action: 'check' | 'enable' | 'disable',
) {
    const parsed = subscriptionSchema.safeParse(input);
    if (
        !pushConfig() ||
        !parsed.success ||
        typeof number !== 'string' ||
        !/^[A-F0-9]{24}$/.test(number)
    )
        return null;
    const subscription = parsed.data;
    const id = createHash('sha256')
        .update(number + subscription.endpoint)
        .digest('hex');
    if (action === 'disable') {
        await db.delete(orderAlerts).where(eq(orderAlerts.id, id));
        return false;
    }
    if (action === 'check') {
        const [row] = await db
            .select({ id: orderAlerts.id })
            .from(orderAlerts)
            .where(eq(orderAlerts.id, id));
        return Boolean(row);
    }
    if (action !== 'enable') return null;
    return db.transaction(async (tx) => {
        const [order] = await tx
            .select({ status: orders.status })
            .from(orders)
            .where(eq(orders.number, number))
            .for('update');
        if (!order || order.status === 'Delivered' || order.status === 'Cancelled') return null;
        const existing = await tx
            .select({ id: orderAlerts.id })
            .from(orderAlerts)
            .where(eq(orderAlerts.orderNumber, number));
        if (existing.length >= 5 && !existing.some((row) => row.id === id)) return null;
        await tx
            .insert(orderAlerts)
            .values({ id, orderNumber: number, subscription })
            .onConflictDoUpdate({ target: orderAlerts.id, set: { subscription } });
        return true;
    });
}
