'use client';

import { useId, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetTrigger,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';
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
import { money, optionsFor, quote, type Dish } from './options';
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
                <SelectTrigger id={id} className="w-full">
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
    return (
        <>
            <SheetHeader className="flex-row items-center gap-4 p-0 pr-7">
                {dish.image && (
                    <Image
                        src={dish.image}
                        alt=""
                        width={80}
                        height={80}
                        className="size-20 shrink-0 rounded-xl object-cover"
                    />
                )}
                <div className="flex flex-col gap-1">
                    <SheetTitle>{name}</SheetTitle>
                    <SheetDescription>{dish.description}</SheetDescription>
                </div>
            </SheetHeader>
            <FieldGroup className="gap-5">
                {sizes.length > 1 && (
                    <Choice label="Size" choices={sizes} value={size} select={setSize} />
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
                    <FieldLabel>
                        <Checkbox checked={cheese} onCheckedChange={setCheese} />
                        Extra cheese (+{money(dish.cheese, config.currency)})
                    </FieldLabel>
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
                <Button
                    size="lg"
                    className="h-12 rounded-full"
                    onClick={() => {
                        if (price === null) return;
                        close();
                        add({
                            productId,
                            name,
                            size,
                            preference: flavor,
                            cheese,
                            notes: notes.trim(),
                            price,
                        });
                    }}
                >
                    Add to cart · {money(price, config.currency)}
                </Button>
            </FieldGroup>
        </>
    );
}

export default function AddDish({ dish }: { dish: Dish }) {
    const [open, setOpen] = useState(false);
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                aria-label={`Add ${dish.engName} to cart`}
                render={<Button size="icon" className="size-11 rounded-full" />}
            >
                <ShoppingCart className="size-5" />
            </SheetTrigger>
            <SheetContent
                side="bottom"
                className="dish-drawer mx-auto max-h-[90dvh] max-w-lg gap-6 overflow-y-auto overscroll-contain rounded-t-3xl px-5 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
            >
                <DishOptions dish={dish} close={() => setOpen(false)} />
            </SheetContent>
        </Sheet>
    );
}
