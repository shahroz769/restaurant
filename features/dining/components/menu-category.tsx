import Image from 'next/image';
import { dishesFor, type MenuItem as Dish } from '../catalog';
import { categoryId, type Category } from '../categories';
import DummyImage from '@/assets/images/dummy.png';
import AddDish from '@/features/order/add-dish';
import { money } from '@/features/order/options';

function MenuCategoryTitle({ categoryTitle }: { categoryTitle: string }) {
    const id = categoryId(categoryTitle);

    return (
        <div id={id} className="scroll-mt-20 sm:scroll-mt-24 flex items-center gap-4 w-full">
            <h2 className="text-xl md:text-2xl font-bold whitespace-nowrap">{categoryTitle}</h2>
            <div className="h-px w-full bg-gray-300" />
        </div>
    );
}

function MenuItem({ menuItem }: { menuItem: Dish }) {
    return (
        <div
            id={`dish-${menuItem.productId}`}
            className="flex items-center w-full scroll-mt-24 rounded-2xl bg-white/75 p-3 gap-3 group"
        >
            <div className="relative size-24 sm:size-32 flex-shrink-0 overflow-hidden rounded-xl">
                <Image
                    src={menuItem.image || DummyImage}
                    alt={menuItem.engName}
                    className="object-cover w-full h-full transition-transform duration-500 ease-in-out group-hover:scale-105"
                    width={128}
                    height={128}
                />
            </div>
            <div className="flex flex-col gap-2 min-w-0 flex-1">
                <h3 className="text-lg md:text-xl font-semibold text-gray-800">
                    {menuItem.engName}
                </h3>
                <p className="text-sm md:text-base text-gray-600 leading-snug">
                    {menuItem.description}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-1">
                    <p className="text-sm md:text-base font-bold text-gray-800">
                        {money(Math.round(Number(menuItem.price) * 1000) || null)}
                    </p>
                    <AddDish id={menuItem.productId} />
                </div>
            </div>
        </div>
    );
}

export default function MenuCategory({ category }: { category: Category }) {
    return (
        <section className="w-full px-4 md:px-6 lg:px-8 my-6 md:my-8 lg:my-12">
            <div className="max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
                <MenuCategoryTitle categoryTitle={category} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                    {dishesFor(category).map((menuItem) => (
                        <MenuItem key={menuItem.productId} menuItem={menuItem} />
                    ))}
                </div>
            </div>
        </section>
    );
}
