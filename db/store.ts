import { cache } from 'react';
import { asc, eq } from 'drizzle-orm';
import { db } from './index';
import { settings, groups, dishes, deals } from './schema';
import { defaults, menuPreviews } from './defaults';
import type { Store } from '@/features/order/options';
export const catalog = cache(async (): Promise<Store> => {
    if (!process.env.DATABASE_URL) return defaults;
    const [[config], categories, combos, items] = await Promise.all([
        db.select().from(settings).where(eq(settings.id, 'main')),
        db.select().from(groups).orderBy(asc(groups.position), asc(groups.name)),
        db.select().from(deals).orderBy(asc(deals.position), asc(deals.title)),
        db.select().from(dishes).orderBy(asc(dishes.createdAt), asc(dishes.engName)),
    ]);
    if (!config) throw Error('Run db:seed before opening the store.');
    for (const dish of items) dish.thumbhash ??= menuPreviews[dish.image] ?? null;
    return { config, categories, items, deals: combos };
});
export const storefront = cache(async () => {
    const { config, categories, items, deals } = await catalog();
    const visible = categories.filter((c) => c.active);
    const products = items.filter((d) => d.active && visible.some((c) => c.id === d.category));
    return {
        config,
        categories: visible.filter((c) => products.some((p) => p.category === c.id)),
        items: products,
        deals: deals.filter(
            (deal) =>
                deal.active &&
                deal.ids.every((id) =>
                    products.some((dish) => dish.productId === id && dish.price !== null),
                ),
        ),
    };
});
