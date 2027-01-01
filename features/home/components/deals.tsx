'use client';

import { useEffect, useMemo, useRef } from 'react';
import Image from '@/components/PreviewImage';
import { ShoppingCart } from 'lucide-react';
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
                className="h-11 rounded-full px-5 tabular-nums"
            >
                <ShoppingCart /> Add deal · {deal.price}
            </Button>
            {atLimit && <p role="status">One of these items is already at the cart limit.</p>}
        </>
    );
}

function DealCarousel({ deals }: { deals: Deal[] }) {
    const trackRef = useRef<HTMLDivElement>(null);
    const statusRef = useRef<HTMLParagraphElement>(null);
    const currentRef = useRef(0);
    const count = deals.length;

    useEffect(() => {
        const track = trackRef.current;
        if (!track || count < 2) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const hasScrollEnd = 'onscrollend' in window;
        const leftCount = count >= 3 ? Math.floor((count - 1) / 2) : 0;
        let active = false;
        let inView = false;
        let hovered = false;
        let stopped = false;
        let timer = 0;
        let settleTimer = 0;
        let rafUnlock1 = 0;
        let rafUnlock2 = 0;
        let activeAnims: Animation[] = [];
        let programScroll = false;
        let userScrolled = false;
        let viewportW = 0;
        let slideW = 0;

        const clearUnlock = () => {
            if (rafUnlock1) cancelAnimationFrame(rafUnlock1);
            if (rafUnlock2) cancelAnimationFrame(rafUnlock2);
            rafUnlock1 = 0;
            rafUnlock2 = 0;
        };

        const cancelAnim = () => {
            if (activeAnims.length) {
                for (const anim of activeAnims) anim.cancel();
                activeAnims = [];
                track.style.overflowX = '';
                track.style.scrollSnapType = '';
            }
        };

        const canOverflow = () => slideW > 0 && count * slideW > viewportW + 1;
        const maxScrollLeft = () => Math.max(0, count * slideW - viewportW);
        const visualSlot = (index: number) =>
            count >= 3 ? ((index - currentRef.current + count + leftCount) % count) - leftCount : index;

        const nearestSlide = () => {
            if (!slideW) return currentRef.current;
            const center = track.scrollLeft + viewportW / 2;
            const slotCenter0 = leftCount * slideW + slideW / 2;
            let best = currentRef.current;
            let minDist = Infinity;
            for (let i = 0; i < count; i++) {
                const pos = count >= 3 ? (visualSlot(i) + leftCount) * slideW + slideW / 2 : i * slideW + slideW / 2;
                const dist = Math.abs(pos - center);
                if (dist < minDist) {
                    minDist = dist;
                    best = i;
                }
            }
            return Number.isFinite(slotCenter0) ? best : currentRef.current;
        };

        const applyOrder = (index: number, centerNow: boolean, lockOverflow: boolean) => {
            const slides = Array.from(track.children) as HTMLElement[];
            if (slides.length !== count) return;
            if (!canOverflow()) {
                for (const slide of slides) slide.style.order = '';
                track.scrollTo({ left: 0, behavior: 'instant' });
                currentRef.current = 0;
                return;
            }
            const beforeSlot = count >= 3 ? visualSlot(index) + leftCount : index;
            const beforeScroll = track.scrollLeft;
            currentRef.current = index;

            track.style.scrollSnapType = 'none';
            if (lockOverflow) {
                clearUnlock();
                track.style.overflowX = 'hidden';
            }
            if (count >= 3) {
                for (let i = 0; i < count; i++) {
                    slides[i].style.order = String(((i - index + count + leftCount) % count) - leftCount);
                }
            }
            const afterPos = (count >= 3 ? leftCount : index) * slideW;
            const target = centerNow
                ? afterPos - (viewportW - slideW) / 2
                : beforeScroll + (afterPos - beforeSlot * slideW);
            track.scrollTo({
                left: Math.max(0, Math.min(maxScrollLeft(), target)),
                behavior: 'instant',
            });
            track.style.scrollSnapType = '';
            if (lockOverflow) {
                rafUnlock1 = requestAnimationFrame(() => {
                    rafUnlock2 = requestAnimationFrame(() => {
                        track.style.overflowX = '';
                    });
                });
            }
        };

        const announce = (index: number) => {
            if (statusRef.current && userScrolled) {
                statusRef.current.textContent = `Slide ${index + 1} of ${count}`;
            }
        };

        const settle = () => {
            if (!active || activeAnims.length || !canOverflow()) return;
            const index = nearestSlide();
            const changed = index !== currentRef.current;
            if (changed) {
                applyOrder(index, false, !programScroll);
                announce(index);
            }
            programScroll = false;
        };

        const stopAutoplay = () => {
            if (timer) {
                clearInterval(timer);
                timer = 0;
            }
        };

        const stepNext = () => {
            if (
                document.hidden ||
                !active ||
                !inView ||
                hovered ||
                stopped ||
                reduced.matches ||
                !canOverflow() ||
                activeAnims.length
            ) {
                return;
            }
            const current = nearestSlide();
            const next = (current + 1) % count;
            const nextSlot = count >= 3 ? visualSlot(next) + leftCount : next;
            const maxScroll = maxScrollLeft();
            const target = nextSlot * slideW - (viewportW - slideW) / 2;

            if (target >= -1 && target <= maxScroll + 1) {
                programScroll = true;
                track.scrollTo({
                    left: Math.max(0, Math.min(maxScroll, target)),
                    behavior: 'smooth',
                });
                return;
            }

            // Tight-loop desktop case (e.g. 5 deals across 4 columns):
            // Animate each slide half a width with overflow/snap locked so CSS transform
            // cannot shift scrollLeft, swap CSS order offscreen, then finish the glide.
            const slides = Array.from(track.children) as HTMLElement[];
            const halfShift = slideW / 2;
            clearUnlock();
            track.style.scrollSnapType = 'none';
            track.style.overflowX = 'hidden';
            const firstAnims = slides.map((slide) =>
                slide.animate(
                    [
                        { transform: 'translate3d(0px, 0, 0)' },
                        { transform: `translate3d(${-halfShift}px, 0, 0)` },
                    ],
                    { duration: 240, easing: 'cubic-bezier(0.35, 0, 0.9, 0.55)' },
                ),
            );
            activeAnims = firstAnims;
            firstAnims[0].onfinish = () => {
                if (activeAnims !== firstAnims) return;
                applyOrder(next, true, false);
                track.style.scrollSnapType = 'none';
                track.style.overflowX = 'hidden';
                const secondAnims = slides.map((slide) =>
                    slide.animate(
                        [
                            { transform: `translate3d(${halfShift}px, 0, 0)` },
                            { transform: 'translate3d(0px, 0, 0)' },
                        ],
                        { duration: 260, easing: 'cubic-bezier(0.1, 0.45, 0.25, 1)' },
                    ),
                );
                activeAnims = secondAnims;
                secondAnims[0].onfinish = () => {
                    if (activeAnims === secondAnims) {
                        activeAnims = [];
                        track.style.overflowX = '';
                        track.style.scrollSnapType = '';
                    }
                };
            };
        };

        const syncAutoplay = () => {
            if (
                active &&
                inView &&
                !hovered &&
                !stopped &&
                !document.hidden &&
                !reduced.matches &&
                canOverflow()
            ) {
                if (!timer) timer = window.setInterval(stepNext, 5000);
            } else {
                stopAutoplay();
            }
        };

        const onScroll = () => {
            if (!programScroll) userScrolled = true;
            if (!hasScrollEnd) {
                clearTimeout(settleTimer);
                settleTimer = window.setTimeout(settle, 120);
            }
        };

        const onInteract = () => {
            stopped = true;
            userScrolled = true;
            cancelAnim();
            stopAutoplay();
        };

        const onPointerEnter = () => {
            hovered = true;
            stopAutoplay();
        };

        const onPointerLeave = () => {
            hovered = false;
            syncAutoplay();
        };

        const onVisibility = () => syncAutoplay();

        const resizeObserver = new ResizeObserver(([entry]) => {
            cancelAnim();
            viewportW = entry.contentRect.width;
            const firstSlide = track.firstElementChild as HTMLElement | null;
            slideW = firstSlide ? firstSlide.getBoundingClientRect().width : 0;
            applyOrder(currentRef.current, true, false);
            syncAutoplay();
        });

        const nearObserver = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !active) {
                    active = true;
                    resizeObserver.observe(track);
                    nearObserver.disconnect();
                }
            },
            { rootMargin: '600px' },
        );

        const viewObserver = new IntersectionObserver(
            ([entry]) => {
                inView = entry.intersectionRatio >= 0.5;
                if (inView && !active) {
                    active = true;
                    resizeObserver.observe(track);
                    nearObserver.disconnect();
                }
                syncAutoplay();
            },
            { threshold: 0.5 },
        );

        track.addEventListener('scroll', onScroll, { passive: true });
        if (hasScrollEnd) track.addEventListener('scrollend', settle, { passive: true });
        track.addEventListener('pointerdown', onInteract, { passive: true });
        track.addEventListener('wheel', onInteract, { passive: true });
        track.addEventListener('keydown', onInteract, { passive: true });
        track.addEventListener('pointerenter', onPointerEnter);
        track.addEventListener('pointerleave', onPointerLeave);
        document.addEventListener('visibilitychange', onVisibility);
        reduced.addEventListener('change', syncAutoplay);
        nearObserver.observe(track);
        viewObserver.observe(track);

        return () => {
            stopAutoplay();
            cancelAnim();
            clearTimeout(settleTimer);
            clearUnlock();
            track.removeEventListener('scroll', onScroll);
            if (hasScrollEnd) track.removeEventListener('scrollend', settle);
            track.removeEventListener('pointerdown', onInteract);
            track.removeEventListener('wheel', onInteract);
            track.removeEventListener('keydown', onInteract);
            track.removeEventListener('pointerenter', onPointerEnter);
            track.removeEventListener('pointerleave', onPointerLeave);
            document.removeEventListener('visibilitychange', onVisibility);
            reduced.removeEventListener('change', syncAutoplay);
            nearObserver.disconnect();
            viewObserver.disconnect();
            resizeObserver.disconnect();
        };
    }, [count]);

    return (
        <section
            id="deal-carousel"
            aria-roledescription="carousel"
            aria-label="Deals"
            className="mx-auto max-w-screen-2xl py-8 md:py-10"
        >
            <SectionHeader sub="POPULAR COMBOS">Deals</SectionHeader>
            <div className={deals.length > 4 ? 'category-pictures mt-8 overflow-hidden' : 'mt-8 overflow-hidden'}>
                <div
                    ref={trackRef}
                    role="group"
                    aria-label="Deal slides"
                    className="deal-track no-scrollbar flex justify-center-safe overflow-x-auto"
                >
                    {deals.map((deal, index) => (
                        <article
                            key={deal.id}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={`${index + 1} of ${deals.length}`}
                            className="group flex min-w-0 flex-[0_0_100%] flex-col items-center px-4 text-center sm:basis-1/2 sm:px-2 md:basis-1/3 lg:basis-1/4"
                        >
                            <div className="relative mb-4 h-52 w-full overflow-hidden rounded-2xl bg-muted outline outline-1 -outline-offset-1 outline-black/10 sm:h-72 dark:outline-white/10">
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
                            <p className="mt-2 grow px-2 text-base font-semibold text-muted-foreground sm:px-3">
                                {deal.items.map((item) => item.name).join(' • ')}
                            </p>
                            <div className="mt-4">
                                <AddDeal deal={deal} />
                            </div>
                        </article>
                    ))}
                </div>
            </div>
            <p ref={statusRef} role="status" aria-live="polite" className="sr-only" />
        </section>
    );
}

export default function Deals() {
    const available = useDeals();
    return available.length ? <DealCarousel deals={available} /> : null;
}
