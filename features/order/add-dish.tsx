'use client';

import {
    useCallback,
    useId,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import OrderDrawer, { useDrawerClose } from '@/components/OrderDrawer';
import Quantity from './quantity';
import { ChevronDown, Minus, Plus } from 'lucide-react';
import Image from '@/components/PreviewImage';
import { Button } from '@/components/ui/button';
import { SheetHeader } from '@/components/ui/sheet';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { makeLine, money, optionsFor, quote, type Dish } from './options';
import { Checkbox } from '@/components/ui/checkbox';
import { useCart, useStore } from './cart';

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
    const id = useId();
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <div className="relative">
                <select
                    id={id}
                    value={value}
                    onChange={(e) => select(e.target.value)}
                    className="h-11 w-full appearance-none rounded-lg border border-input bg-transparent px-3 pr-9 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                >
                    {choices.map((choice) => (
                        <option key={choice} value={choice} className="bg-popover text-popover-foreground">
                            {choice}
                        </option>
                    ))}
                </select>
                <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
            </div>
        </Field>
    );
}

function DishOptions({
    dish,
    titleId,
    descriptionId,
}: {
    dish: Dish;
    titleId: string;
    descriptionId: string;
}) {
    const close = useDrawerClose();
    const {
        add,
        lines,
        store: { config },
    } = useCart();
    const { sizes, flavors } = useMemo(() => optionsFor(dish), [dish]);
    const { productId, engName: name } = dish;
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
            <div className="relative h-[min(28svh,17rem)] shrink-0 cursor-grab touch-pinch-zoom bg-muted select-none active:cursor-grabbing lg:h-[min(32svh,22rem)]">
                <Image
                    src={dish.image}
                    thumbhash={dish.thumbhash}
                    cdnWidth={640}
                    draggable={false}
                    noReveal
                    alt=""
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 672px, (max-width: 512px) 100vw, 512px"
                    className="object-cover"
                />
            </div>
            <div
                data-drawer-scroll=""
                className="min-h-0 overflow-y-auto overscroll-contain bg-popover"
            >
                <SheetHeader className="gap-2 p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h1
                            id={titleId}
                            className="min-w-0 text-2xl leading-tight font-bold wrap-anywhere"
                        >
                            {name}
                        </h1>
                        <span className="text-lg font-bold text-primary dark:text-price">
                            {money(price, config.currency)}
                        </span>
                    </div>
                    <p
                        id={descriptionId}
                        className="text-sm text-muted-foreground leading-relaxed wrap-anywhere"
                    >
                        {dish.description}
                    </p>
                </SheetHeader>
                <FieldGroup className="gap-5 px-5 pb-5">
                    {sizes.length > 1 && (
                        <fieldset>
                            <legend className="mb-2 font-semibold">Size</legend>
                            <div className="grid grid-cols-3 gap-2">
                                {sizes.map((option) => (
                                    <Button
                                        key={option}
                                        variant="outline"
                                        aria-pressed={size === option}
                                        onClick={() => setSize(option)}
                                        className="h-auto flex-col gap-0.5 rounded-xl px-1 py-2 whitespace-normal aria-pressed:border-primary aria-pressed:bg-primary/5 aria-pressed:text-primary"
                                    >
                                        {option}
                                        <span className="text-xs tabular-nums">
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
                            <span className="font-semibold">Add-ons</span>
                            <FieldLabel className="w-full cursor-pointer rounded-xl border p-3 has-checked:border-primary has-checked:bg-primary/5">
                                <Checkbox checked={cheese} onCheckedChange={setCheese} />
                                Extra cheese{' '}
                                <span className="ml-auto">
                                    +{money(dish.cheese, config.currency)}
                                </span>
                            </FieldLabel>
                        </Field>
                    )}
                    <Field>
                        <FieldLabel htmlFor={notesId}>Notes (optional)</FieldLabel>
                        <Textarea
                            id={notesId}
                            maxLength={300}
                            placeholder="Any special requests?"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </Field>
                </FieldGroup>
            </div>
            <div className="shrink-0 border-t bg-popover px-3 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] sm:px-5">
                {quantity > remaining && (
                    <p role="status" className="mb-2 text-sm text-primary">
                        Limit of 99 per selection. You can add {remaining} more.
                    </p>
                )}
                <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-full border">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-11 rounded-full"
                            aria-label="Decrease quantity"
                            disabled={quantity <= 1}
                            onClick={() => setQuantity(quantity - 1)}
                        >
                            <Minus />
                        </Button>
                        <output className="min-w-5 text-center font-semibold tabular-nums">
                            <Quantity value={quantity} />
                        </output>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-11 rounded-full"
                            aria-label="Increase quantity"
                            disabled={quantity >= remaining}
                            onClick={() => setQuantity(quantity + 1)}
                        >
                            <Plus />
                        </Button>
                    </div>
                    <Button
                        size="lg"
                        disabled={quantity > remaining || price === null}
                        className="min-h-12 h-auto flex-1 flex-wrap justify-evenly gap-x-2 gap-y-0 rounded-full py-1 font-semibold"
                        onClick={() => {
                            if (price === null) return;
                            close();
                            add(item, quantity, true);
                        }}
                    >
                        <span>Add to cart</span>
                        <span aria-live="polite">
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
    const trigger = useRef<HTMLElement>(null);
    const [activeDish, setActiveDish] = useState<Dish | null>(null);
    const titleId = useId();
    const descriptionId = useId();
    const close = useCallback(() => setActiveDish(null), []);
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
            setActiveDish(dish);
        },
        [dishById],
    );
    return (
        <div onClick={onClick}>
            {children}
            <OrderDrawer
                open={activeDish !== null}
                titleId={titleId}
                descriptionId={descriptionId}
                finalFocus={trigger}
                close={close}
            >
                {activeDish && (
                    <DishOptions
                        key={activeDish.productId}
                        dish={activeDish}
                        titleId={titleId}
                        descriptionId={descriptionId}
                    />
                )}
            </OrderDrawer>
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
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-action text-action-foreground transition-[background-color,opacity,transform] outline-none select-none hover:bg-action/80 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none size-5"
            >
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12M9 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm11 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
            </svg>
        </button>
    );
}
