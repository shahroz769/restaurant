'use client';

import { useState } from 'react';
import Link from 'next/link';
import { House, MapPin, Search, Utensils } from 'lucide-react';
import { CartSheet } from '@/features/order/cart';
import { menuItems } from '@/features/dining/menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button, buttonVariants } from '@/components/ui/button';

function SearchMenu() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const results = menuItems.filter((item) =>
        `${item.engName} ${item.arabicName} ${item.category} ${item.description}`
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
    const style = buttonVariants({
        variant: 'ghost',
        size: 'icon',
        className: 'size-12 rounded-full',
    });
    return (
        <nav
            aria-label="Main"
            className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-around rounded-full border border-border bg-background px-2 py-1.5 text-foreground shadow-[0_5px_28px_#301d1226]"
        >
            <Link href="/#home" className={style} aria-label="Home" title="Home">
                <House className="size-6" />
            </Link>
            <Link href="/#menu" className={style} aria-label="Menu" title="Menu">
                <Utensils className="size-6" />
            </Link>
            <CartSheet />
            <SearchMenu />
            <Link href="/#contact-section" className={style} aria-label="Contact" title="Contact">
                <MapPin className="size-6" />
            </Link>
        </nav>
    );
}
