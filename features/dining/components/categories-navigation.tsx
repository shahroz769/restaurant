'use client';

import { useEffect, useRef, useState } from 'react';
import SectionLink from '@/components/SectionLink';
import { categoryId } from '../categories';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import NavHint from '@/components/NavHint';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export default function CategoriesNavigation({ categories }: { categories: readonly string[] }) {
    const stripRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = scrollContainerRef.current;
        const strip = stripRef.current;
        const menu = document.getElementById('menu');
        if (!bar || !strip || !menu) return;
        const headings = categories.map((name) => document.getElementById(categoryId(name)));
        const links = Array.from(bar.querySelectorAll('a'));
        const marker = bar.querySelector<HTMLElement>('.category-marker');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        let barWidth = 0;
        let positions: { left: number; width: number }[] = [];
        let selected = bar.querySelector('a[aria-current]');
        const highlight = (index: number, animate: boolean) => {
            const link = links[index];
            if (!marker || !link || !positions[index]) return;
            const { left, width } = positions[index];
            const previous = animate ? marker.getBoundingClientRect() : null;
            const x = previous ? previous.left - link.getBoundingClientRect().left : 0;
            if (selected !== link) {
                selected?.removeAttribute('aria-current');
                link.setAttribute('aria-current', 'location');
                selected = link;
            }
            marker.getAnimations().forEach((animation) => animation.cancel());
            marker.style.width = `${width}px`;
            marker.style.transform = `translateX(${left}px)`;
            if (previous?.width && width && Math.abs(x) < barWidth) {
                marker.animate(
                    [
                        {
                            transform: `translateX(${left + x}px) scaleX(${previous.width / width})`,
                        },
                        { transform: `translateX(${left}px)` },
                    ],
                    { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' },
                );
            }
        };
        // Avoid flushing pending menu styles to read scrollLeft on every frame.
        const edges = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.target === links[0]) setCanScrollLeft(entry.intersectionRatio < 0.99);
                    if (entry.target === links.at(-1))
                        setCanScrollRight(entry.intersectionRatio < 0.99);
                }
            },
            { root: bar, threshold: 0.99 },
        );
        if (links.length) {
            edges.observe(links[0]);
            edges.observe(links[links.length - 1]);
        }
        let current = -1;
        let previousY = window.scrollY;
        let start = 0;
        let end = 0;
        let offsets: number[] = [];
        let threshold = 0;
        const updateCategory = () => {
            const y = window.scrollY;
            const fastScroll = Math.abs(y - previousY) > 80;
            previousY = y;
            const inMenu = y >= start && y < end;
            if (inMenu !== (current !== -1)) strip.toggleAttribute('data-in-menu', inMenu);
            if (!inMenu) {
                current = -1;
                return;
            }
            const active = Math.max(
                0,
                offsets.findLastIndex((top) => top <= y + threshold),
            );
            if (active === current) return;
            const position = positions[active];
            if (position) {
                const smooth = current !== -1 && !fastScroll && !reduced.matches;
                highlight(active, smooth);
                bar.scrollTo({
                    left: position.left + (position.width - barWidth) / 2,
                    behavior: smooth ? 'smooth' : 'instant',
                });
            }
            current = active;
        };
        const measure = () => {
            const y = window.scrollY;
            start = (strip.previousElementSibling?.getBoundingClientRect().bottom ?? 0) + y;
            end = menu.getBoundingClientRect().bottom + y - strip.offsetHeight;
            threshold = Math.max(180, window.innerHeight / 3);
            offsets = headings.map((heading) =>
                heading ? heading.getBoundingClientRect().top + y : Infinity,
            );
            barWidth = bar.clientWidth;
            positions = links.map((link) => ({ left: link.offsetLeft, width: link.offsetWidth }));
            if (current >= 0) highlight(current, false);
            updateCategory();
        };
        const observer = new ResizeObserver(measure);
        observer.observe(bar);
        observer.observe(strip);
        observer.observe(menu);
        links.forEach((link) => observer.observe(link));
        const hero = document.getElementById('home');
        if (hero) observer.observe(hero);
        window.addEventListener('scroll', updateCategory, { passive: true });
        window.addEventListener('resize', measure);
        measure();
        return () => {
            observer.disconnect();
            edges.disconnect();
            window.removeEventListener('scroll', updateCategory);
            window.removeEventListener('resize', measure);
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
            <TooltipProvider delay={250}>
                <nav
                    aria-label="Menu categories"
                    className="category-strip floating-nav relative mx-auto p-1.5 pointer-events-auto"
                >
                    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-1 sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] sm:gap-2">
                        <NavHint side="bottom" label="Scroll left">
                            <Button
                                size="icon"
                                disabled={!canScrollLeft}
                                className="size-8 sm:size-10 justify-self-center rounded-full bg-white/10 text-palace-yellow hover:bg-palace-red hover:text-white disabled:opacity-30"
                                onClick={() => step(-1)}
                                aria-label="Scroll left"
                            >
                                <ChevronLeft className="size-5" />
                            </Button>
                        </NavHint>
                        <div
                            className="category-pills relative flex snap-x snap-proximity overflow-x-auto py-1 gap-1 sm:gap-2 no-scrollbar"
                            data-left={canScrollLeft}
                            data-right={canScrollRight}
                            ref={scrollContainerRef}
                        >
                            <span
                                aria-hidden
                                className="category-marker pointer-events-none absolute left-0 inset-y-1 origin-left rounded-full bg-palace-yellow shadow-sm"
                            />
                            {categories.map((category, index) => (
                                <SectionLink
                                    key={category}
                                    href={'#' + encodeURIComponent(categoryId(category))}
                                    aria-current={index === 0 ? 'location' : undefined}
                                    className={cn(
                                        buttonVariants({
                                            variant: 'ghost',
                                            className:
                                                'relative snap-center rounded-full h-auto px-2 sm:px-3 md:px-4 py-1 sm:py-2 text-xs sm:text-sm font-semibold bg-transparent text-white not-aria-[current=location]:hover:bg-palace-red not-aria-[current=location]:hover:text-white aria-[current=location]:text-[#230101] aria-[current=location]:hover:bg-transparent dark:aria-[current=location]:hover:bg-transparent',
                                        }),
                                    )}
                                >
                                    {category}
                                </SectionLink>
                            ))}
                        </div>
                        <NavHint side="bottom" label="Scroll right">
                            <Button
                                size="icon"
                                disabled={!canScrollRight}
                                className="size-8 sm:size-10 justify-self-center rounded-full bg-white/10 text-palace-yellow hover:bg-palace-red hover:text-white disabled:opacity-30"
                                onClick={() => step(1)}
                                aria-label="Scroll right"
                            >
                                <ChevronRight className="size-5" />
                            </Button>
                        </NavHint>
                    </div>
                </nav>
            </TooltipProvider>
        </div>
    );
}
