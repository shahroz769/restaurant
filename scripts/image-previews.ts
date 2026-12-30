import { readdir, readFile, writeFile } from 'node:fs/promises';
import { menuItems } from '../features/dining/menu';
import { generateThumbHash } from '../lib/generate-thumbhash';

const assets = [
    ...(await readdir('assets/images/category'))
        .filter((name) => name.endsWith('.png'))
        .map((name) => `category/${name}`),
    'dummy.png',
    'burger.png',
    'pizza.png',
    'testimonials/testimonial1.jpg',
    'testimonials/testimonial2.jpg',
    ...(await readdir('public/images'))
        .filter((name) => /^cover-.*\.webp$|^bg\.avif$/.test(name))
        .map((name) => `/images/${name}`),
];

async function generate(name: string, sources: string[]) {
    const previews: Record<string, string> = {};
    const queue = new Set(sources);
    const iterator = queue.values();
    async function worker() {
        for (const src of iterator) {
            try {
                const input = src.startsWith('https:')
                    ? await download(src)
                    : await readFile(src.startsWith('/') ? `public${src}` : `assets/images/${src}`);
                previews[src] = await generateThumbHash(input);
            } catch (error) {
                console.error(src, error);
                process.exitCode = 1;
            }
        }
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    const sorted = Object.fromEntries(
        Object.entries(previews).sort(([a], [b]) => a.localeCompare(b)),
    );
    console.log(name, Object.keys(sorted).length, 'of', queue.size);
    if (!process.exitCode)
        await writeFile(`lib/${name}-previews.json`, JSON.stringify(sorted, null, 2) + '\n');
}

async function download(url: string) {
    if (new URL(url).origin !== 'https://res.cloudinary.com') throw Error('Unexpected image host');
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
            if (!res.ok) throw Error(`Image request failed: ${res.status}`);
            return Buffer.from(await res.arrayBuffer());
        } catch (error) {
            if (attempt >= 3) throw error;
        }
    }
}

async function backfill() {
    if (!process.env.DATABASE_URL) throw Error('DATABASE_URL required');
    const { db } = await import('../db');
    const { dishes } = await import('../db/schema');
    const { and, eq, isNull, ne } = await import('drizzle-orm');
    const { menuPreviews } = await import('../db/defaults');
    const missing = await db
        .selectDistinct({ image: dishes.image })
        .from(dishes)
        .where(and(isNull(dishes.thumbhash), ne(dishes.image, '')));
    for (const { image } of missing) {
        try {
            const thumbhash =
                menuPreviews[image] ?? (await generateThumbHash(await download(image)));
            await db
                .update(dishes)
                .set({ thumbhash })
                .where(and(eq(dishes.image, image), isNull(dishes.thumbhash)));
        } catch (error) {
            console.error('Could not backfill', image, error);
            process.exitCode = 1;
        }
    }
    console.log('Processed missing previews:', missing.length);
}

if (process.argv.includes('--backfill')) await backfill();
else {
    await generate('asset', assets);
    await generate('menu', menuItems.map((d) => d.image).filter(Boolean));
}
