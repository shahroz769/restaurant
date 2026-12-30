'use client';

import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';
import { useEffect, type ReactNode, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { useSheetBack } from './use-sheet-back';

// The portal stays mounted through the exit. Release its history entry only
// after the drawer has finished moving, including on swipe dismissal.
function DrawerHistory({ close }: { close: () => void }) {
    useSheetBack(true, close);
    return null;
}

// Base UI registers these non-inheriting properties on the first popup layout.
// Register them while idle so the document-wide style pass doesn't block a tap.
let registered = false;
function prepareSwipeStyles() {
    if (registered || !CSS.registerProperty) return;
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

export default function OrderDrawer({
    children,
    cart = false,
    finalFocus,
    close,
}: {
    children: ReactNode;
    cart?: boolean;
    finalFocus?: RefObject<HTMLElement | null>;
    close: () => void;
}) {
    useEffect(() => {
        if (registered || !window.requestIdleCallback) return;
        const idle = requestIdleCallback(prepareSwipeStyles);
        return () => cancelIdleCallback(idle);
    }, []);
    return (
        <Drawer.Portal>
            <DrawerHistory close={close} />
            <Drawer.Backdrop className="order-backdrop fixed inset-0 z-50 bg-black/45" />
            <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
                <Drawer.Popup
                    finalFocus={finalFocus}
                    className={`order-drawer relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-popover text-popover-foreground shadow-xl outline-none ${cart ? 'h-[85dvh] max-w-md' : 'max-w-lg lg:max-w-2xl'}`}
                >
                    {cart && (
                        <div
                            aria-hidden
                            className="grid h-6 shrink-0 touch-none place-items-center cursor-grab active:cursor-grabbing"
                        >
                            <div className="h-1 w-10 rounded-full bg-foreground/25" />
                        </div>
                    )}
                    {children}
                    <Drawer.Close
                        data-base-ui-swipe-ignore=""
                        aria-label="Close"
                        render={
                            <Button
                                size="icon"
                                className="absolute top-3 right-3 size-11 rounded-full border-0 shadow-md outline-0! hover:bg-palace-red hover:text-white focus-visible:bg-foreground focus-visible:text-background focus-visible:ring-0"
                            />
                        }
                    >
                        <X className="size-5" strokeWidth={2.5} />
                    </Drawer.Close>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    );
}
