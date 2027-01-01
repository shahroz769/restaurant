'use client';

import Image, { type ImageProps } from 'next/image';
import { useCallback, useRef, useState } from 'react';
import fallback from '@/assets/images/dummy.png';
import assets from '@/lib/asset-previews.json';
import { fastThumbHashToDataUri } from '@/lib/fast-thumbhash';
import { scheduleSavePhoto } from '@/lib/offline-photos';

const previews = new Map<string, string>();
const hosts = new WeakMap<HTMLImageElement, HTMLElement>();
const pending = new WeakMap<Element, { img: HTMLImageElement; run: () => boolean }>();
let observer: IntersectionObserver | undefined;

const CLOUDINARY_PREFIX = 'https://res.cloudinary.com/';
const UPLOAD_SEGMENT = '/image/upload/';

function decodePreview(hash: string, maxSize = 24) {
    const key = `${maxSize}:${hash}`;
    const cached = previews.get(key);
    if (cached) return cached;
    try {
        const uri = fastThumbHashToDataUri(hash, maxSize);
        if (previews.size >= 256) previews.clear();
        previews.set(key, uri);
        return uri;
    } catch {
        return undefined;
    }
}

function applyThumbHash(image: HTMLImageElement, hash: string, onSelf: boolean, maxSize: number) {
    if (image.complete || hosts.has(image)) return false;
    const host = onSelf ? image : image.parentElement;
    if (!host) return false;
    const uri = decodePreview(hash, maxSize);
    if (!uri) return false;
    hosts.set(image, host);
    host.style.backgroundImage = `url("${uri}")`;
    host.style.backgroundSize = 'cover';
    host.style.backgroundPosition = 'center';
    // Chrome can paint the photo before Next's decode-aware onLoad fires.
    if (host !== image) image.style.opacity = '0';
    return true;
}

function clearThumbHash(image: HTMLImageElement, animate: boolean) {
    const host = hosts.get(image);
    if (!host) return;
    hosts.delete(image);
    if (host !== image) image.style.opacity = '';
    const cleanup = () => {
        host.style.backgroundImage = '';
        host.style.backgroundSize = '';
        host.style.backgroundPosition = '';
    };
    if (
        animate &&
        typeof window !== 'undefined' &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        const fade = image.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 180,
            easing: 'ease-out',
        });
        fade.onfinish = fade.oncancel = cleanup;
    } else {
        cleanup();
    }
}

const decodeQueue: Array<{ img: HTMLImageElement; run: () => boolean }> = [];
let decodeRaf = 0;

function flushDecodeQueue() {
    decodeRaf = 0;
    let budget = 4;
    while (budget > 0 && decodeQueue.length > 0) {
        const entry = decodeQueue.shift()!;
        if (entry.img.complete || !entry.img.isConnected) continue;
        if (entry.run()) budget -= 1;
    }
    if (decodeQueue.length > 0) {
        decodeRaf = requestAnimationFrame(flushDecodeQueue);
    }
}

function enqueueThumbHash(img: HTMLImageElement, run: () => boolean) {
    decodeQueue.push({ img, run });
    if (!decodeRaf) decodeRaf = requestAnimationFrame(flushDecodeQueue);
}

function watchThumbHash(
    image: HTMLImageElement,
    hash: string,
    lazy: boolean,
    onSelf: boolean,
    maxSize: number,
) {
    if (image.complete) return;
    if (!lazy) {
        applyThumbHash(image, hash, onSelf, maxSize);
        return;
    }
    observer ??= new IntersectionObserver(
        (entries) => {
            for (const { target, isIntersecting } of entries) {
                if (!isIntersecting) continue;
                observer?.unobserve(target);
                const entry = pending.get(target);
                pending.delete(target);
                if (entry) enqueueThumbHash(entry.img, entry.run);
            }
        },
        { rootMargin: '400px' },
    );
    pending.set(image, { img: image, run: () => applyThumbHash(image, hash, onSelf, maxSize) });
    observer.observe(image);
    return () => {
        observer?.unobserve(image);
        pending.delete(image);
    };
}

