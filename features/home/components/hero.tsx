import Image from 'next/image';
import logo from '@/assets/images/Logo1.png';
import pangaiaBold from '@/app/fonts/pangaiaBold';

import { buttonVariants } from '@/components/ui/button';
import Link from 'next/link';
export default function Hero({ brand }: { brand: string }) {
    return (
        <section
            id="home"
            className="relative isolate grid min-h-[max(32rem,74svh)] place-items-center bg-stone-900 px-4 pt-32 pb-20 text-center text-white md:min-h-[max(35rem,78svh)]"
        >
            <Image
                src="/images/hero3.avif"
                alt=""
                fill
                preload
                sizes="100vw"
                className="-z-20 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/75 via-black/55 to-black/30" />
            <Image
                src={logo}
                alt={brand}
                preload
                sizes="(min-width: 768px) 230px, 180px"
                className="absolute top-8 left-1/2 w-[180px] -translate-x-1/2 md:top-10 md:w-[230px]"
            />
            <div>
                <p className="text-xs font-semibold tracking-[0.22em] uppercase sm:text-sm">
                    Home delivery · Cash on delivery
                </p>
                <h1 className={`mt-5 text-5xl sm:text-7xl lg:text-8xl ${pangaiaBold.className}`}>
                    {brand}
                </h1>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link
                        className={buttonVariants({ size: 'lg', className: 'rounded-full h-12' })}
                        href="#menu"
                    >
                        Order now
                    </Link>
                    <Link
                        className={buttonVariants({
                            size: 'lg',
                            variant: 'secondary',
                            className: 'rounded-full h-12',
                        })}
                        href="/track"
                    >
                        Track order
                    </Link>
                </div>
            </div>
        </section>
    );
}
