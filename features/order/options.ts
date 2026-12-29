import type { dishes, groups, settings } from '@/db/schema';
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
    config: typeof settings.$inferSelect;
    categories: (typeof groups.$inferSelect)[];
    items: Dish[];
};
export type Item = {
    productId: string;
    name: string;
    size: string;
    preference: string;
    cheese: boolean;
    notes: string;
    price: number;
};
export type Line = Item & { key: string; quantity: number };
export function money(amount: number | null, currency: string) {
    return amount === null
        ? 'Unavailable'
        : `${currency === 'PKR' ? 'Rs.' : currency} ${(amount / 100).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`;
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
    return { ...item, key: JSON.stringify([productId, size, preference, cheese, notes]), quantity };
}
