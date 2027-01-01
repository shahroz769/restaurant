'use client';

import {
    createContext,
    memo,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useState,
    useRef,
    type ReactNode,
} from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import SectionLink from '@/components/SectionLink';
import NavHint from '@/components/NavHint';
import PreviewImage from '@/components/PreviewImage';
import { Button, buttonVariants } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty';
import { SheetHeader, SheetFooter } from '@/components/ui/sheet';
import { Drawer } from '@base-ui/react/drawer';
import OrderDrawer, { schedulePrepareSwipeStyles } from '@/components/OrderDrawer';
import { leaveSheet } from '@/components/use-sheet-back';
import Quantity from './quantity';
import { money, merge, makeLine, type Item, type Line, type Store } from './options';
import { saveCart } from './actions';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import { cn } from '@/lib/utils';
function isLine(value: unknown): value is Line {
    if (!value || typeof value !== 'object') return false;
    const row = value as Record<string, unknown>;
    return (
        typeof row.quantity === 'number' &&
        Number.isInteger(row.quantity) &&
        row.quantity > 0 &&
        (row.contents === undefined || typeof row.contents === 'string') &&
        ['productId', 'name', 'key', 'size', 'notes', 'preference'].every(
            (k) => typeof row[k] === 'string',
        ) &&
        typeof row.cheese === 'boolean' &&
        Number.isInteger(row.price)
    );
}
const storageKey = 'restaurant-cart-v2';
const StoreContext = createContext<Store | null>(null);
const DishMapContext = createContext<Map<string, Item & { image: string; thumbhash: string | null }> | null>(null);
const CartOpen = createContext(false);
export function useStore() {
    const store = useContext(StoreContext);
    if (!store) throw new Error('Missing store');
    return store;
}
export function useCartOpen() {
    return useContext(CartOpen);
}
const CartContext = createContext<{
    lines: Line[];
    store: Store;
    manual: boolean;
    saving: boolean;
    ready: boolean;
    add: (item: Item | Item[], quantity?: number, deferOpen?: boolean) => void;
    change: (key: string, quantity: number) => void;
    clear: () => void;
    setOpen: (open: boolean) => void;
} | null>(null);

const CartHydrateContext = createContext<
    ((uid: string, existing?: { lines: Line[]; version: number }) => void) | null
>(null);

export function useCartHydrate() {
    const hydrate = useContext(CartHydrateContext);
    if (!hydrate) throw new Error('Missing cart provider');
    return hydrate;
}

export function useCart() {
    const cart = useContext(CartContext);
    if (!cart) throw new Error('Missing cart provider');
    return cart;
}

export function CartProvider({
    children,
    store,
    uid,
    existing,
    manual = false,
}: {
    children: ReactNode;
    store: Store;
    uid?: string;
    existing?: { lines: Line[]; version: number };
    manual?: boolean;
}) {
    const [activeUid, setActiveUid] = useState<string | undefined>(uid);
    const [lines, setLines] = useState<Line[]>([]);
    const [open, setOpen] = useState(false);
    const [ready, setReady] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const version = useRef(existing?.version ?? 0);
    const pending = useRef(Promise.resolve());
    const previous = useRef(existing?.lines ?? []);
    const initialized = useRef(false);
    const skip = useRef(false);
    const openTimer = useRef<number | null>(null);
    useEffect(() => {
        const cancelIdle = schedulePrepareSwipeStyles();
        return () => {
            cancelIdle?.();
            if (openTimer.current !== null) clearTimeout(openTimer.current);
        };
    }, []);
    const setCartOpen = useCallback((nextOpen: boolean) => {
        if (openTimer.current !== null) {
            clearTimeout(openTimer.current);
            openTimer.current = null;
        }
        setOpen(nextOpen);
    }, []);
    const hydrateAccount = useCallback(
        (nextUid: string, serverCart?: { lines: Line[]; version: number }) => {
            if (manual) return;
            version.current = serverCart?.version ?? 0;
            const serverLines = serverCart?.lines ?? [];
            previous.current = serverLines;
            setLines((current) => (current.length ? merge(serverLines, current) : serverLines));
            setActiveUid(nextUid);
        },
        [manual],
    );
    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;
        let guest: Line[] = [];
        try {
            const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
            if (!manual && Array.isArray(saved) && saved.every(isLine)) guest = saved;
        } catch {
            /* Storage may be disabled. */
        }
        setLines(guest.length ? merge(previous.current, guest) : previous.current);
        setReady(true);
    }, [manual]);
    useEffect(() => {
        if (!ready || manual) return;
        if (activeUid) {
            if (previous.current === lines) return;
            previous.current = lines;
            if (skip.current) {
                skip.current = false;
                version.current++;
                return;
            }
            setSaving(true);
            pending.current = pending.current
                .then(async () => {
                    const result = await saveCart(lines, version.current, activeUid);
                    if (result === null) throw Error();
                    version.current = result;
                    setError('');
                    try {
                        localStorage.removeItem(storageKey);
                    } catch {
                        /* Account cart is already saved. */
                    }
                })
                .catch(() => setError('Cart could not sync. Check for changed items or refresh.'))
                .finally(() => {
                    if (previous.current === lines) setSaving(false);
                });
            return;
        }
        try {
            localStorage.setItem(storageKey, JSON.stringify(lines));
        } catch {
            /* Keep in memory. */
        }
    }, [lines, ready, activeUid, manual]);
    const add = useCallback(
        (item: Item | Item[], quantity = 1, deferOpen = false) => {
            const next = Array.isArray(item)
                ? item.map((i) => makeLine(i))
                : [makeLine(item, quantity)];
            setLines((prev) => merge(prev, next));
            if (!manual) {
                navigator.vibrate?.(12);
                if (openTimer.current !== null) clearTimeout(openTimer.current);
                if (deferOpen) {
                    openTimer.current = window.setTimeout(() => {
                        openTimer.current = null;
                        setOpen(true);
                    }, 180);
                } else {
                    setOpen(true);
                }
            }
        },
        [manual],
    );
    const change = useCallback((key: string, quantity: number) => {
        setLines((prev) =>
            prev
                .map((row) => (row.key === key ? { ...row, quantity } : row))
                .filter((row) => row.quantity > 0),
        );
    }, []);
    const clear = useCallback(() => {
        skip.current = true;
        setLines([]);
    }, []);
    const dishMap = useMemo(() => {
        const map = new Map<string, { image: string; thumbhash: string | null }>();
        for (const dish of store.items) {
            map.set(dish.productId, { image: dish.image, thumbhash: dish.thumbhash });
        }
        return map as Map<string, Item & { image: string; thumbhash: string | null }>;
    }, [store.items]);
    const contextValue = useMemo(
        () => ({
            lines,
            ready,
            add,
            change,
            clear,
            setOpen: setCartOpen,
            store,
            manual,
            saving: saving || !!error,
        }),
        [lines, ready, add, change, clear, setCartOpen, store, manual, saving, error],
    );
    return (
        <StoreContext.Provider value={store}>
            <DishMapContext.Provider value={dishMap}>
                <CartHydrateContext.Provider value={hydrateAccount}>
                    <CartOpen.Provider value={open}>
                        <CartContext.Provider value={contextValue}>
                            {error && (
                                <p role="alert" className="sticky top-0 z-30 bg-background p-3 text-center">
                                    {error}
                                </p>
                            )}
                            {children}
                        </CartContext.Provider>
                    </CartOpen.Provider>
                </CartHydrateContext.Provider>
            </DishMapContext.Provider>
        </StoreContext.Provider>
    );
}

