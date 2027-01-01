import { Suspense } from 'react';
import { eq } from 'drizzle-orm';
import Link from 'next/link';
import {
    ArrowLeft,
    Bike,
    ChefHat,
    CircleCheck,
    ClipboardCheck,
    Clock,
    PackageSearch,
    RefreshCw,
    Search,
    SearchX,
    XCircle,
} from 'lucide-react';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { Input } from '@/components/ui/input';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Refresh } from '@/components/Refresh';
import { pushConfig } from '@/lib/order-push';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import OrderAlerts from './OrderAlerts';
import { cn } from '@/lib/utils';

const steps = [
    { key: 'Received', label: 'Received', detail: 'Order confirmed', icon: ClipboardCheck },
    { key: 'Preparing', label: 'Preparing', detail: 'Cooking fresh', icon: ChefHat },
    { key: 'Out for delivery', label: 'On the way', detail: 'Rider dispatched', icon: Bike },
    { key: 'Delivered', label: 'Delivered', detail: 'Enjoy your meal', icon: CircleCheck },
] as const;

type TrackSearchParams = Promise<{ number?: string }>;

export const metadata = { title: 'Track order' };

export default function Track({ searchParams }: { searchParams: TrackSearchParams }) {
    return (
        <section className="mx-auto min-h-[82svh] max-w-2xl px-4 pt-3 pb-32 md:pt-12">
            <Link
                href="/#menu"
                className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-card ps-3 pe-4 text-xs font-semibold text-muted-foreground shadow-xs ring-1 ring-border/60 transition-colors hover:text-foreground"
            >
                <ArrowLeft className="size-3.5" />
                Back to menu
            </Link>
            <div className="mb-8 text-center md:mb-10">
                <p className="mb-2 text-xs font-semibold tracking-wider text-primary uppercase">
                    - LIVE ORDER STATUS -
                </p>
                <h1
                    className={`text-balance text-4xl leading-[1.1] font-bold tracking-[-0.02em] md:text-5xl ${pangaiaBold.className}`}
                >
                    Track your order
                </h1>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground text-pretty">
                    Enter the 24-character order number from your confirmation. No sign-in needed.
                </p>
            </div>

            <Suspense fallback={<TrackResultsSkeleton />}>
                <TrackResults searchParams={searchParams} />
            </Suspense>
        </section>
    );
}

export function TrackResultsSkeleton() {
    return (
        <>
            <div className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-border/60 md:p-7">
                <div className="mb-2 h-4 w-28 rounded bg-muted animate-pulse" />
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="h-12 flex-1 rounded-full bg-muted animate-pulse" />
                    <div className="h-12 w-full rounded-full bg-muted animate-pulse sm:w-36" />
                </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="h-24 rounded-2xl bg-card/80 p-4 ring-1 ring-border/50 animate-pulse"
                    />
                ))}
            </div>
        </>
    );
}

