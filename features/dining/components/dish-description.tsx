'use client';

import { useCallback, useId, useRef, useState } from 'react';
import { CardDescription } from '@/components/ui/card';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

let observer: ResizeObserver | undefined;
const descriptions = new WeakMap<Element, (clipped: boolean) => void>();

function observeDescription(node: HTMLSpanElement, update: (clipped: boolean) => void) {
    // Read every clamped height before changing focusability. Avoid mounting
    // another React update for each description entering a visible grid.
    observer ??= new ResizeObserver((entries) => {
        const changes = [];
        for (const { target } of entries) {
            const button = target.parentElement;
            const update = descriptions.get(target);
            if (!(button instanceof HTMLButtonElement) || !update || !target.clientHeight) continue;
            const clipped = target.scrollHeight > target.clientHeight;
            changes.push({ button, clipped, update });
        }
        for (const { button, clipped, update } of changes) {
            if (button.disabled === !clipped && button.tabIndex === (clipped ? 0 : -1)) continue;
            button.disabled = !clipped;
            button.tabIndex = clipped ? 0 : -1;
            if (clipped) button.removeAttribute('aria-disabled');
            else button.setAttribute('aria-disabled', 'true');
            update(clipped);
        }
    });
    descriptions.set(node, update);
    observer.observe(node);
    return () => {
        observer?.unobserve(node);
        descriptions.delete(node);
    };
}

export default function DishDescription({ text }: { text: string }) {
    const id = useId();
    const clipped = useRef(false);
    const [open, setOpen] = useState(false);
    const ref = useCallback((node: HTMLSpanElement | null) => {
        if (!node) return;
        return observeDescription(node, (isClipped) => {
            clipped.current = isClipped;
            if (!isClipped) setOpen(false);
        });
    }, []);

    return (
        <CardDescription className="min-w-0 text-sm md:text-base leading-snug text-gray-600 dark:text-muted-foreground">
            <Tooltip
                open={open}
                onOpenChange={(next) => {
                    if (next && !clipped.current) return;
                    setOpen(next);
                }}
                triggerId={id}
            >
                <TooltipTrigger
                    id={id}
                    type="button"
                    aria-disabled="true"
                    tabIndex={-1}
                    className="block w-full text-left disabled:pointer-events-none"
                    closeOnClick={false}
                    onClick={() => {
                        if (clipped.current) setOpen(!open);
                    }}
                >
                    <span key={text} ref={ref} className="line-clamp-2 wrap-anywhere">
                        {text}
                    </span>
                </TooltipTrigger>
                <TooltipContent className="max-w-[min(20rem,90vw)] text-sm leading-snug wrap-anywhere">
                    {text}
                </TooltipContent>
            </Tooltip>
        </CardDescription>
    );
}
