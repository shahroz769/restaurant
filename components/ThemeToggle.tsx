'use client';

import { Moon, Sun } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function ThemeToggle() {
    const path = usePathname();
    const standalone = path.startsWith('/admin') || path === '/verify';
    const position = standalone
        ? 'ml-auto mr-4 mt-3 flex'
        : `absolute right-4 z-10 md:top-2.5 md:right-5 ${path === '/' ? 'top-8' : 'top-3'}`;

    return (
        <Button
            size="icon"
            className={`${position} size-11 bg-transparent hover:bg-transparent ${path === '/' ? 'text-white md:text-foreground' : 'text-foreground'}`}
            onClick={() => {
                const dark = document.documentElement.classList.toggle('dark');
                document.cookie = `theme=${dark ? 'dark' : 'light'}; Path=/; Max-Age=31536000; SameSite=Lax`;
            }}
        >
            <Moon className="size-5 dark:hidden" />
            <Sun className="hidden size-5 dark:block" />
            <span className="sr-only dark:hidden">Switch to dark mode</span>
            <span className="sr-only hidden dark:block">Switch to light mode</span>
        </Button>
    );
}
