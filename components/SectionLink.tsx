'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { leaveSheet } from './use-sheet-back';

// The navbar owns scrolling so it can distinguish link navigation from a swipe.
export default function SectionLink({
    href,
    ...props
}: ComponentProps<typeof Link> & { href: string }) {
    return (
        <Link
            {...props}
            href={href}
            scroll={false}
            onNavigate={(event) => {
                if (props.replace) leaveSheet();
                if (location.pathname !== '/') return;
                const hash = new URL(href, location.href).hash;
                if (!document.getElementById(decodeURIComponent(hash.slice(1)))) return;
                event.preventDefault();
                if (props.replace) history.replaceState(null, '', hash);
                else if (location.hash !== hash) history.pushState(null, '', hash);
                window.dispatchEvent(new Event('store:section'));
            }}
        />
    );
}
