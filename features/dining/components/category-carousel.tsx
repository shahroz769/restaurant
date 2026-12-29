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
            className="mx-auto flex max-w-7xl snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 py-2"
        >
            {categories.map(({ id, name }) => {
                const dishes = items.filter((d) => d.category === id);
                const image = photos.get(id) ?? dishes.find((d) => d.image)?.image ?? placeholder;
                return (
                    <Link
                        key={id}
                        href={'#' + encodeURIComponent(categoryId(name))}
                        className="w-36 shrink-0 snap-start rounded-3xl sm:w-44"
                    >
                        <Card className="h-full items-center justify-between gap-2 rounded-3xl bg-linear-to-b from-secondary to-card px-2 pb-4 text-center ring-0">
                            <Image
                                src={image}
                                alt=""
                                width={160}
                                height={160}
                                className="aspect-square w-full rounded-2xl object-contain"
                            />
                            <span aria-hidden className="h-0.5 w-10 bg-primary" />
                            <CardTitle className="my-auto max-w-full wrap-anywhere">
                                {name}
                            </CardTitle>
                            <CardDescription className="font-semibold text-primary">
                                {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'}
                            </CardDescription>
                        </Card>
                    </Link>
                );
            })}
        </nav>
    );
}
