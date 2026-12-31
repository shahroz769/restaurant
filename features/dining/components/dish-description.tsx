'use client';

import { useEffect, useState, type ReactNode } from 'react';

type ActiveTip = { text: string; top: number; left: number };

export function DescriptionTooltipLayer({ children }: { children: ReactNode }) {
    const [tip, setTip] = useState<ActiveTip | null>(null);

    useEffect(() => {
        if (!tip) return;
        const close = () => setTip(null);
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close();
        };
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target;
            if (target instanceof Element && target.closest('[data-desc-tip]')) return;
            close();
        };
        window.addEventListener('scroll', close, { passive: true });
        window.addEventListener('resize', close, { passive: true });
        window.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => {
            window.removeEventListener('scroll', close);
            window.removeEventListener('resize', close);
            window.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointerDown, true);
        };
    }, [tip]);

    return (
        <div
            onClick={(event) => {
                const target =
                    event.target instanceof Element
                        ? event.target.closest<HTMLElement>('[data-dish-desc]')
                        : null;
                if (!target) return;
                if (target.scrollHeight <= target.clientHeight + 1) return;
                const rect = target.getBoundingClientRect();
                const text = target.textContent ?? '';
                if (!text) return;
                const left = Math.max(
                    12,
                    Math.min(rect.left + rect.width / 2, window.innerWidth - 12),
                );
                const top = Math.max(12, rect.top - 8);
                setTip((prev) => (prev?.text === text && Math.abs(prev.top - top) < 4 ? null : { text, top, left }));
            }}
        >
            {children}
            {tip && (
                <div
                    role="tooltip"
                    data-desc-tip=""
                    className="fixed z-50 w-max max-w-[min(20rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-full rounded-lg bg-foreground px-3 py-2 text-sm leading-snug text-background shadow-md wrap-anywhere"
                    style={{ top: tip.top, left: tip.left }}
                >
                    {tip.text}
                </div>
            )}
        </div>
    );
}

export default function DishDescription({ text }: { text: string }) {
    return (
        <p
            data-dish-desc=""
            className="min-w-0 line-clamp-2 text-sm md:text-base leading-snug text-gray-600 dark:text-muted-foreground wrap-anywhere cursor-pointer"
        >
            {text}
        </p>
    );
}
