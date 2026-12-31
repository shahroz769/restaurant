const cacheName = 'palace-photos-v1';
let photoCachePromise: Promise<Cache> | undefined;
function getPhotoCache() {
    return (photoCachePromise ??= caches.open(cacheName));
}

export function photoKey(src: string) {
    return `/offline-photos/${encodeURIComponent(src)}`;
}

export async function prunePhotos(items: { image: string }[]) {
    const photos = await getPhotoCache();
    const current = new Set(items.map(({ image }) => photoKey(image)));
    for (const request of await photos.keys()) {
        if (!current.has(new URL(request.url).pathname)) await photos.delete(request);
    }
}

const queuedPhotos = new Set<string>();

// Reuse the browser's decoded menu image during idle time without blocking scroll or taps.
export function scheduleSavePhoto(image: HTMLImageElement, src: string) {
    if (process.env.NODE_ENV !== 'production' || !('caches' in window)) return;
    if (queuedPhotos.has(src)) return;
    queuedPhotos.add(src);
    const run = () => {
        void savePhoto(image, src).catch(() => {
            queuedPhotos.delete(src);
        });
    };
    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(run, { timeout: 2500 });
    } else {
        setTimeout(run, 300);
    }
}

export async function savePhoto(image: HTMLImageElement, src: string) {
    if (process.env.NODE_ENV !== 'production' || !('caches' in window)) return;
    const key = photoKey(src);
    const photos = await getPhotoCache();
    if (await photos.match(key)) return;
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    if (!side || !image.isConnected) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 112;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(
        image,
        (image.naturalWidth - side) / 2,
        (image.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        112,
        112,
    );
    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.72),
    );
    if (blob) await photos.put(key, new Response(blob));
}
