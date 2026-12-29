'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { House, UserRound, Search, Truck, Utensils } from 'lucide-react';
import { CartSheet, useCart } from '@/features/order/cart';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';

function SearchMenu() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const { store } = useCart();
    const results = store.items.filter((item) =>
        `${item.engName} ${store.categories.find((c) => c.id === item.category)?.name} ${item.description}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
    );
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                aria-label="Search menu"
                render={<Button size="icon" variant="ghost" className="size-12 rounded-full" />}
            >
                <Search className="size-6" />
            </SheetTrigger>
            <SheetContent className="data-[side=right]:w-full">
                <SheetHeader>
                    <SheetTitle>Search menu</SheetTitle>
                    <Input
                        aria-label="Search dishes"
                        type="search"
                        placeholder="Dish or ingredient"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </SheetHeader>
                <ul className="overflow-y-auto px-4 pb-6">
                    {!results.length && <li>No matching dishes. Try another name.</li>}
                    {results.map((item) => (
                        <li key={item.productId}>
                            <Link
                                className="block rounded-lg p-3 hover:bg-muted"
                                href={`/#dish-${item.productId}`}
                                onClick={() => setOpen(false)}
                            >
                                {item.engName}
                            </Link>
                        </li>
                    ))}
                </ul>
            </SheetContent>
        </Sheet>
    );
}

export default function Navbar() {
    const path = usePathname();
    const { store } = useCart();
    useEffect(() => {
        if (path.startsWith('/admin') || path === '/verify') return;
        const mobile = matchMedia('(width < 48rem)');
        let anchor = window.scrollY;
        let hidden = false;
        function reset() {
            anchor = window.scrollY;
            hidden = false;
            document.body.removeAttribute('data-nav-hidden');
        }
        function onScroll() {
            if (!mobile.matches) return;
            const y = Math.max(0, window.scrollY);
            anchor = hidden ? Math.max(anchor, y) : Math.min(anchor, y);
            if (y < 32 || (hidden && anchor - y >= 8)) {
                if (hidden) reset();
                else anchor = y;
            } else if (!hidden && y - anchor >= 20) {
                anchor = y;
                hidden = true;
                document.body.setAttribute('data-nav-hidden', '');
            }
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('hashchange', reset);
        mobile.addEventListener('change', reset);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('hashchange', reset);
            mobile.removeEventListener('change', reset);
            reset();
        };
    }, [path]);
    if (path.startsWith('/admin') || path === '/verify') return null;
    const style = buttonVariants({
        variant: 'ghost',
        size: 'icon',
        className: 'size-12 rounded-full md:w-auto md:px-4',
    });
    return (
        <nav
            aria-label="Main"
            className="store-nav flex items-center text-foreground md:justify-center md:gap-3 md:bg-background md:pl-6 md:pr-20 md:py-2"
        >
            <Link href="/" className="mr-auto hidden font-semibold md:block">
                {store.config.brand}
            </Link>
            <Link href="/#home" className={style} aria-label="Home" title="Home">
                <House className="size-6" />
                <span className="hidden md:inline">Home</span>
            </Link>
            <Link href="/#menu" className={style} aria-label="Menu" title="Menu">
                <Utensils className="size-6" />
                <span className="hidden md:inline">Menu</span>
            </Link>
            <Link href="/track" className={style} aria-label="Track order" title="Track order">
                <Truck className="size-6" />
            </Link>
            <CartSheet />
            <SearchMenu />
            <Link
                href="/account"
                className={style}
                aria-label="Account and orders"
                title="Account and orders"
            >
                <UserRound className="size-6" />
                <span className="hidden md:inline">Account</span>
            </Link>
        </nav>
    );
}
