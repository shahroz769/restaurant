import { Suspense } from 'react';
import { configured, identity } from '@/lib/auth';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { storefront } from '@/db/store';
import { eq, desc } from 'drizzle-orm';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
    ArrowRight,
    Banknote,
    Clock,
    LayoutDashboard,
    PackageSearch,
    ShoppingBag,
    UtensilsCrossed,
} from 'lucide-react';
import { ThumbHashImage } from '@/components/PreviewImage';
import assets from '@/lib/asset-previews.json';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import { Login } from './login';
import { buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { money } from '@/features/order/options';
import { cn } from '@/lib/utils';

function statusBadgeClass(status: string) {
    if (status === 'Cancelled') return 'bg-destructive/15 text-destructive';
    if (status === 'Delivered') return 'bg-emerald-600 text-white';
    return 'bg-palace-yellow text-[#230101]';
}

type AccountSearchParams = Promise<{ login?: string }>;

export const metadata = { title: 'Account' };

export default function Account({ searchParams }: { searchParams: AccountSearchParams }) {
    return (
        <Suspense fallback={<AccountSkeleton />}>
            <AccountContent searchParams={searchParams} />
        </Suspense>
    );
}

export function AccountSkeleton() {
    return (
        <section className="mx-auto flex min-h-[82svh] max-w-4xl items-center px-4 pt-14 pb-32 md:py-16">
            <div className="grid w-full overflow-hidden rounded-3xl bg-card shadow-xl ring-1 ring-border/40 md:min-h-[420px] md:grid-cols-2">
                <div className="min-h-64 bg-[#1b1918] p-8 md:p-10">
                    <div className="h-3 w-28 rounded bg-white/15 animate-pulse" />
                    <div className="mt-4 h-10 w-3/4 rounded bg-white/15 animate-pulse" />
                    <div className="mt-3 h-4 w-5/6 rounded bg-white/10 animate-pulse" />
                </div>
                <div className="flex flex-col justify-center gap-4 p-7 md:p-10">
                    <div className="mx-auto h-3 w-24 rounded bg-muted animate-pulse" />
                    <div className="mx-auto h-8 w-44 rounded bg-muted animate-pulse" />
                    <div className="mt-2 h-12 w-full rounded-full bg-muted animate-pulse" />
                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                        <div className="h-11 rounded-full bg-muted animate-pulse" />
                        <div className="h-11 rounded-full bg-muted animate-pulse" />
                    </div>
                </div>
            </div>
        </section>
    );
}

async function AccountContent({ searchParams }: { searchParams: AccountSearchParams }) {
    const [actor, store] = await Promise.all([identity(), storefront()]);
    if (actor?.permissions.length && (await searchParams).login)
        redirect(actor.verified ? '/admin' : '/verify');
    const history = actor
        ? await db
              .select()
              .from(orders)
              .where(eq(orders.customer, actor.id))
              .orderBy(desc(orders.createdAt))
        : [];
    const backdropHash = store.config.deliveryPhoto?.thumbhash ?? assets['/images/bg.avif'];

    if (!actor) {
        return (
            <section className="mx-auto flex min-h-[82svh] max-w-4xl items-center px-4 pt-14 pb-32 md:py-16">
                <div className="relative isolate grid w-full overflow-hidden rounded-3xl bg-[#1b1918] shadow-xl ring-1 ring-border/40 md:grid-cols-2">
                    <div className="pointer-events-none absolute inset-0 -z-10 opacity-75">
                        <ThumbHashImage hash={backdropHash} />
                    </div>
                    <div className="pointer-events-none absolute inset-0 -z-10 bg-black/55" />

                    <div className="flex flex-col justify-center gap-6 p-8 text-white md:p-10">
                        <div>
                            <p className="mb-2 text-xs font-semibold tracking-wider text-palace-yellow uppercase">
                                - {store.config.brand} -
                            </p>
                            <h1
                                className={`text-balance text-4xl leading-[1.1] font-bold tracking-[-0.02em] md:text-5xl ${pangaiaBold.className}`}
                            >
                                Order faster, track live
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-white/80 text-pretty">
                                Sign in to keep your cart synced and revisit your favorite orders anytime.
                            </p>
                        </div>
                        <ul className="space-y-3 text-sm text-white/90">
                            {[
                                { icon: ShoppingBag, text: 'Save your cart across visits' },
                                { icon: Clock, text: 'View your full order history' },
                                { icon: Banknote, text: 'Cash on delivery on every order' },
                            ].map(({ icon: Icon, text }) => (
                                <li key={text} className="flex items-center gap-3">
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-palace-yellow">
                                        <Icon className="size-4" />
                                    </span>
                                    <span>{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex flex-col justify-center rounded-t-3xl bg-card p-7 md:rounded-l-3xl md:rounded-tr-none md:p-10">
                        <p className="mb-2 text-center text-xs font-semibold tracking-wider text-primary uppercase">
                            - YOUR ACCOUNT -
                        </p>
                        <h2
                            className={`text-center text-3xl font-bold ${pangaiaMedium.className}`}
                        >
                            Welcome back
                        </h2>
                        <p className="mt-2 mb-6 text-center text-sm text-muted-foreground">
                            Sign in with Google or continue straight to the menu as a guest.
                        </p>
                        {configured() ? (
                            <Login signedIn={false} className="w-full" />
                        ) : (
                            <p className="rounded-xl bg-muted p-4 text-center text-sm text-muted-foreground">
                                Google sign-in is not configured.
                            </p>
                        )}
                        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="h-px flex-1 bg-border" />
                            <span>or continue as guest</span>
                            <span className="h-px flex-1 bg-border" />
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                            <Link
                                href="/track"
                                className={cn(
                                    buttonVariants({ variant: 'outline' }),
                                    'h-11 rounded-full border-input/70',
                                )}
                            >
                                <PackageSearch className="size-4" />
                                Track order
                            </Link>
                            <Link
                                href="/#menu"
                                className={cn(
                                    buttonVariants(),
                                    'h-11 rounded-full font-semibold',
                                )}
                            >
                                <UtensilsCrossed className="size-4" />
                                Browse menu
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    const initial = (actor.name || actor.email || 'U').trim().charAt(0).toUpperCase();

    return (
        <section className="mx-auto flex min-h-[82svh] max-w-3xl flex-col gap-6 px-4 pt-14 pb-32 md:pt-12">
            <div className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60 md:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-palace-yellow text-xl font-bold text-[#230101]">
                            {initial}
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                                - SIGNED IN -
                            </p>
                            <h1
                                className={`truncate text-2xl font-bold md:text-3xl ${pangaiaBold.className}`}
                            >
                                {actor.name}
                            </h1>
                            <p className="truncate text-sm text-muted-foreground">{actor.email}</p>
                        </div>
                    </div>
                    <Login signedIn className="shrink-0" />
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 border-t pt-5">
                    <Link
                        href="/#menu"
                        className={cn(buttonVariants(), 'h-11 rounded-full px-6 font-semibold')}
                    >
                        <UtensilsCrossed className="size-4" />
                        Browse menu
                    </Link>
                    <Link
                        href="/track"
                        className={cn(
                            buttonVariants({ variant: 'outline' }),
                            'h-11 rounded-full border-input/70 px-6',
                        )}
                    >
                        <PackageSearch className="size-4" />
                        Track order
                    </Link>
                    {!!actor.permissions.length && (
                        <Link
                            href="/admin"
                            className={cn(
                                buttonVariants({ variant: 'secondary' }),
                                'h-11 rounded-full px-6',
                            )}
                        >
                            <LayoutDashboard className="size-4" />
                            Dashboard
                        </Link>
                    )}
                </div>
            </div>

            <div className="flex items-baseline justify-between gap-3 px-1">
                <h2 className={`text-balance text-3xl leading-[1.15] font-bold tracking-[-0.02em] ${pangaiaBold.className}`}>
                    Order history
                </h2>
                <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold tabular-nums ring-1 ring-border/60">
                    {history.length} {history.length === 1 ? 'order' : 'orders'}
                </span>
            </div>

            {!history.length ? (
                <div className="rounded-3xl bg-card p-10 text-center shadow-sm ring-1 ring-border/60">
                    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-primary dark:bg-muted">
                        <ShoppingBag className="size-6" />
                    </div>
                    <p className={`text-xl font-bold ${pangaiaMedium.className}`}>No orders yet</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Once you place an order, it will appear here for easy tracking.
                    </p>
                    <Link
                        href="/#menu"
                        className={cn(
                            buttonVariants(),
                            'mt-6 h-11 rounded-full px-7 font-semibold',
                        )}
                    >
                        Explore the menu
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {history.map((o) => (
                        <article
                            key={o.number}
                            className="rounded-3xl bg-card p-5 shadow-sm ring-1 ring-border/60 md:p-6"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <span className="text-lg font-bold text-primary tabular-nums dark:text-price">
                                            {money(o.total, o.currency)}
                                        </span>
                                        <Badge className={`h-6 px-3 text-xs font-semibold ${statusBadgeClass(o.status)}`}>
                                            {o.status}
                                        </Badge>
                                    </div>
                                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                                        {o.createdAt.toISOString().slice(0, 10)} · {o.number}
                                    </p>
                                </div>
                                <Link
                                    className={cn(
                                        buttonVariants({ variant: 'outline', size: 'sm' }),
                                        'h-10 rounded-full border-input/70 ps-4 pe-3.5',
                                    )}
                                    href={`/track?number=${o.number}`}
                                >
                                    Track
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>
                            <ul className="mt-4 space-y-1.5 text-sm">
                                {o.lines.map((line) => (
                                    <li key={line.key} className="leading-snug">
                                        <span className="font-semibold tabular-nums">
                                            {line.quantity}×
                                        </span>{' '}
                                        {line.name}{' '}
                                        <span className="text-muted-foreground">· {line.size}</span>
                                        {line.contents && (
                                            <span className="block text-xs text-muted-foreground">
                                                {line.contents}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
