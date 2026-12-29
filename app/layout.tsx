import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import ThemeToggle from '@/components/ThemeToggle';
import { cookies } from 'next/headers';
import { storefront } from '@/db/store';
import { identity } from '@/lib/auth';
import { db } from '@/db';
import { carts } from '@/db/schema';
import { eq } from 'drizzle-orm';
import type { Metadata } from 'next';
import { CartProvider } from '@/features/order/cart';

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
});

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
    return {
        title: (await storefront()).config.brand,
        description: 'Order online for home delivery. Pay cash at your door.',
        referrer: 'same-origin',
    };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const [store, actor, preferences] = await Promise.all([storefront(), identity(), cookies()]);
    const dark = preferences.get('theme')?.value === 'dark';
    const [existing] = actor ? await db.select().from(carts).where(eq(carts.userId, actor.id)) : [];
    return (
        <html lang="en" className={`${inter.className}${dark ? ' dark' : ''}`}>
            <body className="antialiased bg-secondary text-foreground">
                <CartProvider
                    key={actor?.id ?? 'guest'}
                    store={store}
                    uid={actor?.id}
                    existing={existing}
                >
                    <Navbar />
                    <ThemeToggle />
                    <main>{children}</main>
                </CartProvider>
            </body>
        </html>
    );
}
