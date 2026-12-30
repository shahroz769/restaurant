import { configured, identity } from '@/lib/auth';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Login } from './login';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { money } from '@/features/order/options';

export default async function Account({
    searchParams,
}: {
    searchParams: Promise<{ login?: string }>;
}) {
    const actor = await identity();
    if (actor?.permissions.length && (await searchParams).login)
        redirect(actor.verified ? '/admin' : '/verify');
    const history = actor
        ? await db
              .select()
              .from(orders)
              .where(eq(orders.customer, actor.id))
              .orderBy(desc(orders.createdAt))
        : [];
    return (
        <section className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-10 pb-32">
            <Card>
                <CardHeader>
                    <CardTitle>{actor?.name ?? 'Your account'}</CardTitle>
                    <CardDescription>
                        {actor?.email ??
                            'Sign in to save your cart and view past orders, or continue as a guest.'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                    {configured() ? (
                        <Login signedIn={!!actor} />
                    ) : (
                        <p>Google sign-in is not configured.</p>
                    )}
                    <Link href="/track" className={buttonVariants({ variant: 'secondary' })}>
                        Track order
                    </Link>
                    {!!actor?.permissions.length && (
                        <Link href="/admin" className={buttonVariants({ variant: 'outline' })}>
                            Dashboard
                        </Link>
                    )}
                </CardContent>
            </Card>
            {actor && (
                <>
                    <h1 className="text-2xl font-semibold">Order history</h1>
                    {!history.length && <p>No orders yet.</p>}
                    {history.map((o) => (
                        <Card key={o.number}>
                            <CardHeader>
                                <CardTitle>
                                    {money(o.total, o.currency)}{' '}
                                    <Badge variant="secondary">{o.status}</Badge>
                                </CardTitle>
                                <CardDescription>
                                    {o.createdAt.toISOString().slice(0, 10)} · {o.number}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {o.lines.map((line) => (
                                    <p key={line.key}>
                                        {line.quantity} × {line.name} · {line.size}
                                        {line.contents && (
                                            <span className="block text-muted-foreground">
                                                {line.contents}
                                            </span>
                                        )}
                                    </p>
                                ))}
                                <Link
                                    className={buttonVariants({ variant: 'link' })}
                                    href={`/track?number=${o.number}`}
                                >
                                    Track order
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </>
            )}
        </section>
    );
}
