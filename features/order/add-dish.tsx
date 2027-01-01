'use client';

import {
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { Drawer } from '@base-ui/react/drawer';
import OrderDrawer, { schedulePrepareSwipeStyles } from '@/components/OrderDrawer';
import Quantity from './quantity';
import { Minus, Plus } from 'lucide-react';
import Image from '@/components/PreviewImage';
import { Button } from '@/components/ui/button';
import { SheetHeader } from '@/components/ui/sheet';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { makeLine, money, optionsFor, quote, type Dish } from './options';
import { Checkbox } from '@/components/ui/checkbox';
import { useCart, useStore } from './cart';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import { badgeColors } from '@/features/dining/badges';

function Choice({
    label,
    choices,
    value,
    select,
}: {
    label: string;
    choices: string[];
    value: string;
    select: (v: string) => void;
}) {
    return (
        <fieldset>
            <legend className="mb-2.5 text-sm font-semibold">{label}</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {choices.map((choice) => (
                    <Button
                        key={choice}
                        variant="outline"
                        aria-pressed={value === choice}
                        onClick={() => select(choice)}
                        className="min-h-11 h-auto rounded-2xl px-2 py-2.5 text-sm font-semibold whitespace-nowrap aria-pressed:border-primary aria-pressed:bg-primary/8 aria-pressed:text-primary aria-pressed:ring-1 aria-pressed:ring-primary"
                    >
                        {choice}
                    </Button>
                ))}
            </div>
        </fieldset>
    );
}

function DishOptions({ dish, close }: { dish: Dish; close: () => void }) {
    const {
        add,
        lines,
        store: { config },
    } = useCart();
    const { sizes, flavors } = useMemo(() => optionsFor(dish), [dish]);
    const { productId, engName: name, badge } = dish;
    const [size, setSize] = useState('Regular');
    const [cheese, setCheese] = useState(false);
    const [flavor, setFlavor] = useState(flavors[0]);
    const [notes, setNotes] = useState('');
    const notesId = useId();
    const price = quote(dish, size, cheese);
    const [quantity, setQuantity] = useState(1);
    const item = useMemo(
        () =>
            makeLine({
                productId,
                name,
                size,
                preference: flavor,
                cheese,
                notes: notes.trim(),
                price: price ?? 0,
            }),
        [productId, name, size, flavor, cheese, notes, price],
    );
    const remaining = 99 - (lines.find((line) => line.key === item.key)?.quantity ?? 0);
    return (
        <>
            <div className="relative h-[min(28svh,17rem)] shrink-0 cursor-grab touch-pinch-zoom overflow-hidden bg-muted select-none active:cursor-grabbing lg:h-[min(32svh,22rem)]">
                <Image
                    src={dish.image}
                    thumbhash={dish.thumbhash}
                    cdnWidth={640}
                    previewSize={32}
                    draggable={false}
                    noReveal
                    alt=""
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 672px, (max-width: 512px) 100vw, 512px"
                    className="object-cover"
                />
                {badge && dish.price !== null && (
                    <span
                        className={`absolute top-4 left-4 inline-flex h-6 items-center rounded-full px-3 text-xs font-semibold whitespace-nowrap shadow-sm ${badgeColors[badge]}`}
                    >
                        {badge}
                    </span>
                )}
            </div>
            <div
                data-drawer-scroll=""
                className="min-h-0 overflow-y-auto overscroll-contain bg-popover"
            >
                <SheetHeader className="gap-1.5 border-b p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <Drawer.Title
                            className={`min-w-0 text-2xl leading-[1.15] font-bold tracking-[-0.02em] wrap-anywhere sm:text-3xl ${pangaiaBold.className}`}
                        >
                            {name}
                        </Drawer.Title>
                        <span className="shrink-0 text-lg font-bold text-primary tabular-nums dark:text-price">
                            {money(price, config.currency)}
                        </span>
                    </div>
                    <Drawer.Description className="text-[15px] leading-[1.45] text-muted-foreground wrap-anywhere">
                        {dish.description}
                    </Drawer.Description>
                </SheetHeader>
                <FieldGroup className="gap-5 p-5">
                    {sizes.length > 1 && (
                        <fieldset>
                            <legend className="mb-2.5 text-sm font-semibold">Size</legend>
                            <div className="grid grid-cols-3 gap-2.5">
                                {sizes.map((option) => (
                                    <Button
                                        key={option}
                                        variant="outline"
                                        aria-pressed={size === option}
                                        onClick={() => setSize(option)}
                                        className="min-h-[60px] h-auto flex-col gap-0.5 rounded-2xl px-2 py-2.5 text-sm font-semibold whitespace-normal aria-pressed:border-primary aria-pressed:bg-primary/8 aria-pressed:text-primary aria-pressed:ring-1 aria-pressed:ring-primary"
                                    >
                                        {option}
                                        <span className="text-[13px] font-medium opacity-75 tabular-nums">
                                            {money(quote(dish, option, false), config.currency)}
                                        </span>
                                    </Button>
                                ))}
                            </div>
                        </fieldset>
                    )}
                    {flavors.length > 1 && (
                        <Choice
                            label="Spice level"
                            choices={flavors}
                            value={flavor}
                            select={setFlavor}
                        />
                    )}
                    {dish.cheese !== null && (
                        <Field>
                            <span className="text-sm font-semibold">Add-ons</span>
                            <FieldLabel className="w-full cursor-pointer rounded-2xl border p-3.5 transition-colors has-checked:border-primary has-checked:bg-primary/8 has-checked:ring-1 has-checked:ring-primary">
                                <Checkbox checked={cheese} onCheckedChange={setCheese} />
                                <span className="font-medium">Extra cheese</span>
                                <span className="ms-auto font-semibold text-primary tabular-nums dark:text-price">
                                    +{money(dish.cheese, config.currency)}
                                </span>
                            </FieldLabel>
                        </Field>
                    )}
                    <Field>
                        <FieldLabel htmlFor={notesId} className="text-sm font-semibold">
                            Notes (optional)
                        </FieldLabel>
                        <Textarea
                            id={notesId}
                            maxLength={300}
                            placeholder="Any special requests?"
                            value={notes}
                            className="min-h-[84px] resize-none rounded-2xl px-4 py-3 placeholder:text-sm"
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </Field>
                </FieldGroup>
            </div>
            <div className="shrink-0 border-t bg-popover px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                {quantity > remaining && (
                    <p role="status" className="mb-2 text-center text-xs font-medium text-primary">
                        Limit of 99 per selection. You can add {remaining} more.
                    </p>
                )}
                <div className="flex items-center gap-3">
                    <div className="flex h-12 shrink-0 items-center rounded-full border border-border/80 bg-muted/70 p-0.5 dark:bg-muted/50">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-10 rounded-full hover:bg-background/80"
                            aria-label="Decrease quantity"
                            disabled={quantity <= 1}
                            onClick={() => setQuantity(quantity - 1)}
                        >
                            <Minus size={16} strokeWidth={2.25} absoluteStrokeWidth />
                        </Button>
                        <output className="min-w-7 text-center text-[15px] font-semibold tabular-nums">
                            <Quantity value={quantity} />
                        </output>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-10 rounded-full hover:bg-background/80"
                            aria-label="Increase quantity"
                            disabled={quantity >= remaining}
                            onClick={() => setQuantity(quantity + 1)}
                        >
                            <Plus size={16} strokeWidth={2.25} absoluteStrokeWidth />
                        </Button>
                    </div>
                    <Button
                        size="lg"
                        disabled={quantity > remaining || price === null}
                        className="min-h-12 h-auto flex-1 justify-center gap-2 rounded-full bg-action px-5 py-1 text-[15px] font-semibold text-action-foreground hover:bg-action/90"
                        onClick={() => {
                            if (price === null) return;
                            close();
                            add(item, quantity, true);
                        }}
                    >
                        <span>Add to cart</span>
                        <span aria-hidden>·</span>
                        <span aria-live="polite" className="tabular-nums">
                            {money(price === null ? null : price * quantity, config.currency)}
                        </span>
                    </Button>
                </div>
            </div>
        </>
    );
}

