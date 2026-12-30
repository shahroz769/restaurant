'use client';

import { useLayoutEffect, useRef } from 'react';

export default function Quantity({ value }: { value: number | string }) {
    const node = useRef<HTMLSpanElement>(null);
    const previous = useRef(value);
    useLayoutEffect(() => {
        if (previous.current === value) return;
        previous.current = value;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const animation = node.current?.animate(
            [
                { opacity: 0.55, transform: 'translateY(2px) scale(.94)' },
                { opacity: 1, transform: 'none' },
            ],
            { duration: 150, easing: 'ease-out' },
        );
        return () => animation?.cancel();
    }, [value]);
    return (
        <span ref={node} className="inline-block tabular-nums">
            {value}
        </span>
    );
}
