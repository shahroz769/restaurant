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
                const theme = getComputedStyle(root).colorScheme === 'dark' ? 'light' : 'dark';
                root.classList.remove('light', 'dark');
                root.classList.add(theme);
                document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
            }}
        >
            <Moon className="size-5 dark:hidden" />
            <Sun className="hidden size-5 dark:block" />
            <span className={standalone ? 'sr-only' : undefined}>
                <span className="dark:hidden">Switch to dark mode</span>
                <span className="hidden dark:block">Switch to light mode</span>
            </span>
        </Button>
    );
}
