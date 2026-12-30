import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orderAlerts, orders } from '@/db/schema';

export function pushConfig() {
    const {
        VAPID_PUBLIC_KEY: publicKey,
        VAPID_PRIVATE_KEY: privateKey,
        VAPID_SUBJECT: subject,
    } = process.env;
    return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

export async function notifyOrder(number: string, status: string) {
    const vapidDetails = pushConfig();
    if (!vapidDetails) return;
    const [current] = await db
        .select({ status: orders.status })
        .from(orders)
        .where(eq(orders.number, number));
    if (current?.status !== status) return;
    const where = eq(orderAlerts.orderNumber, number);
    const terminal = status === 'Delivered' || status === 'Cancelled';
    const targets = terminal
        ? await db.delete(orderAlerts).where(where).returning()
        : await db.select().from(orderAlerts).where(where);
    if (!targets.length) return;
    const { sendNotification, WebPushError } = await import('web-push');
    await Promise.all(
        targets.map(async ({ id, subscription }) => {
            try {
                await sendNotification(subscription, JSON.stringify({ number, status }), {
                    vapidDetails,
                    TTL: 900,
                    timeout: 5000,
                    topic: id.slice(0, 32),
                });
            } catch (error) {
                if (error instanceof WebPushError && [404, 410].includes(error.statusCode)) {
                    await db.delete(orderAlerts).where(eq(orderAlerts.id, id));
                } else {
                    console.warn(
                        'Order alert delivery failed',
                        error instanceof WebPushError ? error.statusCode : 'transport',
                    );
                }
            }
        }),
    );
}
