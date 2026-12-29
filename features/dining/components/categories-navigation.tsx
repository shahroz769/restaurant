'use client';

import { useEffect, useRef, useState } from 'react';
import { categoryId } from '../categories';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CategoriesNavigation({ categories }: { categories: readonly string[] }) {
    const [activeCategory, setActiveCategory] = useState(0);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const bar = scrollContainerRef.current;
        if (!bar) return;
        const headings = categories.map((name) => document.getElementById(categoryId(name)));
        const updateButtons = () => {
            setCanScrollLeft(bar.scrollLeft > 1);
            setCanScrollRight(bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 1);
        };
        let current = -1;
        let frame = 0;
        const updateCategory = () => {
            frame = 0;
            let active = 0;
            for (const [index, heading] of headings.entries()) {
                if (!heading) continue;
                if (heading.getBoundingClientRect().top > Math.max(180, window.innerHeight / 3))
                    break;
                active = index;
            }
            if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
                active = categories.length - 1;
            if (active === current) return;
            const link = bar.children[active];
            if (link instanceof HTMLElement) {
                const offset = link.getBoundingClientRect().left - bar.getBoundingClientRect().left;
                bar.scrollBy({
                    left: offset + (link.clientWidth - bar.clientWidth) / 2,
                    behavior: 'smooth',
                });
            }
            if (current !== -1)
                history.replaceState(null, '', '#' + categoryId(categories[active]));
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

    const scrollLeft = () => {
        scrollContainerRef.current?.scrollBy({
            left: -200,
            behavior: 'smooth',
        });
    };

    const scrollRight = () => {
        scrollContainerRef.current?.scrollBy({
            left: 200,
            behavior: 'smooth',
        });
    };

    return (
        <nav
            aria-label="Menu categories"
            className="z-50 w-full bg-white/40 backdrop-blur-md shadow-md"
        >
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 relative">
                {canScrollLeft && (
                    <button
                        className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-gray-900 p-1 sm:p-2 rounded-full shadow-md z-10 transition-opacity duration-200 hover:bg-gray-700 active:bg-gray-800"
                        onClick={scrollLeft}
                        aria-label="Scroll left"
                    >
                        <ChevronLeft size={16} className="text-white sm:hidden" />
                        <ChevronLeft size={20} className="text-white hidden sm:block" />
                    </button>
                )}
                <div
                    className="flex overflow-x-auto py-3 sm:py-4 space-x-1 sm:space-x-2 no-scrollbar"
                    ref={scrollContainerRef}
                >
                    {categories.map((category, index) => (
                        <a
                            key={category}
                            href={'#' + categoryId(category)}
                            aria-current={index === activeCategory ? 'location' : undefined}
                            className={`whitespace-nowrap px-2 sm:px-3 md:px-4 py-1 sm:py-2 rounded-full transition-all duration-200 text-xs sm:text-sm font-medium ${
                                index === activeCategory
                                    ? 'bg-gray-900 text-white shadow-md'
                                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300 hover:text-gray-900'
                            }`}
                        >
                            {category}
                        </a>
                    ))}
                </div>
                {canScrollRight && (
                    <button
                        className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gray-900 p-1 sm:p-2 rounded-full shadow-md z-10 transition-opacity duration-200 hover:bg-gray-700 active:bg-gray-800"
                        onClick={scrollRight}
                        aria-label="Scroll right"
                    >
                        <ChevronRight size={16} className="text-white sm:hidden" />
                        <ChevronRight size={20} className="text-white hidden sm:block" />
                    </button>
                )}
            </div>
        </nav>
    );
}
