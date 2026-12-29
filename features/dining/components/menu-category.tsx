import Image from 'next/image';
import type { Dish } from '@/features/order/options';
import { categoryId } from '../categories';
import DummyImage from '@/assets/images/dummy.png';
import AddDish from '@/features/order/add-dish';
import { money } from '@/features/order/options';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DishDescription from './dish-description';

function MenuCategoryTitle({ categoryTitle }: { categoryTitle: string }) {
    const id = categoryId(categoryTitle);

    return (
        <div id={id} className="scroll-mt-20 sm:scroll-mt-24 flex items-center gap-4 w-full">
            <h2 className="text-xl md:text-2xl font-bold whitespace-nowrap">{categoryTitle}</h2>
            <div className="h-px w-full bg-gray-300" />
        </div>
    );
}

function MenuItem({ menuItem, currency }: { menuItem: Dish; currency: string }) {
    return (
        <Card
            id={`dish-${menuItem.productId}`}
            className="group h-40 sm:h-44 flex-row w-full scroll-mt-24 rounded-2xl p-3 gap-3 bg-white/75 ring-0"
        >
            <div className="relative size-24 sm:size-32 self-center shrink-0 overflow-hidden rounded-xl">
                <Image
                    src={menuItem.image || DummyImage}
                    alt={menuItem.engName}
                    className="object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"
                    fill
                    sizes="(max-width: 639px) 96px, 128px"
                />
            </div>
            <div className="flex flex-col justify-between min-w-0 flex-1">
                <CardHeader className="gap-1 px-0">
                    <CardTitle className="line-clamp-2 text-lg md:text-xl leading-[22px] sm:leading-6 font-semibold text-gray-800">
                        {menuItem.engName}
                    </CardTitle>
                    <DishDescription text={menuItem.description} />
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-1 px-0">
                    <p className="text-sm md:text-base font-bold text-gray-800">
                        {money(menuItem.price, currency)}
                    </p>
                    {menuItem.price !== null && <AddDish dish={menuItem} />}
                </CardContent>
            </div>
        </Card>
    );
}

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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                    {items.map((menuItem) => (
                        <MenuItem
                            key={menuItem.productId}
                            menuItem={menuItem}
                            currency={currency}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
