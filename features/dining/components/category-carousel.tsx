import SectionHeader from '@/components/SectionHeader';
import { Carousel, CarouselViewport } from '@/components/carousel';
import Image from 'next/image';
import Link from 'next/link';
import { dishesFor } from '../catalog';
import { categoryId, type Category } from '../categories';
import APPETIZERS from '@/assets/images/category/APPETIZERS.png';
import BREAD from '@/assets/images/category/BREAD.png';
import SHAWARMA from '@/assets/images/category/SHAWARMA.png';
import CHINESE from '@/assets/images/category/CHINESE.png';
import CURRY from '@/assets/images/category/CURRY.png';
import DAY from '@/assets/images/category/DAY.png';
import GRILL from '@/assets/images/category/GRILL.png';
import PASTAS from '@/assets/images/category/PASTAS.png';
import RICE from '@/assets/images/category/RICE.png';
import SALADS from '@/assets/images/category/SALADS.png';
import SOUP from '@/assets/images/category/SOUP.png';
import SWEETS from '@/assets/images/category/SWEETS.png';
import zcoolBold from '@/app/fonts/zcoolBold';

const dishes = [
    {
        category: 'APPETIZERS',
        image: { src: APPETIZERS, alt: 'APPETIZERS' },
    },
    {
        category: 'BREAD',
        image: { src: BREAD, alt: 'BREAD' },
    },
    {
        category: 'BURGER & SHAWARMA',
        image: { src: SHAWARMA, alt: 'SHAWARMA' },
    },
    {
        category: 'CHINESE',
        image: { src: CHINESE, alt: 'CHINESE' },
    },
    {
        category: 'CURRY ITEMS',
        image: { src: CURRY, alt: 'CURRY' },
    },
    {
        category: 'DISH OF THE DAY',
        image: { src: DAY, alt: 'DAY' },
    },
    {
        category: 'GRILL',
        image: { src: GRILL, alt: 'GRILL' },
    },
    {
        category: 'PASTAS',
        image: { src: PASTAS, alt: 'PASTAS' },
    },
    {
        category: 'RICE',
        image: { src: RICE, alt: 'RICE' },
    },
    {
        category: 'SALADS',
        image: { src: SALADS, alt: 'SALADS' },
    },
    {
        category: 'SOUP',
        image: { src: SOUP, alt: 'SOUP' },
    },
    {
        category: 'SWEETS',
        image: { src: SWEETS, alt: 'SWEETS' },
    },
] as const satisfies readonly {
    category: Category;
    image: { src: import('next/image').StaticImageData; alt: string };
}[];

export default function CategoryCarousel() {
    return (
        <section className="feather-shadow-sm md:feather-shadow-md lg:feather-shadow-lg flex flex-col items-center gap-8 px-4 sm:px-6 md:px-8 lg:px-12 w-full">
            <SectionHeader sub="DINE-IN MENU">Categories</SectionHeader>
            <Carousel options={{ align: 'start', loop: true }}>
                <CarouselViewport>
                    {dishes.map(({ category, image }) => (
                        <div
                            key={category}
                            className="flex-[0_0_45%] sm:flex-[0_0_33.333%] md:flex-[0_0_25%] lg:flex-[0_0_20%] min-w-0 p-2 max-w-[200px]"
                        >
                            <Link
                                href={'/dine-in#' + categoryId(category)}
                                className="group bg-linear-to-t from-white to-[#F4EFE3] rounded-3xl flex flex-col items-center justify-center gap-1.5 h-full py-4 px-2"
                            >
                                <div className="w-full flex-1">
                                    <Image
                                        src={image.src}
                                        alt=""
                                        className="w-full h-auto"
                                        sizes="(min-width: 1024px) 184px, 33vw"
                                    />
                                </div>
                                <div className="bg-[#D12525] h-0.5 rounded-full my-2 duration-300 w-10 group-hover:w-1/2" />
                                <h3
                                    className={`font-bold tracking-widest text-xl duration-300 group-hover:text-[#D12525] ${zcoolBold.className}`}
                                >
                                    {image.alt}
                                </h3>
                                <p className="font-semibold text-xs duration-300 group-hover:text-black text-[#D12525]">
                                    {dishesFor(category).length} PRODUCTS
                                </p>
                            </Link>
                        </div>
                    ))}
                </CarouselViewport>
            </Carousel>
        </section>
    );
}
