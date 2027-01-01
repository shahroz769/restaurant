import type { StaticImageData } from 'next/image';
import Image from '@/components/PreviewImage';
import assets from '@/lib/asset-previews.json';
import Link from '@/components/SectionLink';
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
    const counts = new Map<string, number>();
    const covers = new Map<string, { image: string; thumbhash: string | null }>();
    for (const dish of items) {
        counts.set(dish.category, (counts.get(dish.category) ?? 0) + 1);
        if (dish.image && !covers.has(dish.category)) {
            covers.set(dish.category, { image: dish.image, thumbhash: dish.thumbhash });
        }
    }
    return (
        <nav
            id="category-pictures"
            aria-label="Browse by category"
            className="category-pictures mt-2 md:mt-5 flex w-full gap-3 overflow-x-auto no-scrollbar px-4 md:gap-4 md:px-6 lg:px-8"
        >
            {categories.map(({ id, name }, index) => {
                const count = counts.get(id) ?? 0;
                const photo = photos.get(id);
                const cover = covers.get(id);
                const key = `category/${shortNames.get(id) ?? id}.png` as keyof typeof assets;
                const label = shortNames.get(name) ?? name;
                return (
                    <Link
                        key={id}
                        href={'#' + encodeURIComponent(categoryId(name))}
                        className="group min-w-0 max-w-[184px] flex-[0_0_43%] sm:flex-[0_0_31%] md:flex-[0_0_23%] lg:flex-[0_0_18.5%]"
                    >
                        <div className="@container flex h-full flex-col items-center gap-1.5 rounded-3xl bg-linear-to-t from-card to-secondary px-2 py-4 text-center">
                            <div className="relative aspect-square w-full shrink-0 overflow-hidden">
                                <Image
                                    src={photo ?? cover?.image ?? ''}
                                    thumbhash={photo ? assets[key] : cover?.thumbhash}
                                    cdnWidth={photo ? undefined : 368}
                                    cdnHeight={photo ? undefined : 368}
                                    width={184}
                                    height={184}
                                    loading={index < 2 ? 'eager' : 'lazy'}
                                    fetchPriority={index < 2 ? 'low' : undefined}
                                    decoding="async"
                                    alt=""
                                    className="absolute inset-0 size-full object-contain"
                                    sizes="(min-width: 1024px) 184px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 45vw"
                                />
                            </div>
                            <span
                                aria-hidden
                                className="h-0.5 w-10 rounded-full my-2 bg-[#D12525]"
                            />
                            <span
                                title={name}
                                className={`w-full truncate text-xl leading-[1.2] font-bold tracking-widest text-foreground group-hover:text-primary ${zcoolBold.className}`}
                                style={{ fontSize: `min(1.25rem, ${120 / Math.max(1, label.length)}cqw)` }}
                            >
                                {label}
                            </span>
                            <span className="text-xs font-semibold text-primary tabular-nums group-hover:text-foreground">
                                {count} {count === 1 ? 'PRODUCT' : 'PRODUCTS'}
                            </span>
                        </div>
                    </Link>
                );
            })}
        </nav>
    );
}
