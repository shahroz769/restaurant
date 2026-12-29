import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import type { Metadata } from 'next';
import { CartProvider } from '@/features/order/cart';

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'Bait Al Ayawed',
    description: 'Arabic Cuisine Restaurant in Bahrain',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={inter.className}>
            <body className={`antialiased bg-[#f4efe3]`}>
                <CartProvider>
                    <Navbar />
                    <main>{children}</main>
                </CartProvider>
                <Footer />
            </body>
        </html>
    );
}