export function DishProvider({ children }: { children: ReactNode }) {
    const store = useStore();
    const dishById = useMemo(
        () => new Map(store.items.map((item) => [item.productId, item])),
        [store.items],
    );
    const [handle] = useState(() => Drawer.createHandle<Dish>());
    const trigger = useRef<HTMLElement>(null);
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    useEffect(() => schedulePrepareSwipeStyles(), []);
    const onClick = useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
            const button =
                event.target instanceof Element
                    ? event.target.closest<HTMLButtonElement>('[data-add-dish]')
                    : null;
            if (!button) return;
            const id = button.getAttribute('data-add-dish');
            if (!id) return;
            const dish = dishById.get(id);
            if (!dish) return;
            trigger.current = button;
            handle.openWithPayload(dish);
        },
        [dishById, handle],
    );
    return (
        <div onClick={onClick}>
            {children}
            <Drawer.Root handle={handle} modal="trap-focus" open={open} onOpenChange={setOpen}>
                {({ payload }) =>
                    payload && (
                        <OrderDrawer finalFocus={trigger} close={close}>
                            <DishOptions
                                key={payload.productId}
                                dish={payload}
                                close={close}
                            />
                        </OrderDrawer>
                    )
                }
            </Drawer.Root>
        </div>
    );
}

export default function AddDish({ dish }: { dish: Dish }) {
    return (
        <button
            type="button"
            data-slot="button"
            data-add-dish={dish.productId}
            aria-haspopup="dialog"
            aria-label={`Add ${dish.engName} to cart`}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-action text-action-foreground transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out)] outline-none select-none hover:bg-action/80 focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:active:scale-[0.96]"
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none size-5"
            >
                <path d="M12 5v14M5 12h14" />
            </svg>
        </button>
    );
}
