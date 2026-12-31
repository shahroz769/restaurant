'use client';

import { useEffect, useEffectEvent } from 'react';

// Share one entry when switching directly from customization to the cart.
let owner: symbol | undefined;
let onBack: (() => void) | undefined;
let suppressing = false;
let suppressTimer = 0;

function hasSheetEntry() {
    return (history.state as { storeSheet?: boolean } | null)?.storeSheet;
}

// iOS WebKit triggers a history-traversal snapshot/repaint flash on history.back(),
// even for same-document pushState entries. Users dismiss drawers via swipe or Close.
function isIOS() {
    if (typeof navigator === 'undefined') return false;
    return (
        /iP(ad|hone|od)/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
}

// Register at module evaluation time so this listener precedes Next.js AppRouter's
// popstate listener (registered inside useEffect). popstate is dispatched on window
// (AT_TARGET), so registration order — not capture — determines execution order.
function installPopListener() {
    if (typeof window === 'undefined') return;
    window.addEventListener(
        'popstate',
        (event) => {
            if (suppressing) {
                suppressing = false;
                clearTimeout(suppressTimer);
                event.stopImmediatePropagation();
                return;
            }
            if (owner && onBack) {
                owner = undefined;
                const dismiss = onBack;
                onBack = undefined;
                event.stopImmediatePropagation();
                dismiss();
            }
        },
        true,
    );
}
installPopListener();

function popSheetEntry() {
    suppressing = true;
    clearTimeout(suppressTimer);
    suppressTimer = window.setTimeout(() => {
        suppressing = false;
    }, 500);
    history.back();
}

// A link replaces the temporary entry. Don't also go back while its route loads.
export function leaveSheet() {
    if (hasSheetEntry()) history.replaceState(null, '');
}

export function useSheetBack(open: boolean, close: () => void) {
    const dismiss = useEffectEvent(close);
    useEffect(() => {
        if (!open || isIOS()) return;
        const token = Symbol();
        owner = token;
        onBack = () => dismiss();
        if (!hasSheetEntry()) history.pushState({ storeSheet: true }, '');
        return () => {
            queueMicrotask(() => {
                if (owner !== token) return;
                owner = undefined;
                onBack = undefined;
                if (hasSheetEntry()) popSheetEntry();
            });
        };
    }, [open]);
}
