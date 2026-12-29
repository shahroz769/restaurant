'use client';

import { useEffect, useRef, useState } from 'react';
import { categoryId } from '../categories';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';

export default function CategoriesNavigation({ categories }: { categories: readonly string[] }) {
    const [showStrip, setShowStrip] = useState(false);
    const [activeCategory, setActiveCategory] = useState(0);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = scrollContainerRef.current;
        const pictures = document.getElementById('category-pictures');
        if (!bar || !pictures) return;
        const headings = categories.map((name) => document.getElementById(categoryId(name)));
        const updateButtons = () => {
            setCanScrollLeft(bar.scrollLeft > 1);
            setCanScrollRight(bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1);
        };
        let current = -1;
        let frame = 0;
        const updateCategory = () => {
            frame = 0;
            const pastPictures = pictures.getBoundingClientRect().bottom <= 0;
            setShowStrip(pastPictures);
            if (!pastPictures) return;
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
                    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                        ? 'instant'
                        : 'smooth',
                });
            }
            current = active;
            setActiveCategory(active);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(updateCategory);
        };
        const observer = new ResizeObserver(() => {
            updateButtons();
            onScroll();
        });
        observer.observe(bar);
        observer.observe(pictures);
        bar.addEventListener('scroll', updateButtons, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            bar.removeEventListener('scroll', updateButtons);
            window.removeEventListener('scroll', onScroll);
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
        <nav
            aria-label="Menu categories"
            className="category-strip w-full shadow-sm"
            style={{ visibility: showStrip ? 'visible' : 'hidden' }}
        >
            <div className="mx-auto grid max-w-screen-xl grid-cols-[2.25rem_minmax(0,1fr)_2.25rem] items-center gap-1 sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] sm:gap-2">
                <Button
                    size="icon"
                    disabled={!canScrollLeft}
                    className="size-8 sm:size-10 justify-self-center rounded-full bg-gray-900 text-white shadow-md hover:bg-gray-700 disabled:invisible"
                    onClick={() => step(-1)}
                    aria-label="Scroll left"
                >
                    <ChevronLeft className="size-5" />
                </Button>
                <div
                    className="flex snap-x snap-proximity overflow-x-auto py-3 sm:py-4 gap-1 sm:gap-2 no-scrollbar"
                    ref={scrollContainerRef}
                >
                    {categories.map((category, index) => (
                        <a
                            key={category}
                            href={'#' + encodeURIComponent(categoryId(category))}
                            aria-current={index === activeCategory ? 'location' : undefined}
                            className={buttonVariants({
                                variant: index === activeCategory ? 'default' : 'ghost',
                                className:
                                    'snap-center rounded-full h-auto px-2 sm:px-3 md:px-4 py-1 sm:py-2 text-xs sm:text-sm bg-white text-gray-800 hover:bg-red-50 hover:text-red-800 aria-[current=location]:bg-primary aria-[current=location]:text-white aria-[current=location]:shadow-sm',
                            })}
                        >
                            {category}
                        </a>
                    ))}
                </div>
                <Button
                    size="icon"
                    disabled={!canScrollRight}
                    className="size-8 sm:size-10 justify-self-center rounded-full bg-gray-900 text-white shadow-md hover:bg-gray-700 disabled:invisible"
                    onClick={() => step(1)}
                    aria-label="Scroll right"
                >
                    <ChevronRight className="size-5" />
                </Button>
            </div>
        </nav>
    );
}
