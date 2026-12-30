'use client';

import Link from 'next/link';
import { useState, useRef, type SubmitEvent } from 'react';
import { placeOrder } from './actions';
import { useOnline } from '@/components/AppStatus';
import { Banknote, CircleCheck } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CartLines, Total, useCart } from '@/features/order/cart';
import pangaiaBold from '@/app/fonts/pangaiaBold';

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
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const request = useRef('');
    async function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!online || !lines.length || number || busy || saving) return;
        setBusy(true);
        request.current ||= crypto.randomUUID();
        try {
            const result = await placeOrder(
                lines,
                {
                    ...Object.fromEntries(new FormData(e.currentTarget)),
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
    const back = (
        <Link
            className={buttonVariants({ variant: 'outline' })}
            href={manual ? '/admin' : '/#menu'}
        >
            {manual ? 'Back to dashboard' : 'Back to menu'}
        </Link>
    );
    if (!ready)
        return (
            <p role="status" className="min-h-screen p-10">
                Loading cart…
            </p>
        );
    if (number || !lines.length)
        return (
            <section className="mx-auto flex min-h-[80svh] max-w-md flex-col items-center justify-center gap-5 px-5 text-center">
                {number ? (
                    <>
                        <CircleCheck className="size-12 text-primary" />
                        <h1 className="text-3xl font-semibold">Order received</h1>
                        <p>Save your order number for tracking:</p>
                        <strong className="font-mono">{number}</strong>
                        <p>Pay cash on delivery.</p>
                        <Link className={buttonVariants()} href={`/track?number=${number}`}>
                            Track order
                        </Link>
                    </>
                ) : (
                    <CartLines />
                )}
                {back}
            </section>
        );
    return (
        <section className="mx-auto min-h-screen max-w-5xl px-4 pt-10 pb-32">
            <h1 className={`mb-8 text-5xl ${pangaiaBold.className}`}>Checkout</h1>
            <div className="grid items-start gap-6 md:grid-cols-2">
                <section className="rounded-3xl bg-background p-6">
                    <h2 className="text-xl font-semibold">Your order</h2>
                    <CartLines />
                    <Total />
                </section>
                <form onSubmit={submit} className="rounded-3xl bg-background p-6">
                    <h2 className="mb-5 text-xl font-semibold">Delivery details</h2>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="customer">Name</FieldLabel>
                            <Input
                                id="customer"
                                name="name"
                                autoComplete="name"
                                required
                                pattern=".*\S.*"
                                maxLength={100}
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="mobile">Phone number</FieldLabel>
                            <Input
                                type="tel"
                                id="mobile"
                                name="phone"
                                autoComplete="tel"
                                required
                                pattern="\+?(?:[0-9] ?){7,15}"
                                title="Enter 7 to 15 digits, optionally starting with +"
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="address">Delivery address</FieldLabel>
                            <Textarea
                                id="address"
                                name="address"
                                autoComplete="street-address"
                                placeholder="Building, road, block and city"
                                required
                                maxLength={500}
                                onChange={(e) =>
                                    e.target.setCustomValidity(
                                        e.target.value.trim() ? '' : 'Enter a delivery address',
                                    )
                                }
                            />
                        </Field>
                        <div className="flex items-center gap-3 rounded-xl bg-muted p-4">
                            <Banknote />
                            Cash on delivery
                        </div>
                        {error && <p role="alert">{error}</p>}
                        <Button
                            type="submit"
                            size="lg"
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
                                      : 'Place order'}
                        </Button>
                    </FieldGroup>
                </form>
            </div>
        </section>
    );
}
