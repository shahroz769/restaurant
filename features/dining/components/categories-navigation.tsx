'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { categoryId } from '../categories';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import NavHint from '@/components/NavHint';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

function scrollToCategory(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
    const { hash } = event.currentTarget;
    const heading = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!heading || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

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
        const updateButtons = () => {
            setCanScrollLeft(bar.scrollLeft > 1);
            setCanScrollRight(bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1);
        };
        let current = -1;
        let previousY = window.scrollY;
        const updateCategory = () => {
            const fastScroll = Math.abs(window.scrollY - previousY) > 80;
            previousY = window.scrollY;
            const inMenu =
                menu.getBoundingClientRect().bottom > strip.offsetHeight &&
                strip.getBoundingClientRect().top <= 0;
            // Apply visibility in the scroll event, before React updates the active link.
            strip.toggleAttribute('data-in-menu', inMenu);
            if (!inMenu) {
                current = -1;
                return;
            }
            let active = 0;
            for (const [index, heading] of headings.entries()) {
                if (!heading) continue;
                if (heading.getBoundingClientRect().top > Math.max(180, window.innerHeight / 3))
                    break;
                active = index;
            }
            if (active === current) return;
            const link = bar.children[active];
            if (link instanceof HTMLElement) {
                const offset = link.getBoundingClientRect().left - bar.getBoundingClientRect().left;
                bar.scrollBy({
                    left: offset + (link.clientWidth - bar.clientWidth) / 2,
                    behavior:
                        current === -1 ||
                        fastScroll ||
                        matchMedia('(prefers-reduced-motion: reduce)').matches
                            ? 'instant'
                            : 'smooth',
                });
            }
            current = active;
            setActiveCategory(active);
        };
        const observer = new ResizeObserver(() => {
            updateButtons();
            updateCategory();
        });
        observer.observe(bar);
        observer.observe(strip);
        observer.observe(menu);
        bar.addEventListener('scroll', updateButtons, { passive: true });
        window.addEventListener('scroll', updateCategory, { passive: true });
        window.addEventListener('resize', updateCategory);
        updateCategory();
        return () => {
            observer.disconnect();
            bar.removeEventListener('scroll', updateButtons);
            window.removeEventListener('scroll', updateCategory);
            window.removeEventListener('resize', updateCategory);
        };
    }, [categories]);

    function step(direction: number) {
        const bar = scrollContainerRef.current;
        if (!bar) return;
        const center = bar.getBoundingClientRect().left + bar.clientWidth / 2;
        const distances = Array.from(bar.children, (child) => {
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
                            className="category-pills flex snap-x snap-proximity overflow-x-auto py-1 gap-1 sm:gap-2 no-scrollbar"
                            data-left={canScrollLeft}
                            data-right={canScrollRight}
                            ref={scrollContainerRef}
                        >
                            {categories.map((category, index) => (
                                <a
                                    key={category}
                                    href={'#' + encodeURIComponent(categoryId(category))}
                                    onClick={scrollToCategory}
                                    aria-current={index === activeCategory ? 'location' : undefined}
                                    className={cn(
                                        buttonVariants({
                                            variant: index === activeCategory ? 'default' : 'ghost',
                                            className:
                                                'snap-center rounded-full h-auto px-2 sm:px-3 md:px-4 py-1 sm:py-2 text-xs sm:text-sm bg-transparent text-white hover:bg-palace-red hover:text-white dark:hover:bg-palace-red aria-[current=location]:bg-palace-yellow aria-[current=location]:text-[#230101] aria-[current=location]:font-bold aria-[current=location]:shadow-sm',
                                        }),
                                    )}
                                >
                                    {category}
                                </a>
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
