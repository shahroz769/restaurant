import Image from 'next/image';
import logo from '@/assets/images/Logo1.png';
import pangaiaBold from '@/app/fonts/pangaiaBold';

export default function Hero({ brand }: { brand: string }) {
    return (
        <section
            id="home"
            className="relative isolate grid grow max-md:min-h-dvh place-items-center bg-stone-900 px-4 pt-32 pb-20 text-center text-white [@media(max-height:32rem)]:pt-20 [@media(max-height:32rem)]:pb-4"
        >
            <Image
                src="/images/hero3.avif"
                alt=""
                fill
                preload
                sizes="100vw"
                className="-z-20 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-black/55 bg-linear-to-b from-black/40 to-transparent to-[10rem]" />
            <Image
                src={logo}
                alt={brand}
                preload
                sizes="(min-width: 768px) 230px, 180px"
                className="absolute top-8 left-1/2 w-[180px] -translate-x-1/2 md:top-10 md:w-[230px] [@media(max-height:32rem)]:top-3 [@media(max-height:32rem)]:w-40"
            />
            <div>
                <p className="text-xs font-semibold tracking-[0.22em] uppercase sm:text-sm">
                    Home delivery · Cash on delivery
                </p>
                <h1 className={`mt-5 text-5xl sm:text-7xl lg:text-8xl ${pangaiaBold.className}`}>
                    {brand}
                </h1>
            </div>
        </section>
    );
}
