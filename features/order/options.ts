import type { deals, dishes, groups, settings } from '@/db/schema';
export const permissions = ['orders', 'create', 'menu', 'settings', 'staff'] as const;
export type Permission = (typeof permissions)[number];
export const statuses = [
    'Received',
    'Preparing',
    'Out for delivery',
    'Delivered',
    'Cancelled',
] as const;
export type Dish = Omit<typeof dishes.$inferSelect, 'createdAt'>;
export type Store = {
    deals: (typeof deals.$inferSelect)[];
    config: typeof settings.$inferSelect;
    categories: (typeof groups.$inferSelect)[];
    items: Dish[];
};
export type Item = {
    dealIds?: string[];
    contents?: string;
    productId: string;
    name: string;
    size: string;
    preference: string;
    cheese: boolean;
    notes: string;
    price: number;
};
export type Line = Item & { key: string; quantity: number };
const priceFormat = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 });
export function money(amount: number | null, currency: string) {
    return amount === null
        ? 'Unavailable'
        : `${currency === 'PKR' ? 'Rs.' : currency} ${priceFormat.format(amount / 100)}`;
}
export function optionsFor(dish: Dish) {
    const sizes = dish.sizes ? ['Small', 'Regular', 'Large'] : ['Regular'];
    const flavors = dish.spicy ? ['Medium', 'Mild', 'Spicy', 'Extra spicy'] : [''];
    return { sizes, flavors };
}
export function quote(dish: Dish, size: string, cheese: boolean) {
    if (
        dish.price === null ||
        !dish.active ||
        !optionsFor(dish).sizes.includes(size) ||
        (cheese && dish.cheese === null)
    )
        return null;
    return (
        Math.round(dish.price * (size === 'Small' ? 0.75 : size === 'Large' ? 1.5 : 1)) +
        (cheese ? (dish.cheese ?? 0) : 0)
    );
}
export function merge(lines: Line[], incoming: Line[]) {
    const map = new Map(lines.map((l) => [l.key, l]));
    for (const line of incoming) {
        const existing = map.get(line.key);
        map.set(line.key, {
            ...line,
            quantity: Math.min(99, (existing?.quantity ?? 0) + line.quantity),
        });
    }
    return [...map.values()];
}
export function makeLine(item: Item, quantity = 1): Line {
    const { productId, size, preference, cheese, notes } = item;
    if (item.dealIds)
        return {
            ...item,
            key: JSON.stringify(['deal', productId, item.dealIds, item.price]),
            quantity,
        };
    return { ...item, key: JSON.stringify([productId, size, preference, cheese, notes]), quantity };
}

export function fixedDealLine(deal: Store['deals'][number], dishes: Dish[], quantity = 1) {
    if (!deal.active || deal.price === null) return null;
    const items = deal.ids.map((id) => dishes.find((d) => d.productId === id));
    if (items.some((d) => !d?.active || d.price === null)) return null;
    return makeLine(
        {
            productId: deal.id,
            dealIds: deal.ids,
            name: deal.title,
            contents: items.map((d) => d?.engName).join(' + '),
            size: 'Regular',
            preference: items.some((d) => d?.spicy) ? 'Medium' : '',
            cheese: false,
            notes: '',
            price: deal.price,
        },
        quantity,
    );
}
