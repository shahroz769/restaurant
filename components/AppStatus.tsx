'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useStore } from '@/features/order/cart';
import { money } from '@/features/order/options';
import { photoKey, prunePhotos } from '@/lib/offline-photos';

function subscribe(notify: () => void) {
    window.addEventListener('online', notify);
    window.addEventListener('offline', notify);
    return () => {
        window.removeEventListener('online', notify);
        window.removeEventListener('offline', notify);
    };
}

export function useOnline() {
    return useSyncExternalStore(
        subscribe,
        () => navigator.onLine,
        () => true,
    );
}

export function AppStatus() {
    const online = useOnline();
    const store = useStore();
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch((error) => {
            console.warn('Offline mode unavailable', error);
        });
    }, []);
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production' || !('caches' in window)) return;
        const run = () => {
            // Save only the public menu. The page itself includes session and cart data.
            const { config, categories, items } = store;
            void prunePhotos(items).catch(() => {});
            const byCategory = new Map<string, typeof items>();
            for (const item of items) {
                let list = byCategory.get(item.category);
                if (!list) {
                    list = [];
                    byCategory.set(item.category, list);
                }
                list.push(item);
            }
            const menu = categories.map(({ id, name }) => ({
                name,
                dishes: (byCategory.get(id) ?? []).map((item) => ({
                    name: item.engName,
                    photo: item.image ? photoKey(item.image) : undefined,
                    price: money(item.price, config.currency),
                })),
            }));
            caches
                .open('palace-menu-v1')
                .then((cache) =>
                    cache.put(
                        '/offline-menu.json',
                        Response.json({ menu, brand: config.brand, saved: Date.now() }),
                    ),
                )
                .catch(() => {
                    // Private browsing or storage limits may prevent offline storage.
                });
        };
        if (typeof window.requestIdleCallback === 'function') {
            const id = window.requestIdleCallback(run, { timeout: 4000 });
            return () => window.cancelIdleCallback(id);
        }
        const timer = globalThis.setTimeout(run, 1000);
        return () => globalThis.clearTimeout(timer);
    }, [store]);

    if (online) return null;
    return (
        <div
            role="status"
            className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-center gap-2 bg-foreground px-3 pt-[calc(.5rem+env(safe-area-inset-top))] pb-2 text-sm text-background"
        >
            <WifiOff className="size-4" aria-hidden />
            Offline. Reconnect to place or track an order.
        </div>
    );
}

type InstallPrompt = Event & { prompt: () => Promise<unknown> };

export function InstallApp() {
    const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
    const [installed, setInstalled] = useState(false);
    useEffect(() => {
        const mode = matchMedia('(display-mode: standalone)');
        const update = () => setInstalled(mode.matches);
        const done = () => setInstalled(true);
        const available = (event: Event) => {
            event.preventDefault();
            setPrompt(event as InstallPrompt);
        };
        update();
        mode.addEventListener('change', update);
        window.addEventListener('beforeinstallprompt', available);
        window.addEventListener('appinstalled', done);
        return () => {
            mode.removeEventListener('change', update);
            window.removeEventListener('beforeinstallprompt', available);
            window.removeEventListener('appinstalled', done);
        };
    }, []);
    if (installed) return null;
    if (!prompt)
        return (
            <details className="text-sm">
                <summary className="w-fit cursor-pointer py-3 font-semibold">Install app</summary>
                In your browser’s Share or menu options, choose Add to Home Screen or Install app if
                available.
            </details>
        );
    return (
        <button
            className="flex min-h-11 items-center gap-2 text-sm font-semibold"
            onClick={() => {
                setPrompt(null);
                void prompt.prompt().catch(() => {});
            }}
        >
            <Download className="size-4" aria-hidden /> Install app
        </button>
    );
}
