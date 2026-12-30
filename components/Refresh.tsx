'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
export function Refresh() {
    const router = useRouter();
    useEffect(() => {
        const timer = setInterval(() => {
            if (!document.hidden && navigator.onLine) router.refresh();
        }, 20000);
        return () => clearInterval(timer);
    }, [router]);
    return null;
}
