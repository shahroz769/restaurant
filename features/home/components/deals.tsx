'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ShoppingCart } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import SectionHeader from '@/components/SectionHeader';
import { Button } from '@/components/ui/button';
import pangaiaMedium from '@/app/fonts/pangaiaMedium';
import { useCart } from '@/features/order/cart';
import { makeLine, money, optionsFor, quote } from '@/features/order/options';

const bundles = [
    { title: 'Mixed Grill Feast', ids: ['29', '1111', '113'] },
    { title: 'Biryani Lunch', ids: ['96', '666', '135'] },
    { title: 'Chicken Burger Combo', ids: ['115', '777', '135'] },
    { title: 'Soup & Manchurian', ids: ['55', '15'] },
    { title: 'Grilled Chicken Platter', ids: ['40', '109', '999'] },
];

function useDeals() {
    const { store, lines } = useCart();
    return bundles.flatMap(({ title, ids }, index) => {
        const items = ids.flatMap((productId) => {
            const dish = store.items.find((item) => item.productId === productId);
            if (!dish) return [];
            const price = quote(dish, 'Regular', false);
            if (price === null) return [];
            return [
                makeLine({
                    productId,
                    name: dish.engName,
                    price,
                    size: 'Regular',
                    preference: optionsFor(dish).flavors[0],
                    cheese: false,
                    notes: '',
                }),
            ];
        });
        const image = store.items.find((item) => item.productId === ids[0])?.image;
        if (!image || items.length !== ids.length) return [];
        const total = items.reduce((sum, item) => sum + item.price, 0);
        const atLimit = items.some((item) =>
            lines.some((line) => line.key === item.key && line.quantity >= 99),
        );
        return [
            { title, index, items, image, price: money(total, store.config.currency), atLimit },
        ];
    });
}

type Deal = ReturnType<typeof useDeals>[number];

function AddDeal({ deal, showPrice = false }: { deal: Deal; showPrice?: boolean }) {
    const { ready, add } = useCart();
    return (
        <Button
            disabled={!ready || deal.atLimit}
            onClick={() => deal.items.forEach((item) => add(item))}
            className="h-11 rounded-full px-5"
        >
            <ShoppingCart /> Add deal
            {showPrice && ` · ${deal.price}`}
        </Button>
    );
}

function DealCarousel({ deals }: { deals: Deal[] }) {
    const [inView, setInView] = useState(false);
    const [viewport, api] = useEmblaCarousel({ loop: true, align: 'center' }, [
        Autoplay({
            active: inView,
            delay: 5000,
            stopOnMouseEnter: true,
            stopOnInteraction: true,
            breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } },
        }),
    ]);
    useEffect(() => {
        if (!api) return;
        const observer = new IntersectionObserver(
            ([entry]) => setInView(entry.intersectionRatio >= 0.5),
            { threshold: 0.5 },
        );
        observer.observe(api.rootNode());
        return () => observer.disconnect();
    }, [api]);
    return (
        <section id="deal-carousel" className="mx-auto max-w-screen-2xl pb-12">
            <SectionHeader sub="POPULAR COMBOS">Deals</SectionHeader>
            <div className="category-pictures mt-8 overflow-hidden" ref={viewport}>
                <div className="flex touch-pan-y">
                    {deals.map((deal) => (
                        <article
                            key={deal.index}
                            className="group flex min-w-0 flex-[0_0_100%] flex-col items-center text-center sm:basis-1/2 sm:px-2 md:basis-1/3 lg:basis-1/4"
                        >
                            <div className="relative mb-4 h-52 w-full overflow-hidden rounded-md sm:h-72">
                                <Image
                                    src={deal.image}
                                    alt={deal.items[0].name}
                                    fill
                                    sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 100vw"
                                    className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                                />
                            </div>
                            <h3 className="text-xl font-semibold">{deal.title}</h3>
                            <p className="mt-2 grow px-8 text-base font-semibold text-muted-foreground sm:px-3">
                                {deal.items.map((item) => item.name).join(' • ')}
                            </p>
                            <div className="mt-4">
                                <AddDeal deal={deal} showPrice />
                            </div>
                            {deal.atLimit && (
                                <p role="status">
                                    One of these items is already at the cart limit.
                                </p>
                            )}
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default function Deals() {
    const available = useDeals();
    const [selected, setSelected] = useState(0);
    const deal = available.find((entry) => entry.index === selected) ?? available[0];
    if (!deal) return null;
    return (
        <>
            <DealCarousel deals={available} />
            <section id="deals" className="mb-16 bg-background px-4 pt-6 pb-10">
                <div className="mx-auto max-w-4xl">
                    <SectionHeader sub="CHOOSE YOUR COMBO">Deals</SectionHeader>
                    <div
                        role="group"
                        aria-label="Deals"
                        className="my-8 flex flex-wrap justify-center gap-2 md:gap-4"
                    >
                        {available.map(({ index }) => (
                            <Button
                                key={index}
                                variant="ghost"
                                aria-pressed={deal.index === index}
                                onClick={() => setSelected(index)}
                                className="h-auto rounded-full bg-gray-100 px-4 py-2 font-semibold text-gray-800 hover:bg-gray-200 aria-pressed:bg-slate-800 aria-pressed:text-white dark:bg-muted dark:text-foreground dark:aria-pressed:bg-primary dark:aria-pressed:text-primary-foreground md:text-base"
                            >
                                Deal {index + 1}
                            </Button>
                        ))}
                    </div>
                    <article className="grid overflow-hidden rounded-3xl bg-slate-50 dark:bg-card md:grid-cols-2">
                        <div className="relative aspect-[16/10] md:aspect-auto md:min-h-80">
                            <Image
                                key={deal.image}
                                src={deal.image}
                                alt={deal.items[0].name}
                                fill
                                sizes="(min-width: 768px) 448px, 100vw"
                                className="object-cover"
                            />
                        </div>
                        <div className="flex flex-col justify-center gap-5 p-5 sm:p-8">
                            <div aria-live="polite">
                                <h3
                                    className={`text-3xl font-bold text-gray-900 dark:text-foreground ${pangaiaMedium.className}`}
                                >
                                    {deal.title}
                                </h3>
                                <ul className="mt-4 divide-y divide-dashed divide-gray-300 dark:divide-border">
                                    {deal.items.map((item) => (
                                        <li
                                            key={item.key}
                                            className="flex items-baseline gap-3 py-2 text-gray-800 dark:text-foreground"
                                        >
                                            <span className="font-semibold text-primary">1×</span>
                                            {item.name}
                                        </li>
                                    ))}
                                </ul>
                                <p className="mt-2 text-sm text-gray-600 dark:text-muted-foreground">
                                    Regular portions
                                    {deal.items.some((item) => item.preference)
                                        ? ' · Medium spice'
                                        : ''}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <strong className="text-2xl text-primary">{deal.price}</strong>
                                <AddDeal deal={deal} />
                            </div>
                            {deal.atLimit && (
                                <p role="status">
                                    One of these items is already at the cart limit.
                                </p>
                            )}
                        </div>
                    </article>
                </div>
            </section>
        </>
    );
}
