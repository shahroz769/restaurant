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
                document
                    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
                    .forEach((tag) => {
                        tag.content = theme === 'dark' ? '#141312' : '#f4efe3';
                    });
                document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
            }}
        >
            <span aria-hidden className="theme-icons grid size-5">
                <Moon className="col-start-1 row-start-1 size-5 dark:scale-25 dark:opacity-0 dark:motion-safe:blur-[4px]" />
                <Sun className="col-start-1 row-start-1 size-5 scale-25 opacity-0 motion-safe:blur-[4px] dark:scale-100 dark:opacity-100 dark:motion-safe:blur-none" />
            </span>
            <span className={standalone ? 'sr-only' : undefined}>
                <span className="dark:hidden">Switch to dark mode</span>
                <span className="hidden dark:block">Switch to light mode</span>
            </span>
        </Button>
    );
}
