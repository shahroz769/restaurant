import Image from 'next/image';
import Link from 'next/link';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import type { Store } from '@/features/order/options';
import { categoryId } from '../categories';
import placeholder from '@/assets/images/dummy.png';
import zcoolBold from '@/app/fonts/zcoolBold';

const shortNames = new Map([['DRINKS & EXTRAS', 'EXTRAS']]);

const photos = new Map<string, string>([
    ['DEALS', '/images/krunchy/cat-deals.webp'],
    ['BURGERS', '/images/krunchy/cat-burgers.webp'],
    ['BROAST', '/images/krunchy/cat-broast.webp'],
    ['SANDWICHES', '/images/krunchy/cat-sandwiches.webp'],
    ['FRIES', '/images/krunchy/cat-fries.webp'],
    ['WRAPS', '/images/krunchy/cat-wraps.webp'],
    ['STARTERS', '/images/krunchy/cat-starters.webp'],
    ['DRINKS & EXTRAS', '/images/krunchy/cat-addons.webp'],
]);

export default function CategoryCarousel({
    categories,
    items,
}: Pick<Store, 'categories' | 'items'>) {
    return (
        <nav
            id="category-pictures"
            aria-label="Browse by category"
            className="category-pictures mt-2 md:mt-5 flex w-full overflow-x-auto no-scrollbar px-4 sm:px-6 md:px-8 lg:px-12"
        >
            {categories.map(({ id, name }) => {
                const dishes = items.filter((d) => d.category === id);
                const image = photos.get(id) ?? dishes.find((d) => d.image)?.image ?? placeholder;
                const label = shortNames.get(name) ?? name;
                return (
                    <Link
                        key={id}
                        href={'#' + encodeURIComponent(categoryId(name))}
                        className="group flex-[0_0_45%] sm:flex-[0_0_33.333%] md:flex-[0_0_25%] lg:flex-[0_0_20%] min-w-0 p-2 max-w-[200px]"
                    >
                        <Card className="@container h-full items-center gap-1.5 rounded-3xl bg-linear-to-t from-card to-secondary px-2 py-4 text-center ring-0">
                            <div className="relative aspect-square w-full shrink-0">
                                <Image
                                    src={image}
                                    alt=""
                                    fill
                                    className="rounded-2xl object-cover"
                                    sizes="(min-width: 1024px) 184px, 33vw"
                                />
                            </div>
                            <span
                                aria-hidden
                                className="h-0.5 w-10 rounded-full my-2 bg-[#D12525]"
                            />
                            <CardTitle
                                title={name}
                                className={`w-full truncate text-xl leading-7 font-bold tracking-widest text-foreground group-hover:text-primary ${zcoolBold.className}`}
                                style={{ fontSize: `min(1.25rem, ${120 / Math.max(1,label.length)}cqw)` }}
                            >
                                {label}
                            </CardTitle>
                            <CardDescription className="text-xs font-semibold text-primary group-hover:text-foreground">
                                {dishes.length} {dishes.length === 1 ? 'PRODUCT' : 'PRODUCTS'}
                            </CardDescription>
                        </Card>
                    </Link>
                );
            })}
        </nav>
    );
}
