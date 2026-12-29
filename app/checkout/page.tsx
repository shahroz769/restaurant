'use client';

import Link from 'next/link';
import { useState, type SubmitEvent } from 'react';
import { Banknote, CircleCheck } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CartLines, Total, useCart } from '@/features/order/cart';
import pangaiaBold from '@/app/fonts/pangaiaBold';

export default function Checkout() {
    const { lines, ready, clear } = useCart();
    const [number, setNumber] = useState('');
    function submit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!lines.length || number) return;
        setNumber(`BA-${Math.floor(100000 + Math.random() * 900000)}`);
        clear();
        window.scrollTo(0, 0);
    }
    const back = (
        <Link className={buttonVariants({ variant: 'outline' })} href="/#menu">
            Back to menu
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
                        <h1 className="text-3xl font-semibold">Demo order #{number}</h1>
                        <p>
                            Cash on delivery. This is a sample confirmation. No order was sent to
                            the restaurant.
                        </p>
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
                        <p className="text-sm text-muted-foreground">
                            Demo checkout. Your details stay on this page and no delivery will be
                            scheduled.
                        </p>
                        <Button type="submit" size="lg">
                            Place demo order
                        </Button>
                    </FieldGroup>
                </form>
            </div>
        </section>
    );
}
