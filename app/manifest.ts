import type { MetadataRoute } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { defaults } from '@/db/defaults';

export const dynamic = 'force-dynamic';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
    const [config] = process.env.DATABASE_URL
        ? await db.select({ brand: settings.brand }).from(settings).where(eq(settings.id, 'main'))
        : [defaults.config];
    const brand = config?.brand ?? defaults.config.brand;
    return {
        id: '/',
        name: brand,
        short_name: brand,
        description: 'Browse the menu, order food for delivery and track your order.',
        lang: 'en',
        categories: ['food', 'shopping'],
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#ab0101',
        background_color: '#f4efe3',
        icons: [
            { src: '/icons/palace-192.png?v=2', sizes: '192x192', type: 'image/png' },
            { src: '/icons/palace-512.png?v=2', sizes: '512x512', type: 'image/png' },
            {
                src: '/icons/palace-maskable.png?v=2',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'maskable',
            },
        ],
        shortcuts: [
            { name: 'Browse menu', url: '/#menu' },
            { name: 'Track order', url: '/track' },
        ],
    };
}
