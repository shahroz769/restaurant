'use client';

import { X } from 'lucide-react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    type ReactNode,
    type RefObject,
} from 'react';
import { Button } from '@/components/ui/button';
import { useSheetBack } from './use-sheet-back';

const DrawerCloseContext = createContext<(() => void) | null>(null);
export function useDrawerClose() {
    const close = useContext(DrawerCloseContext);
    if (!close) throw new Error('Missing OrderDrawer');
    return close;
}

const FOCUSABLE =
    'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

let openDrawerCount = 0;

function clearSwipeStyles(sheet: HTMLElement, backdrop: HTMLElement | null) {
    if (sheet.hasAttribute('data-swiping')) sheet.removeAttribute('data-swiping');
    if (sheet.style.transform) sheet.style.transform = '';
    if (backdrop) {
        if (backdrop.hasAttribute('data-swiping')) backdrop.removeAttribute('data-swiping');
        if (backdrop.style.opacity) backdrop.style.opacity = '';
    }
}

export default function OrderDrawer({
    open,
    children,
    cart = false,
    titleId,
    descriptionId,
    finalFocus,
    close,
}: {
    open: boolean;
    children: ReactNode;
    cart?: boolean;
    titleId?: string;
    descriptionId?: string;
    finalFocus?: RefObject<HTMLElement | null>;
    close: () => void;
}) {
    const sheetRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);
    const closingRef = useRef(false);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const closeCallbackRef = useRef(close);
    closeCallbackRef.current = close;

    const finishClose = useCallback(() => {
        if (closeTimerRef.current !== undefined) {
            globalThis.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = undefined;
        }
        closingRef.current = false;
        const sheet = sheetRef.current;
        if (sheet) {
            if (sheet.hasAttribute('data-closing')) sheet.removeAttribute('data-closing');
            clearSwipeStyles(sheet, backdropRef.current);
        }
        closeCallbackRef.current();
        requestAnimationFrame(() => finalFocus?.current?.focus({ preventScroll: true }));
    }, [finalFocus]);

    const requestClose = useCallback(() => {
        const sheet = sheetRef.current;
        const backdrop = backdropRef.current;
        if (!sheet || closingRef.current) return;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finishClose();
            return;
        }
        closingRef.current = true;
        clearSwipeStyles(sheet, backdrop);
        sheet.setAttribute('data-closing', '');
        backdrop?.setAttribute('data-closing', '');
        const onEnd = (event: TransitionEvent) => {
            if (event.target === sheet && event.propertyName === 'transform') {
                sheet.removeEventListener('transitionend', onEnd);
                finishClose();
            }
        };
        sheet.addEventListener('transitionend', onEnd);
        closeTimerRef.current = globalThis.setTimeout(() => {
            sheet.removeEventListener('transitionend', onEnd);
            finishClose();
        }, 280);
    }, [finishClose]);

    useSheetBack(open, requestClose);

    useEffect(() => {
        if (!open) return;
        const sheet = sheetRef.current;
        const backdrop = backdropRef.current;
        if (!sheet) return;
        closingRef.current = false;
        if (sheet.hasAttribute('data-closing')) sheet.removeAttribute('data-closing');
        if (backdrop?.hasAttribute('data-closing')) backdrop.removeAttribute('data-closing');

        openDrawerCount += 1;
        const nav = document.querySelector('.store-nav');
        if (nav && !nav.hasAttribute('data-drawer-open')) {
            nav.setAttribute('data-drawer-open', '');
        }

        // Move focus inside the sheet asynchronously so it never forces layout during open tap.
        const focusRaf = requestAnimationFrame(() => {
            if (!sheet.contains(document.activeElement)) {
                sheet.focus({ preventScroll: true });
            }
        });

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                requestClose();
                return;
            }
            if (event.key !== 'Tab') return;
            const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE));
            if (!items.length) {
                event.preventDefault();
                sheet.focus({ preventScroll: true });
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;
            if (event.shiftKey) {
                if (active === first || active === sheet || !sheet.contains(active)) {
                    event.preventDefault();
                    last.focus();
                }
            } else if (active === last || !sheet.contains(active)) {
                event.preventDefault();
                first.focus();
            }
        };

        // 1:1 pointer swipe-to-dismiss controller (touch + desktop mouse).
        let tracking = false;
        let swiping = false;
        let pointerId = -1;
        let startX = 0;
        let startY = 0;
        let startTime = 0;
        let lastY = 0;
        let scroller: HTMLElement | null = null;
        let sheetHeight = 400;

        const onPointerDown = (event: PointerEvent) => {
            if (closingRef.current || event.button !== 0 || !event.isPrimary) return;
            const target = event.target instanceof Element ? event.target : null;
            if (
                !target ||
                target.closest('[data-swipe-ignore], input, textarea, select, button, a')
            ) {
                return;
            }
            scroller = target.closest<HTMLElement>('[data-drawer-scroll]');
            if (scroller && scroller.scrollTop > 0) return;
            tracking = true;
            swiping = false;
            pointerId = event.pointerId;
            startX = event.clientX;
            startY = lastY = event.clientY;
            startTime = event.timeStamp;
            sheetHeight = sheet.offsetHeight || 400;
        };

        const onPointerMove = (event: PointerEvent) => {
            if (!tracking || event.pointerId !== pointerId) return;
            const dy = event.clientY - startY;
            const dx = event.clientX - startX;
            if (!swiping) {
                if (dy < 6) {
                    if (dy < -6 || Math.abs(dx) > 10) tracking = false;
                    return;
                }
                if (scroller && scroller.scrollTop > 0) {
                    tracking = false;
                    return;
                }
                if (dy <= Math.abs(dx) * 1.15) {
                    tracking = false;
                    return;
                }
                swiping = true;
                sheet.setAttribute('data-swiping', '');
                backdrop?.setAttribute('data-swiping', '');
                try {
                    sheet.setPointerCapture(pointerId);
                } catch {
                    /* Pointer may have ended before capture. */
                }
            }
            const clampedY = Math.max(0, dy);
            lastY = event.clientY;
            const progress = Math.min(1, clampedY / sheetHeight);
            sheet.style.transform = `translate3d(0, ${clampedY}px, 0)`;
            if (backdrop) backdrop.style.opacity = String(1 - progress);
        };

        const endSwipe = (event: PointerEvent, canceled: boolean) => {
            if (!tracking || event.pointerId !== pointerId) return;
            const wasSwiping = swiping;
            const dy = Math.max(0, lastY - startY);
            const dt = Math.max(1, event.timeStamp - startTime);
            const vy = dy / dt;
            tracking = false;
            swiping = false;
            pointerId = -1;
            scroller = null;
            if (!wasSwiping) return;
            if (
                !canceled &&
                (dy > Math.min(140, sheetHeight * 0.28) || (dy > 40 && vy > 0.45))
            ) {
                requestClose();
            } else {
                clearSwipeStyles(sheet, backdrop);
            }
        };

        const onPointerUp = (event: PointerEvent) => endSwipe(event, false);
        const onPointerCancel = (event: PointerEvent) => endSwipe(event, true);

        document.addEventListener('keydown', onKeyDown);
        sheet.addEventListener('pointerdown', onPointerDown, { passive: true });
        sheet.addEventListener('pointermove', onPointerMove, { passive: true });
        sheet.addEventListener('pointerup', onPointerUp, { passive: true });
        sheet.addEventListener('pointercancel', onPointerCancel, { passive: true });

        return () => {
            cancelAnimationFrame(focusRaf);
            document.removeEventListener('keydown', onKeyDown);
            sheet.removeEventListener('pointerdown', onPointerDown);
            sheet.removeEventListener('pointermove', onPointerMove);
            sheet.removeEventListener('pointerup', onPointerUp);
            sheet.removeEventListener('pointercancel', onPointerCancel);
            if (closeTimerRef.current !== undefined) {
                globalThis.clearTimeout(closeTimerRef.current);
                closeTimerRef.current = undefined;
            }
            openDrawerCount -= 1;
            if (openDrawerCount === 0) {
                document.querySelector('.store-nav')?.removeAttribute('data-drawer-open');
            }
        };
    }, [open, requestClose]);

    if (!open) return null;

    return (
        <>
            <div
                ref={backdropRef}
                aria-hidden="true"
                className="order-backdrop fixed inset-0 z-50 touch-none bg-black/45"
                onClick={requestClose}
            />
            <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center">
                <div
                    ref={sheetRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={titleId}
                    aria-describedby={descriptionId}
                    tabIndex={-1}
                    className={`order-dialog pointer-events-auto relative flex w-full flex-col overflow-hidden rounded-t-3xl bg-popover text-popover-foreground ring-1 ring-foreground/10 shadow-sm outline-none ${cart ? 'h-[85svh] max-h-[85svh] max-w-md' : 'max-h-[92dvh] max-w-lg lg:max-w-2xl'}`}
                >
                    {cart && (
                        <div
                            aria-hidden
                            className="grid h-6 shrink-0 touch-none place-items-center cursor-grab active:cursor-grabbing"
                        >
                            <div className="h-1 w-10 rounded-full bg-foreground/25" />
                        </div>
                    )}
                    <DrawerCloseContext.Provider value={requestClose}>
                        {children}
                    </DrawerCloseContext.Provider>
                    <Button
                        type="button"
                        size="icon"
                        data-swipe-ignore=""
                        aria-label="Close"
                        onClick={requestClose}
                        className="absolute top-3 right-3 size-11 rounded-full border-0 shadow-sm outline-0! hover:bg-palace-red hover:text-white focus-visible:bg-foreground focus-visible:text-background focus-visible:ring-0"
                    >
                        <X className="size-5" strokeWidth={2.5} />
                    </Button>
                </div>
            </div>
        </>
    );
}
