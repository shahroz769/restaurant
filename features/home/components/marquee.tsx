import Image from 'next/image';
import burger from '@/assets/images/burger.png';
import pizza from '@/assets/images/pizza.png';
import barlow from '@/app/fonts/barlowCondensedBold';

const words = ['Experience', 'Delicious', 'Arabic', 'Cuisine'];

export default function Marquee() {
    return (
        <div className="shrink-0 overflow-hidden py-2">
            <p className="sr-only">{words.join(' ')}</p>
            <div
                aria-hidden="true"
                className={`food-marquee flex w-max text-6xl leading-none uppercase md:text-[100px] ${barlow.className}`}
            >
                {Array.from({ length: 4 }, (_, copy) => (
                    <div key={copy} className="flex items-center pr-32">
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
                                {index < words.length - 1 && (
                                    <Image
                                        src={index % 2 ? pizza : burger}
                                        alt=""
                                        width={60}
                                        height={70}
                                        className="mx-2 w-9 md:mx-4 md:w-[60px]"
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
