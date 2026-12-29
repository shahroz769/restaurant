import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import type { Store } from '@/features/order/options';
import { categoryId } from '../categories';
import appetizers from '@/assets/images/category/APPETIZERS.png';
import bread from '@/assets/images/category/BREAD.png';
import shawarma from '@/assets/images/category/SHAWARMA.png';
import chinese from '@/assets/images/category/CHINESE.png';
import curry from '@/assets/images/category/CURRY.png';
import day from '@/assets/images/category/DAY.png';
import grill from '@/assets/images/category/GRILL.png';
import pastas from '@/assets/images/category/PASTAS.png';
import rice from '@/assets/images/category/RICE.png';
import salads from '@/assets/images/category/SALADS.png';
import soup from '@/assets/images/category/SOUP.png';
import sweets from '@/assets/images/category/SWEETS.png';
import refreshments from '@/assets/images/category/REFRESHMENTS.png';
import placeholder from '@/assets/images/dummy.png';
import zcoolBold from '@/app/fonts/zcoolBold';

const shortNames = new Map([
    ['BURGER & SHAWARMA', 'SHAWARMA'],
    ['CURRY ITEMS', 'CURRY'],
    ['DISH OF THE DAY', 'DAY'],
]);

const photos = new Map<string, StaticImageData>([
    ['SALADS', salads],
    ['APPETIZERS', appetizers],
    ['SOUP', soup],
    ['GRILL', grill],
    ['CHINESE', chinese],
    ['PASTAS', pastas],
    ['CURRY ITEMS', curry],
    ['DISH OF THE DAY', day],
    ['RICE', rice],
    ['BREAD', bread],
    ['BURGER & SHAWARMA', shawarma],
    ['REFRESHMENTS', refreshments],
    ['SWEETS', sweets],
]);

export default function CategoryCarousel({
    categories,
    items,
}: Pick<Store, 'categories' | 'items'>) {
    return (
        <nav
            id="category-pictures"
            aria-label="Browse by category"
            className="category-pictures mt-8 flex w-full snap-x snap-mandatory overflow-x-auto no-scrollbar px-4 sm:px-6 md:px-8 lg:px-12 scroll-px-4 sm:scroll-px-6 md:scroll-px-8 lg:scroll-px-12"
        >
            {categories.map(({ id, name }) => {
                const dishes = items.filter((d) => d.category === id);
                const image = photos.get(id) ?? dishes.find((d) => d.image)?.image ?? placeholder;
                return (
                    <Link
                        key={id}
                        href={'#' + encodeURIComponent(categoryId(name))}
                        className="group flex-[0_0_45%] sm:flex-[0_0_33.333%] md:flex-[0_0_25%] lg:flex-[0_0_20%] min-w-0 p-2 max-w-[200px] snap-start"
                    >
                        <Card className="h-full items-center justify-center gap-1.5 rounded-3xl bg-linear-to-t from-white to-[#f4efe3] px-2 py-4 text-center ring-0">
                            <div className="w-full flex-1">
                                <Image
                                    src={image}
                                    alt=""
                                    width={160}
                                    height={160}
                                    className="w-full h-auto"
                                    sizes="(min-width: 1024px) 184px, 33vw"
                                />
                            </div>
                            <span
                                aria-hidden
                                className="h-0.5 w-10 rounded-full my-2 bg-[#D12525]"
                            />
                            <CardTitle
                                className={`max-w-full wrap-anywhere text-xl font-bold tracking-widest text-black group-hover:text-[#D12525] ${zcoolBold.className}`}
                            >
                                {shortNames.get(name) ?? name}
                            </CardTitle>
                            <CardDescription className="text-xs font-semibold text-[#D12525] group-hover:text-black">
                                {dishes.length} {dishes.length === 1 ? 'PRODUCT' : 'PRODUCTS'}
                            </CardDescription>
                        </Card>
                    </Link>
                );
            })}
        </nav>
    );
}
