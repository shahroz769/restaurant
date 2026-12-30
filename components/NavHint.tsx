import type { ReactElement } from 'react';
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
