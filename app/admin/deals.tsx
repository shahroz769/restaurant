'use client';

import { useState } from 'react';
import Image from '@/components/PreviewImage';
import Link from 'next/link';
import { X, Plus } from 'lucide-react';
import { money, type Store } from '@/features/order/options';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FieldGroup } from '@/components/ui/field';
import { Badge } from '@/components/ui/badge';
import { Check, Entry, Save } from './controls';
import { saveDeal, deleteDeal } from './actions';

type Deal = Store['deals'][number];

export function DealManager({ store, edit }: { store: Store; edit?: string }) {
    const deal = store.deals.find((d) => d.id === edit);
    if (edit && edit !== 'new' && !deal)
        return <Link href="/admin?tab=deals">Deal not found. Back to deals</Link>;
    if (edit) return <DealEditor key={edit} store={store} deal={deal} />;
    const items = new Map(store.items.map((d) => [d.productId, d]));
    return (
        <div className="grid gap-5">
            <Link
                href="/admin?tab=deals&edit=new"
                className={buttonVariants({ className: 'w-fit' })}
            >
                <Plus /> Add deal
            </Link>
            {!store.deals.length && <p>Create a deal to show it in Popular Combos.</p>}
            {store.deals.map((d) => {
                const dishes = d.ids.map((id) => items.get(id));
                const cover = dishes[0]?.image;
                const available =
                    cover &&
                    dishes.every(
                        (item) =>
                            item?.active &&
                            item.price !== null &&
                            store.categories.some((c) => c.id === item.category && c.active),
                    );
                return (
                    <Card key={d.id} className="flex-row flex-wrap items-center gap-4 p-4">
                        {cover && (
                            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                                <Image
                                    src={cover}
                                    thumbhash={dishes[0]?.thumbhash}
                                    loading="lazy"
                                    alt=""
                                    width={80}
                                    height={80}
                                    className="absolute inset-0 size-full object-cover"
                                />
                            </div>
                        )}
                        <div className="min-w-40 flex-1 space-y-1">
                            <CardTitle className="wrap-anywhere">{d.title}</CardTitle>
                            <CardDescription>
                                {dishes.map((item) => item?.engName ?? 'Missing dish').join(' + ')}
                            </CardDescription>
                            <div className="flex items-center gap-2 text-sm font-semibold">
                                <Badge variant={d.active && available ? 'default' : 'secondary'}>
                                    {!d.active ? 'Hidden' : available ? 'Listed' : 'Unavailable'}
                                </Badge>
                                {(available || d.price !== null) &&
                                    money(
                                        d.price ??
                                            dishes.reduce(
                                                (sum, item) => sum + (item?.price ?? 0),
                                                0,
                                            ),
                                        store.config.currency,
                                    )}
                            </div>
                        </div>
                        <Link
                            href={'/admin?tab=deals&edit=' + encodeURIComponent(d.id)}
                            className={buttonVariants({ variant: 'outline' })}
                        >
                            Edit
                        </Link>
                    </Card>
                );
            })}
        </div>
    );
}

