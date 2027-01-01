'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { House, Menu, UserRound, ShoppingBag, Truck, Utensils } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import NavHint from '@/components/NavHint';
import SectionLink from '@/components/SectionLink';
import { TooltipProvider } from '@/components/ui/tooltip';
import { CartSheet, useCart, useCartOpen, useStore } from '@/features/order/cart';
import { leaveSheet, useSheetBack } from '@/components/use-sheet-back';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button, buttonVariants } from '@/components/ui/button';

const links = [
    { href: '/#home', label: 'Home', icon: House },
    { href: '/#menu', label: 'Menu', icon: Utensils },
    { href: '/track', label: 'Track order', icon: Truck },
    { href: '/account', label: 'Account and orders', icon: UserRound },
];

const rowStyle =
    'flex items-center gap-4 rounded-xl px-3 py-3.5 text-base font-medium hover:bg-muted focus-visible:bg-muted';

function NavigationMenu() {
    const [open, setOpen] = useState(false);
    useSheetBack(open, () => setOpen(false));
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
                                replace
                                onNavigate={leaveSheet}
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
                            setCartOpen(true);
                        }}
                    >
                        <ShoppingBag className="size-5 text-primary" /> Cart (
                        <span className="tabular-nums">{count}</span>)
                    </button>
                    <ThemeToggle />
                </nav>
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
    '/account': 4,
};

export default function Navbar() {
    const path = usePathname();
    const store = useStore();
    const cartOpen = useCartOpen();
    const [inMenu, setInMenu] = useState(false);
    const [destination, setDestination] = useState<string | null>(null);
    const previousPath = useRef(path);
    const returning = useRef(false);
    useEffect(() => {
        const back = () => {
            returning.current = location.pathname !== path;
        };
        window.addEventListener('popstate', back);
        return () => window.removeEventListener('popstate', back);
    }, [path]);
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
    const active = cartOpen ? 3 : (navPositions[current] ?? 0);
    useEffect(() => {
        const enteredHome = previousPath.current !== '/' && path === '/';
        previousPath.current = path;
        if (path.startsWith('/admin') || path === '/verify') return;
        const navNodes = () =>
            [
                document.querySelector('.store-nav'),
                document.querySelector('.store-nav-fade'),
                document.querySelector('.category-anchor'),
            ].filter(Boolean) as Element[];
        const mobile = matchMedia('(width < 48rem)');
        let anchor = window.scrollY;
        let hidden = false;
        let navigating = false;
        let frame = 0;
        let scrollRaf = 0;
        let timer = 0;
        let maxY = 0;
        function measure() {
            maxY = document.documentElement.scrollHeight - window.innerHeight;
        }
        window.addEventListener('resize', measure, { passive: true });
        measure();
        function setNavHidden(next: boolean) {
            if (hidden === next) return;
            hidden = next;
            for (const node of navNodes()) {
                if (next) node.setAttribute('data-nav-hidden', '');
                else node.removeAttribute('data-nav-hidden');
            }
        }
        function reset() {
            anchor = window.scrollY;
            setNavHidden(false);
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
        // Match Chrome for Android's ~56dp toolbar hide/show feel (avoid hiding on short nudges).
        const TOP_ZONE = 56;
        const HIDE_DISTANCE = 72;
        const SHOW_DISTANCE = 32;
        function applyScroll() {
            scrollRaf = 0;
            if (navigating) return;
            if (!mobile.matches) return;
            if (!maxY) measure();
            const y = Math.max(0, Math.min(window.scrollY, maxY));
            anchor = hidden ? Math.max(anchor, y) : Math.min(anchor, y);
            if (y < TOP_ZONE || (hidden && anchor - y >= SHOW_DISTANCE)) {
                if (hidden) reset();
                else anchor = y;
            } else if (!hidden && y - anchor >= HIDE_DISTANCE) {
                anchor = y;
                setNavHidden(true);
            }
        }
        function onScroll() {
            if (!scrollRaf) scrollRaf = requestAnimationFrame(applyScroll);
        }
        if (enteredHome && location.hash && !returning.current) navigate();
        returning.current = false;
        window.addEventListener('store:section', navigate);
        document.addEventListener('scrollend', finish);
        window.addEventListener('pointerdown', finish, { passive: true });
        window.addEventListener('wheel', finish, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('hashchange', reset);
        mobile.addEventListener('change', reset);
        return () => {
            cancelAnimationFrame(scrollRaf);
            window.removeEventListener('resize', measure);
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
            <div aria-hidden="true" className="store-nav-fade md:hidden" />
            <nav
                aria-label="Main"
                className={`store-nav max-md:floating-nav flex items-center md:gap-1 md:py-5 md:px-6 ${
                    path === '/'
                        ? 'cover-nav text-white md:absolute md:inset-x-0 md:top-0 md:z-10'
                        : 'text-foreground'
                }`}
            >
                <NavigationMenu />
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
                <div className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-4 z-10 md:hidden">
                    <ThemeToggle standalone />
                </div>
            )}
        </>
    );
}
