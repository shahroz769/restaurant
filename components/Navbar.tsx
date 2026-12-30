'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { House, Menu, UserRound, Search, ShoppingBag, Truck, Utensils } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import NavHint from '@/components/NavHint';
import SectionLink from '@/components/SectionLink';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CartSheet, useCart } from '@/features/order/cart';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';

const links = [
    { href: '/#home', label: 'Home', icon: House },
    { href: '/#menu', label: 'Menu', icon: Utensils },
    { href: '/track', label: 'Track order', icon: Truck },
    { href: '/account', label: 'Account and orders', icon: UserRound },
];

const rowStyle =
    'flex items-center gap-4 rounded-xl px-3 py-3.5 text-base font-medium hover:bg-muted focus-visible:bg-muted';

function NavigationMenu({ onSearch }: { onSearch: () => void }) {
    const [open, setOpen] = useState(false);
    const { store, lines, setOpen: setCartOpen } = useCart();
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                aria-label="Open navigation"
                className="max-md:hidden"
                render={<Button size="icon" variant="ghost" className="size-12 rounded-full" />}
            >
                <Menu className="size-7" />
            </SheetTrigger>
            <SheetContent side="left" className="navigation-panel gap-2 overflow-y-auto">
                <SheetHeader className="border-b px-6 pr-14">
                    <SheetTitle className="text-lg font-semibold">{store.config.brand}</SheetTitle>
                </SheetHeader>
                <nav aria-label="Site links" className="grid gap-1 px-3 pb-3">
                    {links.map(({ href, label, icon: Icon }) => {
                        const Item = href.startsWith('/#') ? SectionLink : Link;
                        return (
                            <Item
                                key={href}
                                href={href}
                                onClick={() => setOpen(false)}
                                className={rowStyle}
                            >
                                <Icon className="size-5 text-primary" />
                                {label}
                            </Item>
                        );
                    })}
                    <button
                        className={`${rowStyle} max-md:hidden`}
                        onClick={() => {
                            setOpen(false);
                            onSearch();
                        }}
                    >
                        <Search className="size-5 text-primary" /> Search menu
                    </button>
                    <button
                        className={`${rowStyle} max-md:hidden`}
                        onClick={() => {
                            setOpen(false);
                            setCartOpen(true);
                        }}
                    >
                        <ShoppingBag className="size-5 text-primary" /> Cart ({count})
                    </button>
                    <ThemeToggle />
                </nav>
            </SheetContent>
        </Sheet>
    );
}

function SearchMenu({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
    const [query, setQuery] = useState('');
    const { store } = useCart();
    const results = store.items.filter((item) =>
        `${item.engName} ${store.categories.find((c) => c.id === item.category)?.name} ${item.description}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
    );
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <NavHint label="Search menu">
                <SheetTrigger
                    aria-label="Search menu"
                    render={<Button size="icon" variant="ghost" className="size-12 rounded-full" />}
                >
                    <Search className="size-6" />
                </SheetTrigger>
            </NavHint>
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
                            <SectionLink
                                className="block rounded-lg p-3 hover:bg-muted"
                                href={`/#dish-${item.productId}`}
                                onClick={() => setOpen(false)}
                            >
                                {item.engName}
                            </SectionLink>
                        </li>
                    ))}
                </ul>
            </SheetContent>
        </Sheet>
    );
}

const mobileLink = buttonVariants({
    variant: 'ghost',
    size: 'icon',
    className: 'size-12 rounded-full',
});

const navPositions: Record<string, number> = {
    '/#home': 0,
    '/#menu': 1,
    '/track': 2,
    '/checkout': 3,
    '/account': 5,
};

