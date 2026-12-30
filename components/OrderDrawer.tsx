'use client';

import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

export default function OrderDrawer({
    children,
    cart = false,
}: {
    children: ReactNode;
    cart?: boolean;
}) {
    return (
        <Drawer.Portal>
            <Drawer.Backdrop className="order-backdrop fixed inset-0 z-50 bg-black/45" />
            <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
                <Drawer.Popup
                    className={`order-drawer relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-popover text-popover-foreground shadow-xl outline-none ${cart ? 'h-[85dvh] max-w-md' : 'max-w-lg lg:max-w-2xl'}`}
                >
                    <div
                        aria-hidden
                        className="grid h-6 shrink-0 touch-none place-items-center cursor-grab active:cursor-grabbing"
                    >
                        <div className="h-1 w-10 rounded-full bg-foreground/25" />
                    </div>
                    {children}
                    <Drawer.Close
                        aria-label="Close"
                        render={
                            <Button
                                variant="ghost"
                                size="icon"
                                className="absolute top-2 right-2 size-11 rounded-full bg-popover shadow-sm"
                            />
                        }
                    >
                        <X />
                    </Drawer.Close>
                </Drawer.Popup>
            </Drawer.Viewport>
        </Drawer.Portal>
    );
}