async function TrackResults({ searchParams }: { searchParams: TrackSearchParams }) {
    const number = String((await searchParams).number ?? '')
        .trim()
        .toUpperCase();
    const [order] =
        process.env.DATABASE_URL && /^[0-9A-F]{24}$/.test(number)
            ? await db
                  .select({ status: orders.status, createdAt: orders.createdAt })
                  .from(orders)
                  .where(eq(orders.number, number))
            : [];
    const publicKey = pushConfig()?.publicKey;
    const active = order && order.status !== 'Delivered' && order.status !== 'Cancelled';
    const cancelled = order?.status === 'Cancelled';
    const currentStep = order ? steps.findIndex((s) => s.key === order.status) : -1;

    return (
        <>
            <form
                action="/track"
                className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-border/60 md:p-7"
            >
                <Field>
                    <FieldLabel htmlFor="number" className="text-sm font-semibold">
                        Order number
                    </FieldLabel>
                    <div className="mt-1 flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search
                                aria-hidden
                                className="pointer-events-none absolute top-1/2 start-4 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                id="number"
                                name="number"
                                required
                                maxLength={24}
                                pattern="[0-9A-Fa-f]{24}"
                                autoCapitalize="characters"
                                autoCorrect="off"
                                spellCheck={false}
                                enterKeyHint="search"
                                aria-describedby="number-hint"
                                defaultValue={number}
                                placeholder="e.g. A1B2C3D4E5F6…"
                                className="h-12 rounded-full ps-11 pe-4 font-mono text-base tracking-wider uppercase placeholder:normal-case md:text-sm"
                            />
                        </div>
                        <Button
                            type="submit"
                            size="lg"
                            className="h-12 shrink-0 rounded-full bg-action px-7 font-semibold text-action-foreground hover:bg-action/90"
                        >
                            Check status
                        </Button>
                    </div>
                    <FieldDescription id="number-hint" className="mt-1 text-xs">
                        24-character hex code from your order confirmation.
                    </FieldDescription>
                </Field>
            </form>

            {order ? (
                <div
                    aria-live="polite"
                    className="mt-6 rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60 md:p-8"
                >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-muted-foreground">
                                Order number
                            </p>
                            <p className="mt-0.5 truncate font-mono text-sm font-bold tracking-wider sm:text-base">
                                {number}
                            </p>
                            {order.createdAt && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Placed on {order.createdAt.toISOString().slice(0, 10)}
                                </p>
                            )}
                        </div>
                        <Badge
                            variant={cancelled ? 'destructive' : 'default'}
                            className={
                                cancelled
                                    ? 'h-7 px-3.5 text-xs font-semibold'
                                    : order.status === 'Delivered'
                                      ? 'h-7 bg-emerald-600 px-3.5 text-xs font-semibold text-white'
                                      : 'h-7 bg-palace-yellow px-3.5 text-xs font-semibold text-[#230101]'
                            }
                        >
                            {order.status}
                        </Badge>
                    </div>

                    {cancelled ? (
                        <div className="mt-6 flex items-start gap-3.5 rounded-2xl bg-destructive/10 p-5 text-destructive">
                            <XCircle className="mt-0.5 size-6 shrink-0" />
                            <div>
                                <p className={`text-lg font-bold ${pangaiaMedium.className}`}>
                                    Order cancelled
                                </p>
                                <p className="mt-1 text-sm text-foreground/80">
                                    This order was cancelled. Place a fresh order from the menu whenever you’re ready.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <ol className="mt-7 grid gap-5 sm:grid-cols-4 sm:gap-2">
                            {steps.map(({ key, label, detail, icon: Icon }, index) => {
                                const done = currentStep > index || order.status === 'Delivered';
                                const current = currentStep === index && order.status !== 'Delivered';
                                return (
                                    <li
                                        key={key}
                                        className="relative flex items-center gap-4 sm:flex-col sm:gap-2.5 sm:text-center"
                                    >
                                        {index < steps.length - 1 && (
                                            <span
                                                aria-hidden
                                                className={`absolute top-10 left-5 h-5 w-0.5 sm:top-5 sm:left-[calc(50%+1.5rem)] sm:h-0.5 sm:w-[calc(100%-3rem)] ${
                                                    done ? 'bg-action' : 'bg-border'
                                                }`}
                                            />
                                        )}
                                        <span
                                            className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                                                current
                                                    ? 'bg-palace-yellow text-[#230101] ring-4 ring-palace-yellow/30'
                                                    : done
                                                      ? 'bg-action text-action-foreground'
                                                      : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            <Icon className="size-5" />
                                        </span>
                                        <div className="min-w-0">
                                            <p
                                                className={`text-sm font-semibold ${
                                                    current || done
                                                        ? 'text-foreground'
                                                        : 'text-muted-foreground'
                                                }`}
                                            >
                                                {label}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{detail}</p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    )}

                    {active && (
                        <div className="mt-7 flex flex-col gap-4 border-t pt-5">
                            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                <RefreshCw className="size-3.5 text-primary" />
                                Status refreshes automatically every 20 seconds
                            </p>
                            <Refresh />
                            {publicKey && (
                                <OrderAlerts key={number} number={number} publicKey={publicKey} />
                            )}
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap justify-center gap-3 border-t pt-5">
                        <Link
                            href="/#menu"
                            className={cn(
                                buttonVariants({ variant: 'outline' }),
                                'h-11 rounded-full border-input/70 px-6',
                            )}
                        >
                            Back to menu
                        </Link>
                        <Link
                            href="/account"
                            className={cn(
                                buttonVariants({ variant: 'ghost' }),
                                'h-11 rounded-full px-6',
                            )}
                        >
                            My orders
                        </Link>
                    </div>
                </div>
            ) : number ? (
                <div className="mt-6 rounded-3xl bg-card p-8 text-center shadow-sm ring-1 ring-border/60">
                    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-primary dark:bg-muted">
                        <SearchX className="size-6" />
                    </div>
                    <h2 className={`text-2xl font-bold ${pangaiaMedium.className}`}>
                        Order not found
                    </h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                        Double-check the 24-character order number from your confirmation screen and try again.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/account"
                            className={cn(
                                buttonVariants({ variant: 'outline' }),
                                'h-11 rounded-full border-input/70 px-6',
                            )}
                        >
                            View order history
                        </Link>
                        <Link
                            href="/#menu"
                            className={cn(
                                buttonVariants(),
                                'h-11 rounded-full px-6 font-semibold',
                            )}
                        >
                            Browse menu
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {[
                        {
                            icon: PackageSearch,
                            title: 'No sign-in needed',
                            desc: 'Track using just your order number.',
                        },
                        {
                            icon: Clock,
                            title: 'Live updates',
                            desc: 'Refreshes automatically while active.',
                        },
                        {
                            icon: Bike,
                            title: 'Cash on delivery',
                            desc: 'Pay when your meal arrives hot.',
                        },
                    ].map(({ icon: Icon, title, desc }) => (
                        <div
                            key={title}
                            className="flex items-start gap-3 rounded-2xl bg-card/80 p-4 ring-1 ring-border/50 sm:flex-col sm:items-center sm:text-center"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary dark:bg-muted">
                                <Icon className="size-4" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold">{title}</p>
                                <p className="text-xs text-muted-foreground">{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}
