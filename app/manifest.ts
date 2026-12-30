import type { MetadataRoute } from 'next';
import { storefront } from '@/db/store';

export const dynamic = 'force-dynamic';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
    const { config } = await storefront();
    return {
        name: config.brand,
        start_url: '/',
        theme_color: '#ab0101',
        background_color: '#f4efe3',
        icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
    };
}
