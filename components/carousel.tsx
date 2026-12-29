'use client';
import { Button } from '@/components/ui/button';

import { createContext, use, useSyncExternalStore, type ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

type CarouselApi = NonNullable<ReturnType<typeof useEmblaCarousel>[1]>;
interface CarouselState {
    viewport: ReturnType<typeof useEmblaCarousel>[0];
    subscribe: (notify: () => void) => () => void;
    selected: () => number;
    goTo: (index: number) => void;
}
const CarouselContext = createContext<CarouselState | null>(null);
function useCarousel() {
    const carousel = use(CarouselContext);
    if (!carousel) throw new Error('Carousel controls require a Carousel parent');
    return carousel;
}

function controls(api: CarouselApi | undefined) {
    return {
        subscribe(notify: () => void) {
            api?.on('select', notify).on('reInit', notify);
            return () => {
                api?.off('select', notify).off('reInit', notify);
            };
        },
        selected: () => api?.selectedScrollSnap() ?? 0,
        goTo: (index: number) => api?.scrollTo(index),
    };
}

export function Carousel({
    children,
    options,
    delay = 3000,
}: {
    children: ReactNode;
    options: Parameters<typeof useEmblaCarousel>[0];
    delay?: number;
}) {
    const [viewport, api] = useEmblaCarousel(options, [
        Autoplay({
            delay,
            stopOnMouseEnter: true,
            stopOnInteraction: false,
            breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } },
        }),
    ]);
    return <CarouselContext value={{ viewport, ...controls(api) }}>{children}</CarouselContext>;
}

export function CarouselViewport({ children }: { children: ReactNode }) {
    const { viewport } = useCarousel();
    return (
        <div className="overflow-hidden w-full" ref={viewport}>
            <div className="flex">{children}</div>
        </div>
    );
}

export function CarouselDots({ count }: { count: number }) {
    const { subscribe, selected, goTo } = useCarousel();
    const current = useSyncExternalStore(subscribe, selected, () => 0);
    return (
        <div className="flex justify-center mt-4">
            {Array.from({ length: count }, (_, index) => (
                <Button
                    variant="ghost"
                    size="icon"
                    key={index}
                    type="button"
                    aria-label={`Go to slide ${index + 1}`}
                    aria-pressed={current === index}
                    onClick={() => goTo(index)}
                    className="size-3 p-0 rounded-full mx-1 bg-gray-300 aria-pressed:bg-red-600"
                />
            ))}
        </div>
    );
}
