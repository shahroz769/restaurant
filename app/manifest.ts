import type { MetadataRoute } from 'next';
import { storefront } from '@/db/store';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
    const { config } = await storefront();
    const brand = config.brand;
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
            {
                src: '/icons/palace-192.png?v=2',
                sizes: '192x192',
                type: 'image/png',
                purpose: 'any',
            },
            {
                src: '/icons/palace-512.png?v=2',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any',
            },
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
