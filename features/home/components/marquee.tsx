import React from 'react';
import Image from 'next/image';
import burgerImage from '@/assets/images/burger.png';
import pizzaImage from '@/assets/images/pizza.png';
import barlowCondensedBold from '@/app/fonts/barlowCondensedBold';

const words = [
    {
        text: 'EXPERIENCE',
        style: `text-[100px] text-stroke-black font-bold text-transparent leading-[100px] ${barlowCondensedBold.className}`,
    },
    {
        text: 'DELICIOUS',
        style: `text-[100px] text-stroke-red text-transparent font-bold leading-[100px] ${barlowCondensedBold.className}`,
    },
    {
        text: 'ARABIC',
        style: `text-[100px] text-stroke-black text-transparent font-bold leading-[100px] ${barlowCondensedBold.className}`,
    },
    {
        text: 'CUISINE',
        style: `text-[100px] text-stroke-red text-transparent font-bold leading-[100px] ${barlowCondensedBold.className}`,
    },
];

const images = [burgerImage, pizzaImage, burgerImage, pizzaImage];

const Divider = ({ imageSrc }: { imageSrc: (typeof images)[number] }) => (
    <Image src={imageSrc} alt="" width={60} height={70} className="mx-4" />
);

export default function Marquee() {
    return (
        <div className="relative w-full overflow-hidden mb-6">
            <div className="inline-block whitespace-nowrap motion-safe:animate-infinite-scroll">
                {Array.from({ length: 4 }, (_, i) => (
                    <React.Fragment key={i}>
                        <div aria-hidden={i !== 0} className="inline-flex items-center">
                            {words.map((word, index) => (
                                <React.Fragment key={index}>
                                    <span className={word.style}>{word.text}</span>
                                    {index < words.length - 1 && (
                                        <Divider imageSrc={images[index % images.length]} />
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                        <div className="inline-block w-32" />
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
}
