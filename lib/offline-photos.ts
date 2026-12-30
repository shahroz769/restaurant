const cacheName = 'palace-photos-v1';

export function photoKey(src: string) {
    return `/offline-photos/${encodeURIComponent(src)}`;
}

export async function prunePhotos(items: { image: string }[]) {
    const photos = await caches.open(cacheName);
    const current = new Set(items.map(({ image }) => photoKey(image)));
    for (const request of await photos.keys()) {
        if (!current.has(new URL(request.url).pathname)) await photos.delete(request);
    }
}

// Reuse the browser's decoded menu image without another network request.
export async function savePhoto(image: HTMLImageElement, src: string) {
    if (process.env.NODE_ENV !== 'production' || !('caches' in window)) return;
    const key = photoKey(src);
    const photos = await caches.open(cacheName);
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
        canvas.toBlob(resolve, 'image/webp', 0.75),
    );
    if (blob) await photos.put(key, new Response(blob));
}
