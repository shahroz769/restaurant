import Image from 'next/image';
import pangaiaBold from '@/app/fonts/pangaiaBold';

export default function Hero() {
    return (
        <section
            id="home"
            className="relative isolate grid min-h-[65svh] place-items-center bg-stone-900 px-6 pt-28 pb-20 text-center text-white"
        >
            <Image
                src="/images/hero3.avif"
                alt=""
                fill
                preload
                sizes="100vw"
                className="-z-20 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-black/55" />
            <div>
                <p className="text-xs font-semibold tracking-[0.22em] uppercase sm:text-sm">
                    Arabic cuisine in Bahrain
                </p>
                <h1 className={`mt-5 text-5xl sm:text-7xl lg:text-8xl ${pangaiaBold.className}`}>
                    Bait Al Ayawed
                </h1>
                <a
                    href="#menu"
                    className="mt-8 inline-block rounded-full bg-[#f4efe3] px-8 py-3 font-semibold text-stone-900 transition-colors hover:bg-white"
                >
                    View menu
                </a>
            </div>
        </section>
    );
}
