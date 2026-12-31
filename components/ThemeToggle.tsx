'use client';

import { Moon, Sun } from 'lucide-react';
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
                const isDark =
                    root.classList.contains('dark') ||
                    (!root.classList.contains('light') &&
                        matchMedia('(prefers-color-scheme: dark)').matches);
                const theme = isDark ? 'light' : 'dark';
                root.classList.remove('light', 'dark');
                root.classList.add(theme);
                document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
            }}
        >
            <span aria-hidden className="theme-icons grid size-5">
                <Moon className="col-start-1 row-start-1 size-5 dark:scale-25 dark:opacity-0" />
                <Sun className="col-start-1 row-start-1 size-5 scale-25 opacity-0 dark:scale-100 dark:opacity-100" />
            </span>
            <span className={standalone ? 'sr-only' : undefined}>
                <span className="dark:hidden">Switch to dark mode</span>
                <span className="hidden dark:block">Switch to light mode</span>
            </span>
        </Button>
    );
}
