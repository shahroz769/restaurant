import { cache } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import { asc, eq } from 'drizzle-orm';
import { db } from './index';
import { settings, groups, dishes, deals } from './schema';
import { defaults, menuPreviews } from './defaults';
import type { Store } from '@/features/order/options';

async function loadCatalog(): Promise<Store> {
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
}

export const catalog = cache(loadCatalog);

export async function storefront(): Promise<Store> {
    'use cache';
    cacheTag('store');
    cacheLife('hours');
    const { config, categories, items, deals } = await loadCatalog();
    const visible = categories.filter((c) => c.active);
    const visibleIds = new Set(visible.map((c) => c.id));
    const products = items.filter((d) => d.active && visibleIds.has(d.category));
    const populatedCategories = new Set(products.map((p) => p.category));
    const orderableProductIds = new Set(
        products.filter((dish) => dish.price !== null).map((dish) => dish.productId),
    );
    return {
        config,
        categories: visible.filter((c) => populatedCategories.has(c.id)),
        items: products,
        deals: deals.filter(
            (deal) => deal.active && deal.ids.every((id) => orderableProductIds.has(id)),
        ),
    };
}