export function CartLines() {
    const { lines, change, store } = useCart();
    const list = useRef<HTMLUListElement>(null);
    const positions = useRef(new Map<Element, number>());
    const update = useCallback(
        (key: string, quantity: number) => {
            if (
                !quantity &&
                list.current &&
                !matchMedia('(prefers-reduced-motion: reduce)').matches
            ) {
                for (const row of list.current.children) {
                    positions.current.set(row, row.getBoundingClientRect().top);
                }
            }
            change(key, quantity);
        },
        [change],
    );
    useLayoutEffect(() => {
        if (!positions.current.size) return;
        const moves = [];
        for (const [row, top] of positions.current) {
            if (!row.isConnected) continue;
            row.getAnimations().forEach((animation) => animation.cancel());
            moves.push({ row, delta: top - row.getBoundingClientRect().top });
        }
        positions.current.clear();
        for (const { row, delta } of moves) {
            if (delta)
                row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], {
                    duration: 220,
                    easing: 'cubic-bezier(.23,1,.32,1)',
                });
        }
    }, [lines]);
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
        <ul ref={list} className="divide-y">
            {lines.map((row) => (
                <CartRow key={row.key} row={row} currency={store.config.currency} change={update} />
            ))}
        </ul>
    );
}

const CartRow = memo(function CartRow({
    row,
    currency,
    change,
}: {
    row: Line;
    currency: string;
    change: (key: string, quantity: number) => void;
}) {
    const dishMap = useContext(DishMapContext);
    const coverId = row.dealIds?.[0] ?? row.productId;
    const dish = dishMap?.get(coverId);
    return (
        <li className="flex items-start gap-3 py-4 text-sm">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
                <PreviewImage
                    src={dish?.image ?? ''}
                    thumbhash={dish?.thumbhash}
                    cdnWidth={128}
                    cdnHeight={128}
                    noReveal
                    alt=""
                    width={64}
                    height={64}
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 size-full object-cover"
                />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="space-y-0.5 wrap-anywhere">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                        <span className="text-[15px] leading-[1.3] font-semibold">{row.name}</span>
                        <span className="shrink-0 text-[15px] font-bold text-primary tabular-nums dark:text-price">
                            {money(row.price * row.quantity, currency)}
                        </span>
                    </div>
                    <p className="text-[13px] leading-snug text-muted-foreground">
                        {[row.contents, row.size, row.preference, row.cheese ? 'Extra cheese' : '']
                            .filter(Boolean)
                            .join(' · ')}
                    </p>
                </div>
                {row.notes && (
                    <p className="rounded-xl bg-muted/70 px-3 py-2 text-[13px] leading-snug text-muted-foreground wrap-anywhere">
                        <span className="font-semibold text-foreground/80">Note:</span> {row.notes}
                    </p>
                )}
                <div className="flex items-center gap-2 pt-0.5">
                    <div className="inline-flex h-11 items-center rounded-full border border-border/80 bg-muted/70 p-0.5 dark:bg-muted/50">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-10 rounded-full hover:bg-background/80"
                            disabled={row.quantity === 1}
                            aria-label={`Decrease ${row.name}`}
                            onClick={() => change(row.key, row.quantity - 1)}
                        >
                            <Minus size={16} strokeWidth={2.25} absoluteStrokeWidth />
                        </Button>
                        <output className="min-w-7 text-center text-[15px] font-semibold tabular-nums">
                            <Quantity value={row.quantity} />
                        </output>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-10 rounded-full hover:bg-background/80"
                            aria-label={`Increase ${row.name}`}
                            disabled={row.quantity >= 99}
                            onClick={() => change(row.key, row.quantity + 1)}
                        >
                            <Plus size={16} strokeWidth={2.25} absoluteStrokeWidth />
                        </Button>
                    </div>
                    <Button
                        className="ms-auto size-11 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${row.name}`}
                        onClick={() => change(row.key, 0)}
                    >
                        <Trash2 size={17} strokeWidth={2} absoluteStrokeWidth />
                    </Button>
                </div>
            </div>
        </li>
    );
});