function DealEditor({ store, deal }: { store: Store; deal?: Deal }) {
    const [ids, setIds] = useState(deal?.ids ?? []);
    const [price, setPrice] = useState(deal?.price == null ? '' : String(deal.price / 100));
    const [query, setQuery] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(false);
    const dishes = new Map(store.items.map((d) => [d.productId, d]));
    const selected = ids.map((id) => dishes.get(id));
    const currency = store.config.currency;
    const available = store.items.filter(
        (item) =>
            item.active &&
            item.price !== null &&
            store.categories.some((c) => c.active && c.id === item.category),
    );
    const matches = available.filter(
        (item) =>
            !ids.includes(item.productId) &&
            item.engName.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const ready = selected[0]?.image && selected.every((d) => d && available.includes(d));
    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle>{deal ? 'Edit deal' : 'New deal'}</CardTitle>
                <CardDescription>
                    Choose at least two dishes. Leave the deal price blank to use the sum of their
                    regular prices.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form
                    action={saveDeal}
                    onSubmit={(event) => {
                        if (
                            ids.length < 2 ||
                            (!ready && new FormData(event.currentTarget).has('active'))
                        ) {
                            event.preventDefault();
                            event.currentTarget
                                .querySelector('input[type="search"]')
                                ?.scrollIntoView({ block: 'center' });
                        }
                    }}
                >
                    <FieldGroup>
                        <input type="hidden" name="id" value={deal?.id ?? ''} />
                        <Entry
                            name="title"
                            label="Deal name"
                            defaultValue={deal?.title}
                            maxLength={100}
                        />
                        <Entry
                            label={`Deal price (${currency})`}
                            name="price"
                            type="number"
                            min="0.01"
                            step="0.01"
                            max="9999999.99"
                            required={false}
                            placeholder="Automatic"
                            value={price}
                            onChange={(event) => setPrice(event.target.value)}
                        />
                        <Entry
                            name="position"
                            label="Display order (lowest first)"
                            type="number"
                            min={0}
                            max={9999}
                            defaultValue={
                                deal?.position ??
                                Math.min(
                                    9999,
                                    Math.max(-1, ...store.deals.map((d) => d.position)) + 1,
                                )
                            }
                        />
                        <fieldset className="grid gap-2">
                            <legend className="mb-2 font-semibold">Included dishes</legend>
                            {ids.map((id, i) => {
                                const item = selected[i];
                                return (
                                    <div
                                        key={id}
                                        className="flex flex-wrap items-center gap-2 rounded-xl border p-2 text-sm"
                                    >
                                        <input type="hidden" name="dish" value={id} />
                                        {item?.image && (
                                            <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                                                <Image
                                                    src={item.image}
                                                    thumbhash={item.thumbhash}
                                                    loading="lazy"
                                                    width={48}
                                                    height={48}
                                                    alt=""
                                                    className="absolute inset-0 size-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="min-w-24 flex-1">
                                            {item?.engName ?? 'Missing dish'}
                                            <div className="text-muted-foreground">
                                                {item && available.includes(item)
                                                    ? money(item.price, currency)
                                                    : 'Unavailable'}
                                            </div>
                                        </div>
                                        {i === 0 ? (
                                            <Badge variant="secondary">Cover</Badge>
                                        ) : (
                                            item?.image && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setIds([
                                                            id,
                                                            ...ids.filter((key) => key !== id),
                                                        ])
                                                    }
                                                >
                                                    Use as cover
                                                </Button>
                                            )
                                        )}
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label={'Remove ' + item?.engName}
                                            onClick={() => setIds(ids.filter((key) => key !== id))}
                                        >
                                            <X />
                                        </Button>
                                    </div>
                                );
                            })}
                            <p aria-live="polite" className="py-1 text-sm font-semibold">
                                Regular total{' '}
                                {money(
                                    selected.reduce((sum, d) => sum + (d?.price ?? 0), 0),
                                    currency,
                                )}
                                {price && (
                                    <span className="block text-primary">
                                        Deal price{' '}
                                        {money(Math.round(Number(price) * 100), currency)}
                                    </span>
                                )}
                            </p>
                            <Input
                                type="search"
                                aria-label="Search available dishes"
                                placeholder="Search available dishes"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') e.preventDefault();
                                }}
                            />
                            <div className="max-h-56 overflow-y-auto rounded-lg border p-1">
                                {!matches.length && (
                                    <p className="p-3 text-sm">No matching dishes.</p>
                                )}
                                {matches.map((item) => (
                                    <button
                                        className="flex w-full items-center gap-2 rounded-md p-3 text-left text-sm hover:bg-muted"
                                        type="button"
                                        key={item.productId}
                                        onClick={() => {
                                            setIds([...ids, item.productId]);
                                            setQuery('');
                                        }}
                                    >
                                        <Plus className="size-4 shrink-0" />
                                        {item.engName}
                                        <span className="ml-auto whitespace-nowrap">
                                            {money(item.price, currency)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </fieldset>
                        {ids.length < 2 && <p role="status">Select at least two dishes to save.</p>}
                        {ids.length > 0 && !ready && (
                            <p role="status">
                                To publish, choose a cover with a photo and replace any unavailable
                                dishes.
                            </p>
                        )}
                        <Check
                            name="active"
                            label="Show in Popular Combos"
                            checked={deal?.active ?? true}
                        />
                        <div className="flex items-center gap-4">
                            <Save label="Save deal" />
                            <Link href="/admin?tab=deals">Cancel</Link>
                        </div>
                    </FieldGroup>
                </form>
                {deal && (
                    <form className="mt-6 border-t pt-4" action={deleteDeal}>
                        <input type="hidden" name="id" value={deal.id} />
                        {confirmDelete ? (
                            <div
                                role="group"
                                aria-label={`Confirm deleting ${deal.title}`}
                                className="flex flex-wrap items-center gap-3"
                            >
                                <p className="text-sm font-medium text-destructive">
                                    Delete “{deal.title}”?
                                </p>
                                <Button variant="destructive" type="submit">
                                    Confirm delete
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setConfirmDelete(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        ) : (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => setConfirmDelete(true)}
                            >
                                Delete deal
                            </Button>
                        )}
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
