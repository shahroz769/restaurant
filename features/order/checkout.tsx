'use client';

import Link from 'next/link';
import { useEffect, useState, useRef, type SubmitEvent } from 'react';
import { placeOrder } from './actions';
import { useOnline } from '@/components/AppStatus';
import {
    ArrowLeft,
    Banknote,
    Check,
    CircleCheck,
    Copy,
    MapPin,
    Phone,
    ShieldCheck,
    ShoppingBag,
    User,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CartLines, Total, useCart } from '@/features/order/cart';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import { money } from './options';
import { cn } from '@/lib/utils';

export default function Checkout() {
    const online = useOnline();
    const {
        lines,
        ready,
        clear,
        manual,
        saving,
        store: { config },
    } = useCart();
    const [number, setNumber] = useState('');
    const [copied, setCopied] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [addressInvalid, setAddressInvalid] = useState(false);
    const request = useRef('');
    const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const itemCount = lines.reduce((sum, row) => sum + row.quantity, 0);
    const total = lines.reduce((sum, row) => sum + row.price * row.quantity, config.delivery);

    useEffect(
        () => () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        },
        [],
    );

    async function copyNumber() {
        if (!number) return;
        try {
            await navigator.clipboard.writeText(number);
            setCopied(true);
            if (copyTimer.current) clearTimeout(copyTimer.current);
            copyTimer.current = setTimeout(() => setCopied(false), 2000);
        } catch {
            /* Fallback: input/strong text is selectable. */
        }
    }

    async function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!online || !lines.length || number || busy || saving) return;
        const formData = new FormData(e.currentTarget);
        const rawAddress = formData.get('address');
        const trimmedAddress = typeof rawAddress === 'string' ? rawAddress.trim() : '';
        if (!trimmedAddress) {
            setAddressInvalid(true);
            setError('Enter a delivery address.');
            e.currentTarget.querySelector<HTMLTextAreaElement>('#address')?.focus();
            return;
        }
        setAddressInvalid(false);
        setBusy(true);
        setError('');
        request.current ||= crypto.randomUUID();
        try {
            const result = await placeOrder(
                lines,
                {
                    ...Object.fromEntries(formData),
                    address: trimmedAddress,
                    requestId: request.current,
                    currency: config.currency,
                    delivery: config.delivery,
                },
                manual,
            );
            if (!result.number) {
                setError(result.error ?? 'Please try again.');
                return;
            }
            setNumber(result.number);
            clear();
            window.scrollTo(0, 0);
        } catch {
            setError('Unable to confirm your order. Please retry.');
        } finally {
            setBusy(false);
        }
    }

    const backHref = manual ? '/admin' : '/#menu';
    const backLabel = manual ? 'Back to dashboard' : 'Back to menu';

    if (!ready)
        return (
            <section className="mx-auto min-h-[75svh] max-w-5xl px-4 pt-12 pb-32">
                <div role="status" className="mx-auto max-w-md rounded-3xl bg-card p-8 text-center shadow-sm">
                    <div className="mx-auto mb-4 size-12 rounded-full bg-muted animate-pulse" />
                    <p className="text-muted-foreground">Loading your cart…</p>
                </div>
            </section>
        );

    if (number)
        return (
            <section className="mx-auto flex min-h-[80svh] max-w-lg items-center justify-center px-4 py-12 pb-32">
                <div className="w-full rounded-3xl bg-card p-8 text-center shadow-sm ring-1 ring-border/60 md:p-10">
                    <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-palace-yellow text-[#230101] shadow-sm">
                        <CircleCheck className="size-8" />
                    </div>
                    <p className="mb-2 text-xs font-semibold tracking-wider text-primary uppercase">
                        - ORDER CONFIRMED -
                    </p>
                    <h1 className={`text-3xl font-bold md:text-4xl ${pangaiaBold.className}`}>
                        Order received
                    </h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Save this order number to track your delivery live. Pay cash when your food arrives.
                    </p>
                    <div className="mt-6 flex items-center justify-between gap-2 rounded-2xl bg-secondary/80 px-4 py-3 ring-1 ring-border/50 dark:bg-muted">
                        <strong className="min-w-0 truncate font-mono text-sm font-bold tracking-wider select-all sm:text-base">
                            {number}
                        </strong>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="shrink-0 rounded-full"
                            onClick={() => void copyNumber()}
                        >
                            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                            {copied ? 'Copied' : 'Copy'}
                        </Button>
                    </div>
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <Link
                            className={cn(
                                buttonVariants({ size: 'lg' }),
                                'h-12 rounded-full px-7 font-semibold',
                            )}
                            href={`/track?number=${number}`}
                        >
                            Track order
                        </Link>
                        <Link
                            className={cn(
                                buttonVariants({ variant: 'outline', size: 'lg' }),
                                'h-12 rounded-full border-input/70 px-7',
                            )}
                            href={backHref}
                        >
                            {backLabel}
                        </Link>
                    </div>
                </div>
            </section>
        );

    if (!lines.length)
        return (
            <section className="mx-auto flex min-h-[78svh] max-w-md items-center justify-center px-4 py-12 pb-32">
                <div className="w-full rounded-3xl bg-card p-8 text-center shadow-sm ring-1 ring-border/60">
                    <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-primary dark:bg-muted">
                        <ShoppingBag className="size-6" />
                    </div>
                    <CartLines />
                    <Link
                        className={cn(
                            buttonVariants({ size: 'lg' }),
                            'mt-6 h-12 rounded-full px-8 font-semibold',
                        )}
                        href={backHref}
                    >
                        {backLabel}
                    </Link>
                </div>
            </section>
        );

    return (
        <section className="mx-auto min-h-screen max-w-5xl px-4 pt-3 pb-32 md:pt-10">
            <Link
                href={backHref}
                className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-card ps-3 pe-4 text-xs font-semibold text-muted-foreground shadow-xs ring-1 ring-border/60 transition-colors hover:text-foreground"
            >
                <ArrowLeft className="size-3.5" />
                {backLabel}
            </Link>
            <div className="mb-8 flex flex-col items-center text-center md:mb-10">
                <p className="mb-2 text-xs font-semibold tracking-wider text-primary uppercase">
                    - CASH ON DELIVERY -
                </p>
                <h1
                    className={`text-balance text-4xl font-bold md:text-5xl ${pangaiaBold.className}`}
                >
                    Checkout
                </h1>
                <p className="mt-2 max-w-md text-sm text-muted-foreground text-pretty">
                    Enter your delivery details below and pay in cash when your order arrives.
                </p>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <form
                    onSubmit={submit}
                    className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60 md:p-8"
                >
                    <div className="mb-6 flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-palace-yellow text-[#230101]">
                            <MapPin className="size-5" />
                        </span>
                        <div>
                            <h2
                                className={`text-balance text-2xl leading-tight font-bold ${pangaiaMedium.className}`}
                            >
                                Delivery details
                            </h2>
                            <p className="text-xs text-muted-foreground text-pretty">
                                No account required to place an order.
                            </p>
                        </div>
                    </div>

                    <FieldGroup className="gap-5">
                        <Field>
                            <FieldLabel htmlFor="customer" className="flex items-center gap-1.5">
                                <User className="size-3.5 text-primary" />
                                Full name
                            </FieldLabel>
                            <Input
                                id="customer"
                                name="name"
                                autoComplete="name"
                                enterKeyHint="next"
                                placeholder="Your full name"
                                required
                                pattern=".*\S.*"
                                maxLength={100}
                                className="h-12 rounded-xl px-4"
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="mobile" className="flex items-center gap-1.5">
                                <Phone className="size-3.5 text-primary" />
                                Phone number
                            </FieldLabel>
                            <Input
                                type="tel"
                                inputMode="tel"
                                id="mobile"
                                name="phone"
                                autoComplete="tel"
                                enterKeyHint="next"
                                aria-describedby="mobile-hint"
                                placeholder="03XX XXXXXXX"
                                required
                                pattern="\+?(?:[0-9] ?){7,15}"
                                title="Enter 7 to 15 digits, optionally starting with +"
                                className="h-12 rounded-xl px-4"
                            />
                            <FieldDescription id="mobile-hint" className="text-xs">
                                7 to 15 digits, optionally starting with +.
                            </FieldDescription>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="address" className="flex items-center gap-1.5">
                                <MapPin className="size-3.5 text-primary" />
                                Delivery address
                            </FieldLabel>
                            <Textarea
                                id="address"
                                name="address"
                                autoComplete="street-address"
                                enterKeyHint="done"
                                placeholder="House/apartment, street, block and landmark"
                                required
                                maxLength={500}
                                aria-invalid={addressInvalid || undefined}
                                aria-describedby={addressInvalid ? 'address-error' : undefined}
                                className="min-h-24 rounded-xl px-4 py-3"
                                onChange={(e) => {
                                    const ok = Boolean(e.target.value.trim());
                                    e.target.setCustomValidity(ok ? '' : 'Enter a delivery address');
                                    if (ok && addressInvalid) setAddressInvalid(false);
                                }}
                                onBlur={(e) => {
                                    const ok = !e.target.value || Boolean(e.target.value.trim());
                                    e.target.setCustomValidity(ok ? '' : 'Enter a delivery address');
                                    setAddressInvalid(!ok);
                                }}
                            />
                            {addressInvalid && (
                                <p id="address-error" className="text-xs text-destructive">
                                    Enter a delivery address.
                                </p>
                            )}
                        </Field>

                        <div className="flex items-center gap-3.5 rounded-2xl bg-secondary/75 p-4 ring-1 ring-border/50 dark:bg-muted/70">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-xs">
                                <Banknote className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold">Cash on delivery</p>
                                <p className="text-xs text-muted-foreground">
                                    Pay when your order reaches your door.
                                </p>
                            </div>
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
                            >
                                {error}
                            </p>
                        )}

                        <Button
                            type="submit"
                            size="lg"
                            className="h-12 w-full rounded-full bg-action text-base font-semibold text-action-foreground hover:bg-action/90"
                            disabled={!online || busy || saving || (!manual && !config.accepting)}
                        >
                            {busy
                                ? 'Placing order…'
                                : !online
                                  ? 'Reconnect to place order'
                                  : !manual && !config.accepting
                                    ? 'Ordering is closed'
                                    : saving
                                      ? 'Syncing cart…'
                                      : `Place order · ${money(total, config.currency)}`}
                        </Button>
                        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5">
                                <ShieldCheck className="size-3.5 text-primary" />
                                Freshly prepared on confirmation
                            </span>
                            <span aria-hidden>·</span>
                            <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
                                Privacy
                            </Link>
                        </p>
                    </FieldGroup>
                </form>

                <aside className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-border/60 md:p-8 lg:sticky lg:top-6">
                    <div className="mb-3 flex items-center justify-between gap-2 border-b pb-4">
                        <h2 className={`text-2xl font-bold ${pangaiaMedium.className}`}>
                            Your order
                        </h2>
                        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold tabular-nums dark:bg-muted">
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </span>
                    </div>
                    <div className="[&_button]:size-10">
                        <CartLines />
                    </div>
                    <div className="mt-4 border-t pt-4">
                        <Total />
                    </div>
                </aside>
            </div>
        </section>
    );
}
