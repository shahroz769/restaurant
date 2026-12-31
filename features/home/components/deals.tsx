'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from '@/components/PreviewImage';
import { ShoppingCart } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import SectionHeader from '@/components/SectionHeader';
import { Button } from '@/components/ui/button';
import { useCart, useStore } from '@/features/order/cart';
import { fixedDealLine, makeLine, money, optionsFor, quote } from '@/features/order/options';

function useDeals() {
    const store = useStore();
    return useMemo(() => {
        const byId = new Map(store.items.map((item) => [item.productId, item]));
        return store.deals.flatMap((deal) => {
            const { id, title, ids } = deal;
            const items = ids.flatMap((productId) => {
                const dish = byId.get(productId);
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
            const cover = byId.get(ids[0]);
            const image = cover?.image;
            if (!image || items.length !== ids.length) return [];
            const fixed = fixedDealLine(deal, store.items);
            const cartItems = fixed ? [fixed] : items;
            const total = cartItems.reduce((sum, item) => sum + item.price, 0);
            return [
                {
                    title,
                    id,
                    items,
                    cartItems,
                    image,
                    thumbhash: cover.thumbhash,
                    price: money(total, store.config.currency),
                },
            ];
        });
    }, [store]);
}

type Deal = ReturnType<typeof useDeals>[number];

function AddDeal({ deal }: { deal: Deal }) {
    const { ready, add, lines } = useCart();
    const atLimit = deal.cartItems.some((item) =>
        lines.some((line) => line.key === item.key && line.quantity >= 99),
    );
    return (
        <>
            <Button
                disabled={!ready || atLimit}
                onClick={() => add(deal.cartItems)}
                className="h-11 rounded-full px-5"
            >
                <ShoppingCart /> Add deal · {deal.price}
            </Button>
            {atLimit && <p role="status">One of these items is already at the cart limit.</p>}
        </>
    );
}

function DealCarousel({ deals }: { deals: Deal[] }) {
    const [near, setNear] = useState(false);
    const [inView, setInView] = useState(false);
    const [viewport, api] = useEmblaCarousel(
        { active: near, loop: true, align: 'center', watchResize: near },
        [
            Autoplay({
                active: inView,
                delay: 5000,
                stopOnMouseEnter: true,
                stopOnInteraction: true,
                breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } },
            }),
        ],
    );
    useEffect(() => {
        if (!api) return;
        const root = api.rootNode();
        const nearObserver = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setNear(true);
                    nearObserver.disconnect();
                }
            },
            { rootMargin: '600px' },
        );
        const viewObserver = new IntersectionObserver(
            ([entry]) => setInView(entry.intersectionRatio >= 0.5),
            { threshold: 0.5 },
        );
        nearObserver.observe(root);
        viewObserver.observe(root);
        return () => {
            nearObserver.disconnect();
            viewObserver.disconnect();
        };
    }, [api]);
    return (
        <section id="deal-carousel" className="mx-auto max-w-screen-2xl pb-12">
            <SectionHeader sub="POPULAR COMBOS">Deals</SectionHeader>
            <div
                className={
                    deals.length > 4
                        ? 'category-pictures mt-8 overflow-hidden'
                        : 'mt-8 overflow-hidden'
                }
                ref={viewport}
            >
                <div className="flex touch-pan-y justify-center-safe">
                    {deals.map((deal) => (
                        <article
                            key={deal.id}
                            className="group flex min-w-0 flex-[0_0_100%] flex-col items-center text-center sm:basis-1/2 sm:px-2 md:basis-1/3 lg:basis-1/4"
                        >
                            <div className="relative mb-4 h-52 w-full overflow-hidden rounded-md bg-muted sm:h-72">
                                <Image
                                    src={deal.image}
                                    thumbhash={deal.thumbhash}
                                    cdnWidth={560}
                                    cdnHeight={400}
                                    previewSize={32}
                                    width={390}
                                    height={285}
                                    loading="lazy"
                                    decoding="async"
                                    alt={deal.items[0].name}
                                    sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, (min-width:640px) 50vw, 100vw"
                                    className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                                />
                            </div>
                            <h3 className="text-xl font-semibold">{deal.title}</h3>
                            <p className="mt-2 grow px-8 text-base font-semibold text-muted-foreground sm:px-3">
                                {deal.items.map((item) => item.name).join(' • ')}
                            </p>
                            <div className="mt-4">
                                <AddDeal deal={deal} />
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default function Deals() {
    const available = useDeals();
    return available.length ? <DealCarousel deals={available} /> : null;
}
