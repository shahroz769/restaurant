'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import logo from '@/assets/images/krunchy-palace-logo.png';
import ThemeToggle from '@/components/ThemeToggle';
import barlow from '@/app/fonts/barlowCondensedBold';
import styles from './hero.module.css';

const slides = [
    {
        image: 'burger',
        src: '/images/krunchy/hero-pc.webp',
        width: 1600,
        height: 900,
        title: 'Burger',
        color: '#790509',
        alt: 'Crispy zinger burger with fries and broast chicken',
    },
    {
        image: 'broast',
        src: '/images/cover-fries.webp',
        width: 1672,
        height: 941,
        title: 'Broast',
        color: '#975004',
        alt: 'Crispy broast chicken with fries, two dips and iced cola',
    },
    {
        image: 'fries',
        src: '/images/krunchy/masala-fries.webp',
        width: 800,
        height: 600,
        title: 'Fries',
        color: '#932908',
        alt: 'Masala fries',
    },
    {
        image: 'family',
        src: '/images/krunchy/hero-family-wide.webp',
        width: 1344,
        height: 756,
        title: 'Family',
        color: '#004329',
        alt: 'Krunchy Palace family deal with burgers, broast and fries',
    },
];

export default function Hero({ brand }: { brand: string }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [visible, setVisible] = useState(false);
    const [reduced, setReduced] = useState(false);
    const hero = useRef<HTMLElement>(null);
    const start = useRef<{ x: number; y: number } | null>(null);
    const slide = slides[index];
    const advance = (by: number) => setIndex((i) => (i + by + slides.length) % slides.length);

    useEffect(() => {
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(media.matches);
        update();
        media.addEventListener('change', update);
        const observer = new IntersectionObserver(
            ([entry]) => setVisible(entry.intersectionRatio >= 0.2),
            {
                threshold: 0.2,
            },
        );
        if (hero.current) observer.observe(hero.current);
        return () => {
            observer.disconnect();
            media.removeEventListener('change', update);
        };
    }, []);
    useEffect(() => {
        if (!visible || paused || reduced) return;
        const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 6000);
        return () => clearTimeout(timer);
    }, [index, visible, paused, reduced]);

    return (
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
            {slides.map((s, i) => (
                <div
                    key={s.image}
                    className={styles.frame}
                    data-active={i === index}
                    aria-hidden={i !== index}
                    style={{ backgroundColor: s.color }}
                >
                    <div className={styles.photo}>
                        <Image
                            src={s.src}
                            alt={s.alt}
                            width={s.width}
                            height={s.height}
                            unoptimized
                            draggable={false}
                            {...(i === 0
                                ? { preload: true }
                                : { loading: 'eager' as const, fetchPriority: 'low' as const })}
                        />
                    </div>
                </div>
            ))}
            <div className={styles.logo}>
                <Image src={logo} alt={brand} preload sizes="(max-width:767px) 160px, 210px" />
                <div className="absolute right-4 text-white md:hidden">
                    <ThemeToggle standalone />
                </div>
            </div>
            <div className={styles.copy}>
                <p className={styles.kicker}>
                    Home delivery <span /> Cash on delivery
                </p>
                <h1 className={barlow.className} aria-live={paused || reduced ? 'polite' : 'off'}>
                    <span
                        key={slide.image}
                        className={styles.title}
                        data-long={slide.title.length > 7}
                    >
                        {slide.title}
                    </span>{' '}
                    <span className={styles.accent}>Combo</span>
                </h1>
                <a
                    href="#menu"
                    className={styles.cta}
                    onClick={(event) => {
                        if (
                            reduced ||
                            event.ctrlKey ||
                            event.metaKey ||
                            event.shiftKey ||
                            event.altKey
                        )
                            return;
                        event.preventDefault();
                        if (location.hash !== '#menu') history.pushState(null, '', '#menu');
                        document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                >
                    View menu <ArrowRight size={20} />
                </a>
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
                            onClick={() => setIndex(i)}
                        />
                    ))}
                    <span className="ml-2 text-sm font-medium text-white/80">0{slides.length}</span>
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
    );
}
