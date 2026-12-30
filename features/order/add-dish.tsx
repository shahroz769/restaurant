'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useId,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { Drawer } from '@base-ui/react/drawer';
import OrderDrawer, { schedulePrepareSwipeStyles } from '@/components/OrderDrawer';
import Quantity from './quantity';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import Image from '@/components/PreviewImage';
import { Button } from '@/components/ui/button';
import { SheetHeader } from '@/components/ui/sheet';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectGroup,
    SelectItem,
} from '@/components/ui/select';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { makeLine, money, optionsFor, quote, type Dish } from './options';
import { Checkbox } from '@/components/ui/checkbox';
import { useCart } from './cart';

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
            <Select
                value={value}
                onValueChange={(v) => {
                    if (v) select(v);
                }}
            >
                <SelectTrigger id={id} className="h-11 w-full">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        {choices.map((choice) => (
                            <SelectItem key={choice} value={choice}>
                                {choice}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
        </Field>
    );
}

function DishOptions({ dish, close }: { dish: Dish; close: () => void }) {
    const {
        add,
        lines,
        store: { config },
    } = useCart();
    const { sizes, flavors } = optionsFor(dish);
    const { productId, engName: name } = dish;
    const [size, setSize] = useState('Regular');
    const [cheese, setCheese] = useState(false);
    const [flavor, setFlavor] = useState(flavors[0]);
    const [notes, setNotes] = useState('');
    const notesId = useId();
    const price = quote(dish, size, cheese);
    const [quantity, setQuantity] = useState(1);
    const item = makeLine({
        productId,
        name,
        size,
        preference: flavor,
        cheese,
        notes: notes.trim(),
        price: price ?? 0,
    });
    const remaining = 99 - (lines.find((line) => line.key === item.key)?.quantity ?? 0);
    return (
        <>
            <div className="relative h-[min(28svh,17rem)] shrink-0 cursor-grab touch-pinch-zoom bg-muted select-none active:cursor-grabbing lg:h-[min(32svh,22rem)]">
                <Image
                    src={dish.image}
                    draggable={false}
                    noReveal
                    thumbhash={dish.thumbhash}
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
                        <Drawer.Title className="min-w-0 text-2xl leading-tight font-bold wrap-anywhere">
                            {name}
                        </Drawer.Title>
                        <span className="text-lg font-bold text-primary dark:text-price">
                            {money(price, config.currency)}
                        </span>
                    </div>
                    <Drawer.Description className="text-sm text-muted-foreground leading-relaxed wrap-anywhere">
                        {dish.description}
                    </Drawer.Description>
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

const ShowDish = createContext<((dish: Dish, trigger: HTMLElement) => void) | null>(null);

export function DishProvider({ children }: { children: ReactNode }) {
    const [handle] = useState(() => Drawer.createHandle<Dish>());
    const trigger = useRef<HTMLElement>(null);
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    useEffect(() => schedulePrepareSwipeStyles(), []);
    const show = useCallback(
        (dish: Dish, button: HTMLElement) => {
            trigger.current = button;
            handle.openWithPayload(dish);
        },
        [handle],
    );
    return (
        <ShowDish.Provider value={show}>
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
        </ShowDish.Provider>
    );
}

export default function AddDish({ dish }: { dish: Dish }) {
    const show = useContext(ShowDish);
    if (!show) throw new Error('Missing dish provider');
    return (
        <Button
            size="icon"
            className="size-11 rounded-full"
            aria-haspopup="dialog"
            onClick={(event) => show(dish, event.currentTarget)}
            aria-label={`Add ${dish.engName} to cart`}
        >
            <ShoppingCart className="size-5" />
        </Button>
    );
}