export default function Navbar() {
    const path = usePathname();
    const { store, open: cartOpen } = useCart();
    const [searchOpen, setSearchOpen] = useState(false);
    const [inMenu, setInMenu] = useState(false);
    const [destination, setDestination] = useState<string | null>(null);
    const previousPath = useRef(path);
    useEffect(() => {
        if (path !== '/') return;
        const hero = document.getElementById('home');
        if (!hero) return;
        const observer = new IntersectionObserver(
            ([entry]) => setInMenu(entry.intersectionRatio < 0.5),
            {
                threshold: 0.5,
            },
        );
        observer.observe(hero);
        return () => observer.disconnect();
    }, [path]);
    const current = path === '/' ? (destination ?? (inMenu ? '/#menu' : '/#home')) : path;
    const active = searchOpen ? 4 : cartOpen ? 3 : (navPositions[current] ?? 0);
    useEffect(() => {
        const enteredHome = previousPath.current !== '/' && path === '/';
        previousPath.current = path;
        if (path.startsWith('/admin') || path === '/verify') return;
        const mobile = matchMedia('(width < 48rem)');
        let anchor = window.scrollY;
        let hidden = false;
        let navigating = false;
        let frame = 0;
        let timer = 0;
        function reset() {
            anchor = window.scrollY;
            hidden = false;
            document.body.removeAttribute('data-nav-hidden');
        }
        function finish() {
            if (!navigating) return;
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            navigating = false;
            setDestination(null);
            reset();
        }
        function navigate() {
            let id: string;
            try {
                id = decodeURIComponent(location.hash.slice(1));
            } catch {
                return;
            }
            const target = document.getElementById(id);
            if (!target) return;
            finish();
            navigating = true;
            reset();
            setDestination(target.id === 'home' ? '/#home' : '/#menu');
            frame = requestAnimationFrame(() => {
                target.scrollIntoView({
                    block: 'start',
                    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                        ? 'instant'
                        : 'smooth',
                });
                // Keep the dock visible through long scrolls, even if a frame stalls.
                timer = window.setTimeout(finish, 3000);
            });
        }
        function onScroll() {
            if (navigating) return;
            if (!mobile.matches) return;
            const y = Math.max(
                0,
                Math.min(
                    window.scrollY,
                    document.documentElement.scrollHeight - window.innerHeight,
                ),
            );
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
        if (enteredHome && location.hash) navigate();
        window.addEventListener('store:section', navigate);
        document.addEventListener('scrollend', finish);
        window.addEventListener('pointerdown', finish, { passive: true });
        window.addEventListener('wheel', finish, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('hashchange', reset);
        mobile.addEventListener('change', reset);
        return () => {
            finish();
            window.removeEventListener('store:section', navigate);
            document.removeEventListener('scrollend', finish);
            window.removeEventListener('pointerdown', finish);
            window.removeEventListener('wheel', finish);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('hashchange', reset);
            mobile.removeEventListener('change', reset);
            reset();
        };
    }, [path]);
    if (path.startsWith('/admin') || path === '/verify')
        return (
            <div className="flex justify-end pt-3 pr-4">
                <ThemeToggle standalone />
            </div>
        );
    return (
        <>
            <nav
                aria-label="Main"
                className={`store-nav max-md:floating-nav flex items-center md:gap-1 md:py-5 md:px-6 ${
                    path === '/'
                        ? 'cover-nav text-white md:absolute md:inset-x-0 md:top-0 md:z-10'
                        : 'text-foreground'
                }`}
            >
                <NavigationMenu onSearch={() => setSearchOpen(true)} />
                {path !== '/' && (
                    <Link href="/" className="hidden font-semibold md:block">
                        {store.config.brand}
                    </Link>
                )}
                <div className="nav-options md:hidden" data-active={active}>
                    <span
                        aria-hidden="true"
                        className="nav-selection"
                        style={{ transform: `translateX(${active * 100}%)` }}
                    />
                    <TooltipProvider delay={250}>
                        {links.slice(0, 3).map(({ href, label, icon: Icon }) => {
                            const Item = href.startsWith('/#') ? SectionLink : Link;
                            return (
                                <NavHint key={href} label={label}>
                                    <Item
                                        href={href}
                                        aria-label={label}
                                        aria-current={current === href ? 'location' : undefined}
                                        className={mobileLink}
                                    >
                                        <Icon className="size-6" />
                                    </Item>
                                </NavHint>
                            );
                        })}
                        <CartSheet />
                        <SearchMenu open={searchOpen} setOpen={setSearchOpen} />
                        <NavHint label="Account and orders">
                            <Link
                                href="/account"
                                className={mobileLink}
                                aria-label="Account and orders"
                                aria-current={path === '/account' ? 'page' : undefined}
                            >
                                <UserRound className="size-6" />
                            </Link>
                        </NavHint>
                    </TooltipProvider>
                </div>
            </nav>
            {path !== '/' && (
                <div className="absolute top-3 right-4 z-10 md:hidden">
                    <ThemeToggle standalone />
                </div>
            )}
        </>
    );
}