export function Total() {
    const {
        lines,
        store: { config },
    } = useCart();
    const total = lines.reduce((sum, row) => sum + row.price * row.quantity, config.delivery);
    return (
        <div aria-live="polite" className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
                <span>Home delivery</span>
                <span className="tabular-nums">{money(config.delivery, config.currency)}</span>
            </div>
            <div className="flex items-baseline justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-lg text-primary tabular-nums dark:text-price">
                    <Quantity value={money(total, config.currency)} />
                </span>
            </div>
        </div>
    );
}

export function CartSheet() {
    const { lines, setOpen } = useCart();
    const open = useCartOpen();
    const [exiting, setExiting] = useState(false);
    const [prevOpen, setPrevOpen] = useState(open);
    if (prevOpen !== open) {
        setPrevOpen(open);
        setExiting(!open);
    }
    const close = useCallback(() => setOpen(false), [setOpen]);
    const handleOpenChangeComplete = useCallback((isOpen: boolean) => {
        if (!isOpen) setExiting(false);
    }, []);
    const count = lines.reduce((sum, row) => sum + row.quantity, 0);
    return (
        <Drawer.Root
            modal="trap-focus"
            open={open}
            onOpenChange={setOpen}
            onOpenChangeComplete={handleOpenChangeComplete}
        >
            <NavHint label="Cart">
                <Drawer.Trigger
                    aria-label={`Cart, ${count} items`}
                    render={
                        <Button
                            size="icon"
                            variant="ghost"
                            className="relative size-12 rounded-full"
                        />
                    }
                >
                    <ShoppingBag className="size-6" />
                    {count > 0 && (
                        <span className="absolute end-0.5 bottom-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-palace-red px-1 text-center text-[11px] leading-none font-bold text-white tabular-nums">
                            <Quantity value={count} />
                        </span>
                    )}
                </Drawer.Trigger>
            </NavHint>
            <OrderDrawer cart active={open || exiting} close={close}>
                <SheetHeader className="gap-1 border-b px-5 pt-1 pe-16 pb-4">
                    <div className="flex items-center gap-2.5">
                        <Drawer.Title
                            className={`text-2xl leading-[1.15] font-bold tracking-[-0.02em] ${pangaiaBold.className}`}
                        >
                            Your cart
                        </Drawer.Title>
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-palace-yellow px-2 text-xs leading-none font-bold text-[#230101] tabular-nums">
                            {count}
                        </span>
                    </div>
                    <Drawer.Description className="text-[13px] text-muted-foreground">
                        Cash on delivery
                    </Drawer.Description>
                </SheetHeader>
                <div
                    data-drawer-scroll=""
                    className="flex-1 overflow-y-auto overscroll-contain px-5"
                >
                    <CartLines />
                </div>
                <SheetFooter className="gap-2.5 border-t bg-popover px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                    {count > 0 && (
                        <>
                            <Total />
                            <Link
                                className={cn(
                                    buttonVariants({ size: 'lg' }),
                                    'h-12 w-full rounded-full bg-action text-[15px] font-semibold text-action-foreground hover:bg-action/90',
                                )}
                                href="/checkout"
                                replace
                                onNavigate={leaveSheet}
                                onClick={() => setOpen(false)}
                            >
                                Checkout
                            </Link>
                        </>
                    )}
                    <SectionLink
                        className={cn(
                            buttonVariants({ variant: 'outline' }),
                            'h-11 w-full rounded-full border-border/80 bg-transparent text-sm font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                        )}
                        href="/#menu"
                        replace
                        onClick={() => setOpen(false)}
                    >
                        Back to menu
                    </SectionLink>
                </SheetFooter>
            </OrderDrawer>
        </Drawer.Root>
    );
}
