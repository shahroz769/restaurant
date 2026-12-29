'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import PhotoSwipeLightbox from 'photoswipe/lightbox';

const loadViewer = () => import('photoswipe');
export default function Gallery({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const gallery = ref.current;
        if (!gallery) return;
        const lightbox = new PhotoSwipeLightbox({
            gallery,
            children: 'a[data-pswp-width]',
            pswpModule: loadViewer,
        });
        lightbox.init();
        return () => lightbox.destroy();
    }, []);
    return (
        <div ref={ref} className="w-full" onPointerEnter={loadViewer} onFocus={loadViewer}>
            {children}
        </div>
    );
}
