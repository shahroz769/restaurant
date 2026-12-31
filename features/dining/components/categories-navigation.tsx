'use client';

import { useEffect, useRef, useState } from 'react';
import SectionLink from '@/components/SectionLink';
import { categoryId } from '../categories';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PillMetric = { left: number; width: number; center: number };

export default function CategoriesNavigation({ categories }: { categories: readonly string[] }) {
    const stripRef = useRef<HTMLDivElement>(null);
    const [activeCategory, setActiveCategory] = useState(0);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = scrollContainerRef.current;
        const strip = stripRef.current;
        const menu = document.getElementById('menu');
        if (!bar || !strip || !menu) return;
        const headings = categories.map((name) => document.getElementById(categoryId(name)));
        const links = Array.from(bar.querySelectorAll<HTMLAnchorElement>('a'));
        const marker = bar.querySelector<HTMLElement>('.category-marker');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');

        let pillMetrics: PillMetric[] = [];
        let barClientWidth = 0;
        let barScrollWidth = 0;
        let current = -1;
        let inMenuState = false;
        let previousY = window.scrollY;
        let start = 0;
        let end = 0;
        let offsets: number[] = [];
        let threshold = 0;
        let scrollRaf = 0;
        let measureRaf = 0;

        const highlight = (index: number, animate: boolean) => {
            const metric = pillMetrics[index];
            if (!marker || !metric) return;
            const prev = animate && current >= 0 ? pillMetrics[current] : null;
            marker.getAnimations().forEach((animation) => animation.cancel());
            marker.style.width = `${metric.width}px`;
            marker.style.transform = `translate3d(${metric.left}px,0,0)`;
            if (prev && metric.width && Math.abs(prev.left - metric.left) < barClientWidth) {
                marker.animate(
                    [
                        {
                            transform: `translate3d(${prev.left}px,0,0) scaleX(${prev.width / metric.width})`,
                        },
                        { transform: `translate3d(${metric.left}px,0,0) scaleX(1)` },
                    ],
                    { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' },
                );
            }
        };

        const updateButtons = () => {
            const left = bar.scrollLeft > 1;
            const right = bar.scrollLeft + barClientWidth < barScrollWidth - 1;
            setCanScrollLeft((prev) => (prev === left ? prev : left));
            setCanScrollRight((prev) => (prev === right ? prev : right));
        };

        const applyScroll = () => {
            scrollRaf = 0;
            const y = window.scrollY;
            const fastScroll = Math.abs(y - previousY) > 80;
            previousY = y;
            const inMenu = y >= start && y < end;
            if (inMenu !== inMenuState) {
                inMenuState = inMenu;
                strip.toggleAttribute('data-in-menu', inMenu);
            }
            if (!inMenu) {
                current = -1;
                return;
            }
            const targetY = y + threshold;
            let active = 0;
            for (let i = offsets.length - 1; i >= 0; i--) {
                if (offsets[i] <= targetY) {
                    active = i;
                    break;
                }
            }
            if (active === current) return;
            const metric = pillMetrics[active];
            if (metric) {
                const smooth = current !== -1 && !fastScroll && !reduced.matches;
                highlight(active, smooth);
                bar.scrollTo({
                    left: metric.center - barClientWidth / 2,
                    behavior: smooth ? 'smooth' : 'instant',
                });
            }
            current = active;
            setActiveCategory(active);
        };

        const onScroll = () => {
            if (!scrollRaf) scrollRaf = requestAnimationFrame(applyScroll);
        };

        const runMeasure = () => {
            measureRaf = 0;
            const y = window.scrollY;
            // Batch all DOM reads together before any writes to avoid forced reflow.
            const prevBottom = strip.previousElementSibling?.getBoundingClientRect().bottom ?? 0;
            const menuBottom = menu.getBoundingClientRect().bottom;
            const stripHeight = strip.offsetHeight;
            const nextOffsets = headings.map((heading) =>
                heading ? heading.getBoundingClientRect().top + y : Infinity,
            );
            const nextMetrics = links.map((link) => ({
                left: link.offsetLeft,
                width: link.offsetWidth,
                center: link.offsetLeft + link.offsetWidth / 2,
            }));
            const nextClientWidth = bar.clientWidth;
            const nextScrollWidth = bar.scrollWidth;

            start = prevBottom + y;
            end = menuBottom + y - stripHeight;
            threshold = Math.max(180, window.innerHeight / 3);
            offsets = nextOffsets;
            pillMetrics = nextMetrics;
            barClientWidth = nextClientWidth;
            barScrollWidth = nextScrollWidth;

            updateButtons();
            if (current >= 0) highlight(current, false);
            applyScroll();
        };

        const scheduleMeasure = () => {
            if (!measureRaf) measureRaf = requestAnimationFrame(runMeasure);
        };

        const observer = new ResizeObserver(scheduleMeasure);
        observer.observe(bar);
        observer.observe(strip);
        let active = true;
        const onBarScroll = () => updateButtons();
        bar.addEventListener('scroll', onBarScroll, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', scheduleMeasure, { passive: true });
        runMeasure();
        void document.fonts?.ready.then(() => {
            if (active) scheduleMeasure();
        });
        return () => {
            active = false;
            observer.disconnect();
            cancelAnimationFrame(scrollRaf);
            cancelAnimationFrame(measureRaf);
            bar.removeEventListener('scroll', onBarScroll);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', scheduleMeasure);
        };
    }, [categories]);

    function step(direction: number) {
        const bar = scrollContainerRef.current;
        if (!bar) return;
        const center = bar.getBoundingClientRect().left + bar.clientWidth / 2;
        const distances = Array.from(bar.querySelectorAll('a'), (child) => {
            const rect = child.getBoundingClientRect();
            return rect.left + rect.width / 2 - center;
        });
        const offset =
            direction > 0 ? distances.find((x) => x > 1) : distances.findLast((x) => x < -1);
        bar.scrollBy({
            left: offset ?? direction * bar.clientWidth,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    }

    return (
        <div ref={stripRef} className="category-anchor sticky top-0 z-20 pointer-events-none">
            <nav
                aria-label="Menu categories"
                className="category-strip floating-nav relative mx-auto p-1.5 pointer-events-auto"
            >
                <div className="grid grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-1 sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] sm:gap-2">
                    <Button
                        size="icon"
                        disabled={!canScrollLeft}
                        className="size-8 sm:size-10 justify-self-center rounded-full bg-white/10 text-palace-yellow hover:bg-palace-red hover:text-white disabled:opacity-30"
                        onClick={() => step(-1)}
                        aria-label="Scroll left"
                    >
                        <ChevronLeft className="size-5" />
                    </Button>
                    <div
                        className="category-pills relative flex overflow-x-auto overscroll-x-contain py-1 gap-1 sm:gap-2 no-scrollbar"
                        data-left={canScrollLeft}
                        data-right={canScrollRight}
                        ref={scrollContainerRef}
                    >
                        <span
                            aria-hidden
                            className="category-marker pointer-events-none absolute left-0 inset-y-1 origin-left rounded-full bg-palace-yellow shadow-sm will-change-transform"
                        />
                        {categories.map((category, index) => (
                            <SectionLink
                                key={category}
                                href={'#' + encodeURIComponent(categoryId(category))}
                                aria-current={index === activeCategory ? 'location' : undefined}
                                className={cn(
                                    buttonVariants({
                                        variant: 'ghost',
                                        className:
                                            'relative rounded-full h-auto px-2 sm:px-3 md:px-4 py-1 sm:py-2 text-xs sm:text-sm font-semibold bg-transparent text-white not-aria-[current=location]:hover:bg-palace-red not-aria-[current=location]:hover:text-white aria-[current=location]:text-[#230101] aria-[current=location]:hover:bg-transparent dark:aria-[current=location]:hover:bg-transparent',
                                    }),
                                )}
                            >
                                {category}
                            </SectionLink>
                        ))}
                    </div>
                    <Button
                        size="icon"
                        disabled={!canScrollRight}
                        className="size-8 sm:size-10 justify-self-center rounded-full bg-white/10 text-palace-yellow hover:bg-palace-red hover:text-white disabled:opacity-30"
                        onClick={() => step(1)}
                        aria-label="Scroll right"
                    >
                        <ChevronRight className="size-5" />
                    </Button>
                </div>
            </nav>
        </div>
    );
}
