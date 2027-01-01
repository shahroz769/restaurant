'use client';

import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { useSheetBack } from './use-sheet-back';

// The portal stays mounted through the exit. Release its history entry,
// body marker, and scroll guards only after the drawer has finished moving,
// including on swipe dismissal.
let openDrawerCount = 0;
function DrawerPortalEffects({
    close,
    viewportRef,
}: {
    close: () => void;
    viewportRef: RefObject<HTMLDivElement | null>;
}) {
    useSheetBack(true, close);
    useEffect(() => {
        openDrawerCount += 1;
        document.querySelector('.store-nav')?.setAttribute('data-drawer-open', '');
        const viewport = viewportRef.current;
        const stopWheel = (event: WheelEvent) => {
            const target = event.target instanceof Element ? event.target : null;
            const scroller = target?.closest<HTMLElement>('[data-drawer-scroll]');
            if (!scroller) {
                event.preventDefault();
                return;
            }
            const atTop = scroller.scrollTop <= 0 && event.deltaY < 0;
            const atBottom =
                scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1 &&
                event.deltaY > 0;
            if (atTop || atBottom || scroller.scrollHeight <= scroller.clientHeight) {
                event.preventDefault();
            }
        };
        const stopBackdropTouch = (event: TouchEvent) => {
            if (event.target === viewport) event.preventDefault();
        };
        viewport?.addEventListener('wheel', stopWheel, { passive: false });
        viewport?.addEventListener('touchmove', stopBackdropTouch, { passive: false });
        return () => {
            viewport?.removeEventListener('wheel', stopWheel);
            viewport?.removeEventListener('touchmove', stopBackdropTouch);
            openDrawerCount -= 1;
            if (openDrawerCount === 0)
                document.querySelector('.store-nav')?.removeAttribute('data-drawer-open');
        };
    }, [viewportRef]);
    return null;
}

// Base UI registers these non-inheriting properties on the first popup layout.
// Schedule registration from long-lived providers while idle so the
// document-wide style invalidation doesn't block the first drawer open tap.
let registered = false;
function prepareSwipeStyles() {
    if (registered || typeof CSS === 'undefined' || !CSS.registerProperty) return;
    registered = true;
    for (const suffix of [
        'swipe-movement-x',
        'swipe-movement-y',
        'snap-point-offset',
        'swipe-progress',
        'swipe-strength',
    ]) {
        const length = suffix !== 'swipe-progress' && suffix !== 'swipe-strength';
        try {
            CSS.registerProperty({
                name: `--drawer-${suffix}`,
                inherits: false,
                syntax: length ? '<length>' : '<number>',
                initialValue: length ? '0px' : suffix === 'swipe-strength' ? '1' : '0',
            });
        } catch (error) {
            // A drawer may have opened before this idle callback.
            if (!(error instanceof DOMException && error.name === 'InvalidModificationError'))
                throw error;
        }
    }
}

export function schedulePrepareSwipeStyles() {
    if (registered || typeof window === 'undefined') return;
    if (typeof window.requestIdleCallback === 'function') {
        const idle = requestIdleCallback(prepareSwipeStyles);
        return () => cancelIdleCallback(idle);
    }
    const timer = window.setTimeout(prepareSwipeStyles, 150);
    return () => clearTimeout(timer);
}

export default function OrderDrawer({
    children,
    cart = false,
    active = true,
    finalFocus,
    close,
}: {
    children: ReactNode;
    cart?: boolean;
    active?: boolean;
    finalFocus?: RefObject<HTMLElement | null>;
    close: () => void;
}) {
    const viewportRef = useRef<HTMLDivElement>(null);
    return (
        <Drawer.Portal keepMounted={cart}>
            {active && <DrawerPortalEffects close={close} viewportRef={viewportRef} />}
            <Drawer.Backdrop className="order-backdrop fixed inset-0 z-50 touch-none bg-black/45" />
            <Drawer.Viewport
                ref={viewportRef}
                className="fixed inset-0 z-50 flex touch-manipulation items-end justify-center"
            >
                <Drawer.Popup
                    finalFocus={finalFocus}
                    className={`order-drawer relative flex w-full flex-col overflow-hidden rounded-t-3xl bg-popover text-popover-foreground ring-1 ring-foreground/10 shadow-sm outline-none ${cart ? 'h-[85svh] max-h-[85svh] max-w-md' : 'max-h-[92dvh] max-w-lg lg:max-w-2xl'}`}
                >
                    {cart && (
                        <div
                            aria-hidden
                            className="grid h-6 shrink-0 touch-none place-items-center cursor-grab active:cursor-grabbing"
                        >
                            <div className="h-1 w-9 rounded-full bg-foreground/20" />
                        </div>
                    )}
                    {children}
                    <Drawer.Close
                        data-base-ui-swipe-ignore=""
                        aria-label="Close"
                        render={
                            <Button
                                variant="ghost"
                                size="icon"
                                className={
                                    cart
                                        ? 'absolute top-6 end-5 size-11 rounded-full bg-muted text-foreground/80 outline-none hover:bg-foreground/12 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60'
                                        : 'absolute top-3.5 end-3.5 size-11 rounded-full bg-popover/90 text-foreground shadow-sm ring-1 ring-black/10 backdrop-blur-sm outline-none hover:bg-popover focus-visible:ring-2 focus-visible:ring-ring/60 dark:ring-white/15'
                                }
                            />
                        }
                    >
                        <X className="size-[18px]" strokeWidth={2.25} absoluteStrokeWidth />
                    </Drawer.Close>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    );
}
