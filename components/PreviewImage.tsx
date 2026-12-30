'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useState } from 'react';
import { createPngDataUri } from 'unlazy/thumbhash';
import fallback from '@/assets/images/dummy.png';
import assets from '@/lib/asset-previews.json';

const previews = new Map<string, string>();
const pending = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | undefined;

// Keep the full catalog's decoded PNGs out of the initial HTML. The browser
// still owns lazy image fetching, including when JavaScript is unavailable.
function watchPreview(image: HTMLImageElement, show: () => void) {
    if (image.complete) return;
    observer ??= new IntersectionObserver(
        (entries) => {
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue;
                observer?.unobserve(target);
                pending.get(target)?.();
                pending.delete(target);
            }
        },
        { rootMargin: '1200px' },
    );
    pending.set(image, () => {
        if (!image.complete) show();
    });
    observer.observe(image);
    return () => {
        observer?.unobserve(image);
        pending.delete(image);
    };
}

function decodePreview(hash: string) {
    const cached = previews.get(hash);
    if (cached) return cached;
    try {
        const uri = createPngDataUri(hash);
        if (previews.size >= 256) previews.clear();
        previews.set(hash, uri);
        return uri;
    } catch {
        return undefined;
    }
}

type Props = Omit<ImageProps, 'placeholder' | 'blurDataURL'> & {
    thumbhash?: string | null;
    asset?: keyof typeof assets;
};

export default function PreviewImage({ src, asset, thumbhash, alt, ...props }: Props) {
    const [failed, setFailed] = useState<ImageProps['src'] | null>(null);
    const [nearby, setNearby] = useState(false);
    const observe = useCallback((image: HTMLImageElement | null) => {
        if (image) return watchPreview(image, () => setNearby(true));
    }, []);
    const missing = !src || src === failed;
    const source = missing ? fallback : src;
    const hash = missing ? assets['dummy.png'] : asset ? assets[asset] : thumbhash;
    const deferred = props.loading === 'lazy' && !nearby;
    const blurDataURL = hash && !deferred ? decodePreview(hash) : undefined;
    return (
        <Image
            {...props}
            ref={deferred ? observe : undefined}
            key={missing ? 'fallback' : typeof source === 'string' ? source : hash}
            src={source}
            alt={alt}
            placeholder={blurDataURL ? 'blur' : 'empty'}
            blurDataURL={blurDataURL}
            onLoad={(event) => {
                const image = event.currentTarget;
                if (blurDataURL && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    image.animate([{ filter: 'blur(5px)' }, { filter: 'blur(0px)' }], {
                        duration: 220,
                        easing: 'ease-out',
                    });
                }
                props.onLoad?.(event);
            }}
            onError={() => setFailed(src)}
        />
    );
}