export function cloudinaryTransform(url: string, width: number, height?: number) {
    if (!url.startsWith(CLOUDINARY_PREFIX)) return url;
    const idx = url.indexOf(UPLOAD_SEGMENT);
    if (idx === -1) return url;
    const after = url.slice(idx + UPLOAD_SEGMENT.length);
    if (/^[a-z]_[^/]+/.test(after) && !/^v\d+\//.test(after)) return url;
    const transform = height
        ? `f_auto,q_auto:good,w_${width},h_${height},c_fill,g_auto`
        : `f_auto,q_auto:good,w_${width},c_limit`;
    return `${url.slice(0, idx + UPLOAD_SEGMENT.length)}${transform}/${after}`;
}

const cloudinaryLoaders = new Map<string, ImageProps['loader']>();

function getCloudinaryLoader(aspectRatio?: number): NonNullable<ImageProps['loader']> {
    const key = aspectRatio ? aspectRatio.toFixed(4) : 'limit';
    let loader = cloudinaryLoaders.get(key);
    if (!loader) {
        loader = ({ src, width }) => {
            const height = aspectRatio ? Math.round(width * aspectRatio) : undefined;
            return cloudinaryTransform(src, width, height);
        };
        cloudinaryLoaders.set(key, loader);
    }
    return loader;
}

type Props = Omit<ImageProps, 'placeholder' | 'blurDataURL'> & {
    offlinePhoto?: boolean;
    noReveal?: boolean;
    thumbhash?: string | null;
    asset?: keyof typeof assets;
    cdnWidth?: number;
    cdnHeight?: number;
    previewSize?: number;
};

export function ThumbHashImage({ hash }: { hash: string }) {
    const src = decodePreview(hash, 32);
    return src ? (
        <img
            src={src}
            alt=""
            aria-hidden
            width={32}
            height={32}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
    ) : null;
}

export default function PreviewImage({
    src,
    asset,
    thumbhash,
    alt,
    offlinePhoto,
    noReveal = false,
    cdnWidth,
    cdnHeight,
    previewSize = 24,
    decoding = 'async',
    onLoad,
    ...props
}: Props) {
    const [failed, setFailed] = useState<ImageProps['src'] | null>(null);
    const missing = !src || src === failed;
    const isCloudinary = !missing && typeof src === 'string' && src.startsWith(CLOUDINARY_PREFIX);
    const canUseCloudinaryLoader =
        isCloudinary &&
        typeof src === 'string' &&
        src.includes(UPLOAD_SEGMENT) &&
        !/^[a-z]_[^/]+/.test(src.slice(src.indexOf(UPLOAD_SEGMENT) + UPLOAD_SEGMENT.length)) &&
        !props.loader;
    const useLoader = canUseCloudinaryLoader && !!cdnWidth && !props.unoptimized;
    const aspectRatio = cdnWidth && cdnHeight ? cdnHeight / cdnWidth : undefined;
    const source = missing ? fallback : isCloudinary && cdnWidth && !useLoader ? cloudinaryTransform(src, cdnWidth, cdnHeight) : src;
    const hash = missing ? assets['dummy.png'] : asset ? assets[asset] : thumbhash;
    const isLazy = props.loading === 'lazy';
    const hashRef = useRef(hash);
    hashRef.current = hash;

    const ref = useCallback(
        (image: HTMLImageElement | null) => {
            if (!image || !hashRef.current) return;
            const stop = watchThumbHash(image, hashRef.current, isLazy, noReveal, previewSize);
            return () => {
                stop?.();
                clearThumbHash(image, false);
            };
        },
        [isLazy, noReveal, previewSize],
    );

    return (
        <Image
            {...props}
            ref={hash ? ref : undefined}
            loader={useLoader ? getCloudinaryLoader(aspectRatio) : props.loader}
            decoding={decoding}
            src={source}
            alt={alt}
            unoptimized={props.unoptimized ?? (isCloudinary && !!cdnWidth && !useLoader)}
            onLoad={(event) => {
                const image = event.currentTarget;
                clearThumbHash(image, !noReveal);
                if (offlinePhoto && !missing && typeof src === 'string') {
                    scheduleSavePhoto(image, src);
                }
                onLoad?.(event);
            }}
            onError={(event) => {
                clearThumbHash(event.currentTarget, false);
                if (!missing) setFailed(src);
            }}
        />
    );
}
