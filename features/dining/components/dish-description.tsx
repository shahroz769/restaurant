'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { CardDescription } from '@/components/ui/card';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

export default function DishDescription({ text }: { text: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const id = useId();
    const [clipped, setClipped] = useState(false);
    const [open, setOpen] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const measure = () => setClipped(node.scrollHeight > node.clientHeight);
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [text]);

    return (
        <CardDescription className="min-w-0 text-sm md:text-base leading-snug text-gray-600 dark:text-muted-foreground">
            <Tooltip open={open && clipped} onOpenChange={setOpen} triggerId={id}>
                <TooltipTrigger
                    id={id}
                    type="button"
                    disabled={!clipped}
                    tabIndex={clipped ? 0 : -1}
                    className="block w-full text-left disabled:pointer-events-none"
                    closeOnClick={false}
                    onClick={() => setOpen(!open)}
                >
                    <span ref={ref} className="line-clamp-2 wrap-anywhere">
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
