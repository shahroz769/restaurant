'use client';

import { useEffect, useState, type ReactElement } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export default function NavHint({
    label,
    children,
    side = 'top',
}: {
    label: string;
    children: ReactElement;
    side?: 'top' | 'bottom';
}) {
    const [hoverable, setHoverable] = useState(false);
    useEffect(() => {
        const mq = matchMedia('(hover: hover) and (pointer: fine)');
        setHoverable(mq.matches);
        const onChange = (event: MediaQueryListEvent) => setHoverable(event.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    if (!hoverable) return children;
    return (
        <Tooltip>
            <TooltipTrigger render={children} />
            <TooltipContent
                side={side}
                sideOffset={8}
                showArrow={false}
                className="rounded-full bg-palace-yellow px-3 py-1.5 font-semibold text-[#230101] shadow-md"
            >
                {label}
            </TooltipContent>
        </Tooltip>
    );
}
