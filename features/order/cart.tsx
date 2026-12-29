'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button, buttonVariants } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetFooter,
    SheetTrigger,
    SheetDescription,
} from '@/components/ui/sheet';
import { money } from './options';

type Item = {
    productId: string;
    name: string;
    size: string;
    preference: string;
    notes: string;
    price: number | null;
};
type Line = Item & { key: string; quantity: number };
function isLine(value: unknown): value is Line {
    if (!value || typeof value !== 'object') return false;
    const row = value as Record<string, unknown>;
    return (
        typeof row.quantity === 'number' &&
        Number.isInteger(row.quantity) &&
        row.quantity > 0 &&
        ['productId', 'name', 'key', 'size', 'notes', 'preference'].every(
            (k) => typeof row[k] === 'string',
        ) &&
        (row.price === null || Number.isInteger(row.price))
    );
}
const storageKey = 'bait-cart-v1';
const CartContext = createContext<{
    lines: Line[];
    ready: boolean;
    add: (item: Item) => void;
    change: (key: string, quantity: number) => void;
    clear: () => void;
    open: boolean;
    setOpen: (open: boolean) => void;
} | null>(null);

export function useCart() {
    const cart = useContext(CartContext);
    if (!cart) throw new Error('Missing cart provider');
    return cart;
}

export function CartProvider({ children }: { children: ReactNode }) {
    const [lines, setLines] = useState<Line[]>([]);
    const [open, setOpen] = useState(false);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        try {
            const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
            if (Array.isArray(saved) && saved.every(isLine)) setLines(saved);
        } catch {
            /* Storage may be disabled. */
        }
        setReady(true);
    }, []);
    useEffect(() => {
        if (!ready) return;
        try {
            localStorage.setItem(storageKey, JSON.stringify(lines));
        } catch {
            /* Keep in memory. */
        }
    }, [lines, ready]);
    function add(item: Item) {
        const key = JSON.stringify(item);
        setLines((prev) =>
            prev.some((row) => row.key === key)
                ? prev.map((row) =>
                      row.key === key ? { ...row, quantity: row.quantity + 1 } : row,
                  )
                : [...prev, { ...item, key, quantity: 1 }],
        );
        setOpen(true);
    }
    function change(key: string, quantity: number) {
        setLines((prev) =>
            prev
                .map((row) => (row.key === key ? { ...row, quantity } : row))
                .filter((row) => row.quantity > 0),
        );
    }
    return (
        <CartContext.Provider
            value={{ lines, ready, add, change, clear: () => setLines([]), open, setOpen }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function CartLines() {
    const { lines, change } = useCart();
    if (!lines.length)
        return (
            <Empty>
                <EmptyHeader>
                    <EmptyTitle>Your cart is empty</EmptyTitle>
                    <EmptyDescription>Choose a dish from the menu to get started.</EmptyDescription>
                </EmptyHeader>
            </Empty>
        );
    return (
        <ul className="divide-y">
            {lines.map((row) => (
                <li key={row.key} className="flex flex-col gap-2 py-4 text-sm">
                    <div className="flex justify-between gap-3 font-semibold">
                        <span>{row.name}</span>
                        <span className="shrink-0">
                            {money(row.price === null ? null : row.price * row.quantity)}
                        </span>
                    </div>
                    <p className="text-muted-foreground">
                        {[row.size, row.preference].filter(Boolean).join(' · ')}
                    </p>
                    {row.notes && <p className="wrap-anywhere">Note: {row.notes}</p>}
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            size="icon"
                            disabled={row.quantity === 1}
                            aria-label={`Decrease ${row.name}`}
                            onClick={() => change(row.key, row.quantity - 1)}
                        >
                            <Minus />
                        </Button>
                        <span>{row.quantity}</span>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Increase ${row.name}`}
                            onClick={() => change(row.key, row.quantity + 1)}
                        >
                            <Plus />
                        </Button>
                        <Button
                            className="ml-auto"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${row.name}`}
                            onClick={() => change(row.key, 0)}
                        >
                            <Trash2 />
                        </Button>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function Total() {
    const { lines } = useCart();
    const market = lines.some((row) => row.price === null);
    const total = lines.reduce((sum, row) => sum + (row.price ?? 0) * row.quantity, 0);
    return (
        <div aria-live="polite">
            <div className="flex justify-between font-semibold">
                <span>{market ? 'Fixed-price subtotal' : 'Total'}</span>
                {money(total)}
            </div>
            {market && (
                <p className="mt-1 text-sm text-muted-foreground">
                    Market prices are extra. The final total is unconfirmed.
                </p>
            )}
        </div>
    );
}

export function CartSheet() {
    const { lines, open, setOpen } = useCart();
    const count = lines.reduce((sum, row) => sum + row.quantity, 0);
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                aria-label={`Cart, ${count} items`}
                render={
                    <Button size="icon" variant="ghost" className="relative size-12 rounded-full" />
                }
            >
                <ShoppingBag className="size-6" />
                {count > 0 && (
                    <span className="absolute bottom-0 right-0 min-w-5 rounded-full bg-primary px-1 text-xs leading-5 text-primary-foreground">
                        {count}
                    </span>
                )}
            </SheetTrigger>
            <SheetContent className="data-[side=right]:w-full data-[side=right]:sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Your cart ({count})</SheetTitle>
                    <SheetDescription>Cash on delivery</SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-5">
                    <CartLines />
                </div>
                <SheetFooter className="gap-4 pb-6">
                    {count > 0 && (
                        <>
                            <Total />
                            <Link
                                className={buttonVariants({ size: 'lg' })}
                                href="/checkout"
                                onClick={() => setOpen(false)}
                            >
                                Checkout
                            </Link>
                        </>
                    )}
                    <Link
                        className={buttonVariants({ variant: 'outline' })}
                        href="/#menu"
                        onClick={() => setOpen(false)}
                    >
                        Back to menu
                    </Link>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
