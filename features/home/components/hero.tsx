'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowLeft } from 'lucide-react';
import logo from '@/assets/images/krunchy-palace-logo.png';
import ThemeToggle from '@/components/ThemeToggle';
import SectionLink from '@/components/SectionLink';
import barlow from '@/app/fonts/barlowCondensedBold';
import styles from './hero.module.css';

const slides = [
    {
        image: 'burger',
        title: 'Burger',
        color: '#790509',
        alt: 'Crispy chicken burger with fries, ketchup and iced cola',
    },
    {
        image: 'pizza',
        title: 'Pizza',
        color: '#932908',
        alt: 'Basil pizza with chicken wings, garlic dip and orange soda',
    },
    {
        image: 'drink',
        title: 'Shawarma',
        color: '#004329',
        alt: 'Chicken shawarma with fries, garlic dip and mint lemonade',
    },
    {
        image: 'fries',
        title: 'Tenders',
        color: '#975004',
        alt: 'Chicken tenders with fries, two dips and iced cola',
    },
] as const;

export default function Hero({ brand }: { brand: string }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [visible, setVisible] = useState(false);
    const [reduced, setReduced] = useState(false);
    const [warmed, setWarmed] = useState(false);
    const hero = useRef<HTMLElement>(null);
    const start = useRef<{ x: number; y: number } | null>(null);
    const slide = slides[index];
    const advance = (by: number) => {
        setWarmed(true);
        setIndex((i) => (i + by + slides.length) % slides.length);
    };

    useEffect(() => {
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(media.matches);
        update();
        media.addEventListener('change', update);
        const playing = new Set<Element>();
        let lastActive: boolean | null = null;
        function sync() {
            const active = !document.hidden && !!hero.current && playing.has(hero.current);
            if (active !== lastActive) {
                lastActive = active;
                setVisible(active);
                hero.current?.toggleAttribute('data-paused', !active);
            }
            for (const node of playing) {
                if (node !== hero.current) node.toggleAttribute('data-playing', !document.hidden);
            }
        }
        document.addEventListener('visibilitychange', sync);
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (
                        entry.isIntersecting &&
                        (entry.target !== hero.current || entry.intersectionRatio >= 0.2)
                    ) {
                        playing.add(entry.target);
                    } else {
                        playing.delete(entry.target);
                        if (entry.target !== hero.current) entry.target.removeAttribute('data-playing');
                    }
                }
                sync();
            },
            {
                threshold: [0, 0.2],
            },
        );
        if (hero.current) observer.observe(hero.current);
        document.querySelectorAll('[data-marquee]').forEach((node) => observer.observe(node));
        // Defer loading non-active hero slides until idle so slide 0 gets 100% of initial bandwidth,
        // and skip eager background warming on Save-Data or slow cellular connections.
        const conn = (
            navigator as Navigator & {
                connection?: { saveData?: boolean; effectiveType?: string };
            }
        ).connection;
        const constrained =
            conn?.saveData ||
            conn?.effectiveType === 'slow-2g' ||
            conn?.effectiveType === '2g' ||
            conn?.effectiveType === '3g';
        let idleId = 0;
        let timerId: ReturnType<typeof setTimeout> | undefined;
        if (!constrained) {
            if (typeof window.requestIdleCallback === 'function') {
                idleId = window.requestIdleCallback(() => setWarmed(true), { timeout: 3500 });
            } else {
                timerId = globalThis.setTimeout(() => setWarmed(true), 2000);
            }
        }
        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', sync);
            media.removeEventListener('change', update);
            if (idleId) window.cancelIdleCallback(idleId);
            if (timerId !== undefined) globalThis.clearTimeout(timerId);
        };
    }, []);
    useEffect(() => {
        if (!visible || paused || reduced) return;
        const timer = setTimeout(() => {
            setWarmed(true);
            setIndex((i) => (i + 1) % slides.length);
        }, 6000);
        return () => clearTimeout(timer);
    }, [index, visible, paused, reduced]);

    return (
        <>
            <link
                rel="preload"
                as="image"
                type="image/avif"
                imageSrcSet="/images/cover-burger-640.avif 640w, /images/cover-burger-1024.avif 1024w, /images/cover-burger-1672.avif 1672w"
                imageSizes="100vw"
                fetchPriority="high"
            />
            <section
                id="home"
                ref={hero}
                className={styles.hero}
                aria-label={brand}
                aria-roledescription="carousel"
            onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    advance(e.key === 'ArrowRight' ? 1 : -1);
                }
            }}
            onTouchStart={(e) => {
                const t = e.touches[0];
                start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
            }}
            onTouchEnd={(e) => {
                if (!start.current) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - start.current.x;
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - start.current.y) * 1.5)
                    advance(dx < 0 ? 1 : -1);
                start.current = null;
            }}
        >
            {slides.map((s, i) => {
                const shouldRenderImg = i === 0 || i === index || warmed;
                return (
                    <div
                        key={s.image}
                        className={styles.frame}
                        data-active={i === index}
                        aria-hidden={i !== index}
                        style={
                            {
                                backgroundColor: s.color,
                                '--slide-color': s.color,
                            } as React.CSSProperties
                        }
                    >
                        <div className={styles.photo}>
                            {shouldRenderImg && (
                                <picture className="contents">
                                    <source
                                        type="image/avif"
                                        srcSet={`/images/cover-${s.image}-640.avif 640w, /images/cover-${s.image}-1024.avif 1024w, /images/cover-${s.image}-1672.avif 1672w`}
                                        sizes="100vw"
                                    />
                                    <source
                                        type="image/webp"
                                        srcSet={`/images/cover-${s.image}-640.webp 640w, /images/cover-${s.image}-1024.webp 1024w, /images/cover-${s.image}.webp 1672w`}
                                        sizes="100vw"
                                    />
                                    <img
                                        src={`/images/cover-${s.image}.webp`}
                                        alt={s.alt}
                                        width={1672}
                                        height={941}
                                        draggable={false}
                                        loading="eager"
                                        decoding="async"
                                        fetchPriority={i === 0 ? 'high' : 'low'}
                                    />
                                </picture>
                            )}
                        </div>
                    </div>
                );
            })}
            <div className={styles.logo}>
                <Image
                    src={logo}
                    alt={brand}
                    loading="eager"
                    sizes="(max-width:767px) 160px, 210px"
                />
                <div className="absolute right-4 text-white md:hidden">
                    <ThemeToggle standalone />
                </div>
            </div>
            <div className={styles.copy}>
                <p className={styles.kicker}>
                    Home delivery <span /> Cash on delivery
                </p>
                <h1 className={barlow.className} aria-live={paused || reduced ? 'polite' : 'off'}>
                    <span key={slide.image} className={styles.headline}>
                        <span className={styles.title} data-long={slide.title.length > 7}>
                            {slide.title}
                        </span>{' '}
                        <span className={styles.accent}>Combo</span>
                    </span>
                </h1>
                <SectionLink href="#menu" className={styles.cta}>
                    View menu <ArrowDown size={16} strokeWidth={2.5} absoluteStrokeWidth aria-hidden="true" />
                </SectionLink>
            </div>
            <div className={styles.controls}>
                <div className="flex items-center gap-1">
                    <span className="mr-2 text-sm font-semibold tabular-nums">0{index + 1}</span>
                    {slides.map((s, i) => (
                        <button
                            key={s.image}
                            type="button"
                            className={styles.marker}
                            aria-label={'Show ' + s.title + ' combo'}
                            aria-current={i === index}
                            onClick={() => {
                                setWarmed(true);
                                setIndex(i);
                            }}
                        />
                    ))}
                    <span className="ml-2 text-sm font-medium text-white/80 tabular-nums">
                        0{slides.length}
                    </span>
                    {!reduced && (
                        <button
                            type="button"
                            className="sr-only focus-visible:not-sr-only focus-visible:rounded-full focus-visible:bg-black/60 focus-visible:px-3 focus-visible:py-2"
                            aria-label={paused ? 'Play slides' : 'Pause slides'}
                            onClick={() => setPaused((p) => !p)}
                        >
                            {paused ? 'Play slides' : 'Pause slides'}
                        </button>
                    )}
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        className={styles.arrow}
                        aria-label="Previous slide"
                        onClick={() => advance(-1)}
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <button
                        type="button"
                        className={styles.arrow}
                        aria-label="Next slide"
                        onClick={() => advance(1)}
                    >
                        <ArrowRight size={22} />
                    </button>
                </div>
            </div>
            </section>
        </>
    );
}
