'use client';

import { useId, useState } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent, PopoverTitle } from '@/components/ui/popover';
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
import { money, optionsFor, products } from './options';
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

function DishOptions({ id, close }: { id: string; close: () => void }) {
    const { add } = useCart();
    const { name, sizes, initial, preference, productId } = optionsFor(id);
    const [size, setSize] = useState(sizes[initial].label);
    const [flavor, setFlavor] = useState(preference?.choices[0] ?? '');
    const [notes, setNotes] = useState('');
    const notesId = useId();
    const price = sizes.find((option) => option.label === size)!.price;
    return (
        <>
            <div className="flex items-center justify-between gap-2">
                <PopoverTitle>{name}</PopoverTitle>
                <Button variant="ghost" size="icon" aria-label="Close options" onClick={close}>
                    <X />
                </Button>
            </div>
            <FieldGroup className="gap-3">
                <Choice
                    label="Size"
                    choices={sizes.map((s) => s.label)}
                    value={size}
                    select={setSize}
                />
                {preference && (
                    <Choice
                        label={preference.label}
                        choices={preference.choices}
                        value={flavor}
                        select={setFlavor}
                    />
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
                    onClick={() => {
                        close();
                        add({
                            productId,
                            name,
                            size,
                            preference: flavor,
                            notes: notes.trim(),
                            price,
                        });
                    }}
                >
                    Add to cart · {money(price)}
                </Button>
            </FieldGroup>
        </>
    );
}

export default function AddDish({ id }: { id: string }) {
    const [open, setOpen] = useState(false);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                aria-label={`Add ${products.get(id)!.engName} to cart`}
                render={<Button size="icon" className="size-11 rounded-full" />}
            >
                <ShoppingCart className="size-5" />
            </PopoverTrigger>
            <PopoverContent
                align="end"
                sideOffset={8}
                className="max-h-(--available-height) w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl p-4"
            >
                <DishOptions id={id} close={() => setOpen(false)} />
            </PopoverContent>
        </Popover>
    );
}
