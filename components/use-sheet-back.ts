'use client';

import { useEffect, useEffectEvent } from 'react';

// Share one entry when switching directly from customization to the cart.
let owner: symbol | undefined;
function hasSheetEntry() {
    return (history.state as { storeSheet?: boolean } | null)?.storeSheet;
}

// A link replaces the temporary entry. Don't also go back while its route loads.
export function leaveSheet() {
    if (hasSheetEntry()) history.replaceState(null, '');
}

export function useSheetBack(open: boolean, close: () => void) {
    const dismiss = useEffectEvent(close);
    useEffect(() => {
        if (!open) return;
        const token = Symbol();
        owner = token;
        if (!hasSheetEntry()) history.pushState({ storeSheet: true }, '');
        function back() {
            if (owner !== token) return;
            owner = undefined;
            dismiss();
        }
        window.addEventListener('popstate', back);
        return () => {
            window.removeEventListener('popstate', back);
            queueMicrotask(() => {
                if (owner !== token) return;
                owner = undefined;
                if (hasSheetEntry()) history.back();
            });
        };
    }, [open]);
}
