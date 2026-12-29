'use client';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectGroup,
    SelectItem,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { useId, type ComponentProps } from 'react';
import { useFormStatus } from 'react-dom';

export function Entry({ label, ...props }: ComponentProps<typeof Input> & { label: string }) {
    const id = useId();
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Input id={id} required {...props} />
        </Field>
    );
}
export function Pick({
    name,
    label,
    options,
    initial,
}: {
    name: string;
    label: string;
    options: { value: string; label: string }[];
    initial?: string;
}) {
    const id = useId();
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Select
                name={name}
                items={options}
                defaultValue={initial ?? options[0]?.value}
                required
            >
                <SelectTrigger className="w-full" id={id}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        {options.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                                {o.label}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                </SelectContent>
            </Select>
        </Field>
    );
}
export function Check({
    name,
    label,
    checked = false,
}: {
    name: string;
    label: string;
    checked?: boolean;
}) {
    return (
        <FieldLabel>
            <Checkbox name={name} defaultChecked={checked} />
            {label}
        </FieldLabel>
    );
}
export function Save({ label = 'Save changes' }: { label?: string }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : label}
        </Button>
    );
}
