'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ThemeToggle({ standalone = false }: { standalone?: boolean }) {
    return (
        <Button
            variant="ghost"
            className={
                standalone
                    ? 'flex size-11 rounded-full'
                    : 'h-auto justify-start gap-4 rounded-xl px-3 py-3.5 text-base [&_svg]:text-primary'
            }
            onClick={() => {
                const root = document.documentElement;
                const next = root.classList.contains('light')
                    ? 'dark'
                    : root.classList.contains('dark')
                      ? 'device'
                      : 'light';
                root.classList.remove('light', 'dark');
                if (next === 'device') {
                    document.cookie = 'theme=; Path=/; Max-Age=0; SameSite=Lax';
                } else {
                    root.classList.add(next);
                    document.cookie = `theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
                }
            }}
        >
            <span aria-hidden className="theme-icons grid size-5">
                <Monitor className="theme-icon-device col-start-1 row-start-1 size-5" />
                <Sun className="theme-icon-light col-start-1 row-start-1 size-5" />
                <Moon className="theme-icon-dark col-start-1 row-start-1 size-5" />
            </span>
            <span className={standalone ? 'sr-only' : undefined}>
                <span className="theme-label theme-label-device">
                    Theme: Device
                    <span className="sr-only">. Switch to light mode</span>
                </span>
                <span className="theme-label theme-label-light">
                    Theme: Light
                    <span className="sr-only">. Switch to dark mode</span>
                </span>
                <span className="theme-label theme-label-dark">
                    Theme: Dark
                    <span className="sr-only">. Switch to device theme</span>
                </span>
            </span>
        </Button>
    );
}
