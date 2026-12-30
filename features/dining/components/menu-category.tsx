import Image from '@/components/PreviewImage';
import zcoolBold from '@/app/fonts/zcoolBold';
import type { Dish } from '@/features/order/options';
import { categoryId } from '../categories';
import AddDish from '@/features/order/add-dish';
import { money } from '@/features/order/options';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DishDescription from './dish-description';
import { Badge } from '@/components/ui/badge';
import { badgeColors } from '../badges';

function MenuCategoryTitle({ categoryTitle }: { categoryTitle: string }) {
    const id = categoryId(categoryTitle);

    return (
        <div id={id} className="scroll-mt-20 sm:scroll-mt-24 flex items-center gap-4 w-full">
            <h2
                className={`${zcoolBold.className} text-xl md:text-2xl font-bold tracking-widest wrap-anywhere`}
            >
                {categoryTitle}
            </h2>
            <div className="h-px flex-1 bg-gray-300 dark:bg-border" />
        </div>
    );
}

function MenuItem({ menuItem, currency }: { menuItem: Dish; currency: string }) {
    const label = menuItem.badge;
    return (
        <Card
            id={`dish-${menuItem.productId}`}
            className="group h-[var(--card-height)] flex-row w-full scroll-mt-24 rounded-2xl py-0 pr-3 gap-3 bg-white/75 dark:bg-card ring-0"
        >
            <div className="relative my-2.5 ml-2.5 h-[calc(100%-20px)] aspect-square shrink-0 overflow-hidden rounded-xl">
                <Image
                    src={menuItem.image}
                    offlinePhoto
                    thumbhash={menuItem.thumbhash}
                    loading="lazy"
                    alt={menuItem.engName}
                    className="object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"
                    fill
                    sizes="(max-width: 639px) 124px, 140px"
                />
                {label && menuItem.price !== null && (
                    <Badge
                        className={`absolute top-2 left-2 rounded-md text-[11px] font-semibold shadow-sm ${badgeColors[label]}`}
                    >
                        {label}
                    </Badge>
                )}
            </div>
            <div className="flex flex-col justify-center gap-1 min-w-0 flex-1">
                <CardHeader className="gap-1 px-0">
                    <CardTitle className="line-clamp-2 text-lg md:text-xl leading-5 sm:leading-6 font-semibold text-gray-800 dark:text-card-foreground">
                        {menuItem.engName}
                    </CardTitle>
                    <DishDescription text={menuItem.description} />
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-1 px-0">
                    <p className="text-sm md:text-base font-bold text-gray-800 dark:text-price">
                        {money(menuItem.price, currency)}
                    </p>
                    {menuItem.price !== null && <AddDish dish={menuItem} />}
                </CardContent>
            </div>
        </Card>
    );
}

// Bound the work for content-visibility when a long category enters view.
// An even group size preserves both the one- and two-column layouts.
const groupSize = 4;

export default function MenuCategory({
    category,
    items,
    currency,
}: {
    category: string;
    items: Dish[];
    currency: string;
}) {
    return (
        <section className="w-full px-4 md:px-6 lg:px-8 my-6 md:my-8 lg:my-12">
            <div className="max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
                <MenuCategoryTitle categoryTitle={category} />
                {Array.from({ length: Math.ceil(items.length / groupSize) }, (_, index) => {
                    const start = index * groupSize;
                    const group = items.slice(start, start + groupSize);
                    return (
                        <div
                            key={group[0].productId}
                            className="menu-grid grid grid-cols-1 lg:grid-cols-2"
                            style={
                                {
                                    '--items': group.length,
                                    '--pairs': Math.ceil(group.length / 2),
                                } as React.CSSProperties
                            }
                        >
                            {group.map((menuItem) => (
                                <MenuItem
                                    key={menuItem.productId}
                                    menuItem={menuItem}
                                    currency={currency}
                                />
                            ))}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
