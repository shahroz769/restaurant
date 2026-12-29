import Image from 'next/image';
import type { Dish } from '@/features/order/options';
import { categoryId } from '../categories';
import DummyImage from '@/assets/images/dummy.png';
import AddDish from '@/features/order/add-dish';
import { money } from '@/features/order/options';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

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
            className="h-48 sm:h-52 flex-row w-full scroll-mt-24 rounded-2xl p-2.5 gap-3 sm:gap-5"
        >
            <div className="relative h-full w-[34%] max-w-48 shrink-0 overflow-hidden rounded-xl">
                <Image
                    src={menuItem.image || DummyImage}
                    alt={menuItem.engName}
                    className="object-cover"
                    fill
                    sizes="(max-width: 600px) 33vw, 192px"
                />
            </div>
            <div className="flex flex-col justify-between min-w-0 flex-1 py-1">
                <CardHeader className="gap-1.5 px-0">
                    <CardTitle className="line-clamp-2 text-base leading-5 sm:text-lg sm:leading-6">
                        {menuItem.engName}
                    </CardTitle>
                    <CardDescription className="line-clamp-3 leading-5">
                        {menuItem.description}
                    </CardDescription>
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
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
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
