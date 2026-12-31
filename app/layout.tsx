import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import { cookies } from 'next/headers';
import { storefront } from '@/db/store';
import { identity } from '@/lib/auth';
import { db } from '@/db';
import { carts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { Metadata, Viewport } from 'next';
import { CartProvider } from '@/features/order/cart';
import { launchScreens } from '@/lib/launch-screens';
import { AppStatus } from '@/components/AppStatus';

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
});

export const dynamic = 'force-dynamic';
export const viewport: Viewport = { themeColor: '#ab0101' };
export async function generateMetadata(): Promise<Metadata> {
    const { config } = await storefront();
    return {
        title: config.brand,
        applicationName: config.brand,
        appleWebApp: {
            capable: true,
            title: config.brand,
            statusBarStyle: 'default',
            startupImage: launchScreens.map(({ url, media }) => ({ url, media })),
        },
        description: 'Order online for home delivery. Pay cash at your door.',
        referrer: 'same-origin',
    };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const [store, actor, preferences] = await Promise.all([storefront(), identity(), cookies()]);
    const saved = preferences.get('theme')?.value;
    const theme = saved === 'dark' || saved === 'light' ? saved : '';
    const [existing] = actor ? await db.select().from(carts).where(eq(carts.userId, actor.id)) : [];
    return (
        <html lang="en" className={`${inter.className} ${theme}`}>
            <head>
                <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
                <link rel="dns-prefetch" href="https://res.cloudinary.com" />
            </head>
            <body className="antialiased bg-secondary text-foreground">
                <CartProvider
                    key={actor?.id ?? 'guest'}
                    store={store}
                    uid={actor?.id}
                    existing={existing}
                >
                    <AppStatus />
                    <Navbar />
                    <main>{children}</main>
                </CartProvider>
            </body>
        </html>
    );
}
