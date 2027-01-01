'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

type ActiveTip = { text: string; top: number; left: number };

export function DescriptionTooltipLayer({ children }: { children: ReactNode }) {
    const [tip, setTip] = useState<ActiveTip | null>(null);
    const tipId = useId();
    const triggerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!tip) return;
        const trigger = triggerRef.current;
        if (trigger) {
            trigger.setAttribute('aria-describedby', tipId);
            trigger.setAttribute('aria-expanded', 'true');
        }
        const close = (restoreFocus = false) => {
            setTip(null);
            if (restoreFocus && trigger?.isConnected) trigger.focus();
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close(true);
        };
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target;
            if (target instanceof Element && target.closest('[data-desc-tip]')) return;
            close(false);
        };
        const onScroll = () => close(false);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        window.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => {
            if (trigger) {
                trigger.removeAttribute('aria-describedby');
                trigger.setAttribute('aria-expanded', 'false');
            }
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            window.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointerDown, true);
        };
    }, [tip, tipId]);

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
                triggerRef.current = target;
                setTip((prev) =>
                    prev?.text === text && Math.abs(prev.top - top) < 4
                        ? null
                        : { text, top, left },
                );
            }}
        >
            {children}
            {tip && (
                <div
                    id={tipId}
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
        <button
            type="button"
            data-dish-desc=""
            aria-expanded="false"
            className="min-w-0 line-clamp-2 cursor-pointer rounded-sm text-start text-sm leading-[1.4] text-gray-600 wrap-anywhere focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 md:text-base dark:text-muted-foreground"
        >
            {text}
        </button>
    );
}
