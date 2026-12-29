import { cache } from 'react';
import { asc, eq } from 'drizzle-orm';
import { db } from './index';
import { settings, groups, dishes } from './schema';
import { defaults } from './defaults';
import type { Store } from '@/features/order/options';
export const catalog = cache(async (): Promise<Store> => {
    if (!process.env.DATABASE_URL) return defaults;
    const [[config], categories, items] = await Promise.all([
        db.select().from(settings).where(eq(settings.id, 'main')),
        db.select().from(groups).orderBy(asc(groups.position), asc(groups.name)),
        db.select().from(dishes).orderBy(asc(dishes.createdAt), asc(dishes.engName)),
    ]);
    if (!config) throw Error('Run db:seed before opening the store.');
    return { config, categories, items };
});
export const storefront = cache(async () => {
    const { config, categories, items } = await catalog();
    const visible = categories.filter((c) => c.active);
    const products = items.filter((d) => d.active && visible.some((c) => c.id === d.category));
    return {
        config,
        categories: visible.filter((c) => products.some((p) => p.category === c.id)),
        items: products,
    };
});
