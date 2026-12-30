import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Refresh } from '@/components/Refresh';
import { pushConfig } from '@/lib/order-push';
import OrderAlerts from './OrderAlerts';

export default async function Track({
    searchParams,
}: {
    searchParams: Promise<{ number?: string }>;
}) {
    const number = String((await searchParams).number ?? '')
        .trim()
        .toUpperCase();
    const [order] =
        process.env.DATABASE_URL && /^[0-9A-F]{24}$/.test(number)
            ? await db
                  .select({ status: orders.status })
                  .from(orders)
                  .where(eq(orders.number, number))
            : [];
    const publicKey = pushConfig()?.publicKey;
    const active = order && order.status !== 'Delivered' && order.status !== 'Cancelled';
    return (
        <section className="mx-auto max-w-lg px-5 py-16">
            <Card>
                <CardHeader>
                    <CardTitle>Track your order</CardTitle>
                    <CardDescription>
                        Enter the number from your confirmation. No sign-in needed.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
                    <form action="/track" className="flex flex-col gap-4">
                        <Field>
                            <FieldLabel htmlFor="number">Order number</FieldLabel>
                            <Input
                                id="number"
                                name="number"
                                required
                                maxLength={24}
                                defaultValue={number}
                            />
                        </Field>
                        <Button type="submit">Check status</Button>
                    </form>
                    {order ? (
                        <div aria-live="polite">
                            Current status: <Badge>{order.status}</Badge>
                            {active && <Refresh />}
                        </div>
                    ) : (
                        number && <p>Order not found. Check the number and try again.</p>
                    )}
                    {active && publicKey && (
                        <OrderAlerts key={number} number={number} publicKey={publicKey} />
                    )}
                </CardContent>
            </Card>
        </section>
    );
}
