// Change the cache version when the offline page or icon changes.
const shell = 'palace-shell-v5';
const files = ['/offline.html', '/icons/palace-192.png'];

async function syncBadge() {
    if (!navigator.setAppBadge || !navigator.clearAppBadge) return;
    const alerts = await self.registration.getNotifications();
    if (alerts.length) await navigator.setAppBadge(alerts.length);
    else await navigator.clearAppBadge();
}

self.addEventListener('push', (event) => {
    const { number, status } = event.data.json();
    if (!/^[A-F0-9]{24}$/.test(number)) return;
    event.waitUntil(
        self.registration
            .showNotification('Order update', {
                body: `Order ending in ${number.slice(-4)}: ${status}`,
                icon: '/icons/palace-192.png',
                tag: number,
            })
            .then(syncBadge),
    );
});

self.addEventListener('notificationclose', (event) => event.waitUntil(syncBadge()));
self.addEventListener('notificationclick', (event) => {
    const number = event.notification.tag;
    event.notification.close();
    if (!/^[A-F0-9]{24}$/.test(number)) return;
    const url = new URL(`/track?number=${number}`, self.location.origin).href;
    event.waitUntil(
        Promise.all([
            syncBadge(),
            (async () => {
                const windows = await self.clients.matchAll({ type: 'window' });
                const match = windows.find((client) => client.url === url);
                if (match) {
                    const updated = await match.navigate(url);
                    return updated?.focus();
                }
                return self.clients.openWindow(url);
            })(),
        ]),
    );
});

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(shell).then((cache) => cache.addAll(files.map((file) => new Request(file, { cache: 'reload' })))),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            if (self.registration.navigationPreload) {
                await self.registration.navigationPreload.enable();
            }
            for (const key of await caches.keys()) {
                if (key.startsWith('palace-shell-') && key !== shell) await caches.delete(key);
            }
            await self.clients.claim();
        })(),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin) return;
    if (url.pathname === '/icons/palace-192.png') {
        event.respondWith(
            caches.match(request, { cacheName: shell }).then((icon) => icon || fetch(request)),
        );
        return;
    }
    // Never cache authenticated HTML, RSC requests, API calls or order submissions.
    if (request.mode !== 'navigate') return;
    event.respondWith(navigate(event));
});

async function navigate(event) {
    try {
        return (await event.preloadResponse) || (await fetch(event.request));
    } catch {
        if (new URL(event.request.url).pathname.startsWith('/api/')) return Response.error();
        return (await caches.match('/offline.html', { cacheName: shell })) || Response.error();
    }
}
