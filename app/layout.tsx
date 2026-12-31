import { Inter } from 'next/font/google';
import { Suspense } from 'react';
import './globals.css';
import Navbar from '@/components/Navbar';
import { storefront } from '@/db/store';
import type { Metadata, Viewport } from 'next';
import { CartProvider } from '@/features/order/cart';
import { AccountCartSync } from '@/features/order/account-cart';
import { launchScreens } from '@/lib/launch-screens';
import { AppStatus } from '@/components/AppStatus';

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
});

const themeScript = `try{var m=document.cookie.match(/(?:^|; )theme=(light|dark)(?:;|$)/);if(m)document.documentElement.classList.add(m[1])}catch{}`;

export const viewport: Viewport = { themeColor: '#ab0101', viewportFit: 'cover' };
export async function generateMetadata(): Promise<Metadata> {
    const { config } = await storefront();
    return {
        title: config.brand,
        applicationName: config.brand,
        appleWebApp: {
            capable: true,
            title: config.brand,
            statusBarStyle: 'black-translucent',
            startupImage: launchScreens.map(({ url, media }) => ({ url, media })),
        },
        description: 'Order online for home delivery. Pay cash at your door.',
        referrer: 'same-origin',
    };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const store = await storefront();
    return (
        <html lang="en" className={inter.className} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
                <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
                <link rel="dns-prefetch" href="https://res.cloudinary.com" />
            </head>
            <body className="antialiased bg-secondary text-foreground">
                <div aria-hidden="true" className="safari-status-bar" />
                <CartProvider store={store}>
                    <Suspense fallback={null}>
                        <AccountCartSync />
                    </Suspense>
                    <AppStatus />
                    <Navbar />
                    <main>{children}</main>
                </CartProvider>
            </body>
        </html>
    );
}
