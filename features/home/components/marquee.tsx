import Image from 'next/image';
import burger from '@/assets/images/burger.png';
import pizza from '@/assets/images/pizza.png';
import barlow from '@/app/fonts/barlowCondensedBold';

export default function Marquee({ brand }: { brand: string }) {
    const words = [brand, 'Burgers', 'Pizza', 'Fries', 'Shawarma', 'Cold drinks'];
    return (
        <div className="shrink-0 overflow-hidden py-2">
            <p className="sr-only">{words.join(' ')}</p>
            <div
                aria-hidden="true"
                data-marquee=""
                className={`food-marquee flex w-max text-6xl leading-none uppercase md:text-[100px] ${barlow.className}`}
            >
                {Array.from({ length: 2 }, (_, copy) => (
                    <div key={copy} className="flex items-center">
                        {words.map((word, index) => (
                            <div key={word} className="flex items-center">
                                <span
                                    className="text-transparent"
                                    style={{
                                        WebkitTextStroke: `1px ${index % 2 ? 'var(--color-primary)' : 'var(--foreground)'}`,
                                    }}
                                >
                                    {word}
                                </span>

                                <Image
                                    src={index % 2 ? pizza : burger}
                                    alt=""
                                    width={60}
                                    height={70}
                                    loading="lazy"
                                    decoding="async"
                                    className="mx-2 w-9 md:mx-4 md:w-[60px]"
                                />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
