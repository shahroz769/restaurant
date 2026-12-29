'use client';

import { startTransition, useEffect, useState, ViewTransition } from 'react';
import Link from 'next/link';
import { House, UserRound, Search, Utensils } from 'lucide-react';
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
    const [compact, setCompact] = useState(false);
    useEffect(() => {
        const mobile = matchMedia('(max-width: 767px)');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        let anchor = window.scrollY;
        let small = false;
        function scroll() {
            const y = Math.max(0, window.scrollY);
            if (!mobile.matches || y < 64) {
                anchor = y;
                if (!small) return;
                small = false;
            } else {
                // Measure direction changes from the last high or low point.
                anchor = small ? Math.max(anchor, y) : Math.min(anchor, y);
                if (Math.abs(y - anchor) < 16) return;
                anchor = y;
                small = !small;
            }
            const next = small;
            if (reduced.matches) setCompact(next);
            else startTransition(() => setCompact(next));
        }
        setCompact(false);
        mobile.addEventListener('change', scroll);
        window.addEventListener('scroll', scroll, { passive: true });
        return () => {
            mobile.removeEventListener('change', scroll);
            window.removeEventListener('scroll', scroll);
        };
    }, [path]);
    if (path.startsWith('/admin') || path === '/verify') return null;
    const style = buttonVariants({
        variant: 'ghost',
        size: 'icon',
        className: 'size-12 rounded-full md:w-auto md:px-4',
    });
    return (
        <ViewTransition name="restaurant-dock" update="dock-resize" enter="none" exit="none">
            <nav
                aria-label="Main"
                data-compact={compact}
                className="store-nav flex items-center text-foreground md:justify-center md:gap-3 md:bg-background md:px-6 md:py-2"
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
                <Link
                    className={buttonVariants({
                        variant: 'ghost',
                        className: 'hidden md:inline-flex',
                    })}
                    href="/track"
                >
                    Track order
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
        </ViewTransition>
    );
}
