'use client';

import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { useSheetBack } from './use-sheet-back';

// Keep the viewport mounted for Base UI's measurements. The form and history
// entry live through the exit animation, then reset when Base UI hides the popup.
function DrawerContents({ close, children }: { close: () => void; children: ReactNode }) {
    useSheetBack(true, close);
    return children;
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
    return (
        <Drawer.Portal keepMounted>
            <Drawer.Backdrop className="order-backdrop fixed inset-0 z-50 bg-black/45" />
            <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
                <Drawer.Popup
                    render={({ children, ...props }) => (
                        <div {...props}>
                            {!props.hidden && (
                                <DrawerContents close={close}>{children}</DrawerContents>
                            )}
                        </div>
                    )}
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
                                className="absolute top-3 right-3 size-11 rounded-full border-0 shadow-md hover:bg-palace-red hover:text-white focus-visible:bg-foreground focus-visible:text-background focus-visible:ring-0"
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
