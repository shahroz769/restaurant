import Image from '@/components/PreviewImage';
import zcoolBold from '@/app/fonts/zcoolBold';
import type { Dish } from '@/features/order/options';
import { categoryId } from '../categories';
import { money } from '@/features/order/options';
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

function MenuItem({
    menuItem,
    currency,
    priority,
}: {
    menuItem: Dish;
    currency: string;
    priority: boolean;
}) {
    const label = menuItem.badge;
    return (
        <article
            id={`dish-${menuItem.productId}`}
            className="group flex h-[var(--card-height)] w-full scroll-mt-24 items-center gap-3 overflow-hidden rounded-2xl bg-white/75 pr-3 text-sm text-card-foreground dark:bg-card"
        >
            <div className="relative my-2.5 ml-2.5 size-[calc(var(--card-height)-20px)] shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                    src={menuItem.image}
                    thumbhash={menuItem.thumbhash}
                    offlinePhoto
                    cdnWidth={280}
                    cdnHeight={280}
                    width={140}
                    height={140}
                    loading={priority ? 'eager' : 'lazy'}
                    fetchPriority={priority ? 'low' : undefined}
                    decoding="async"
                    sizes="(min-width: 640px) 140px, 124px"
                    alt={menuItem.engName}
                    className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105"
                />
                {label && menuItem.price !== null && (
                    <span
                        className={`absolute top-2 left-2 inline-flex h-5 items-center rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shadow-sm ${badgeColors[label]}`}
                    >
                        {label}
                    </span>
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <h3 className="line-clamp-2 text-lg md:text-xl leading-5 sm:leading-6 font-semibold text-gray-800 dark:text-card-foreground">
                    {menuItem.engName}
                </h3>
                {menuItem.description.length > 60 ? (
                    <button
                        type="button"
                        data-dish-desc=""
                        aria-expanded="false"
                        className="min-w-0 line-clamp-2 cursor-pointer rounded-sm text-left text-sm md:text-base leading-snug text-gray-600 dark:text-muted-foreground wrap-anywhere focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                        {menuItem.description}
                    </button>
                ) : (
                    <p className="min-w-0 line-clamp-2 text-sm md:text-base leading-snug text-gray-600 dark:text-muted-foreground wrap-anywhere">
                        {menuItem.description}
                    </p>
                )}
                <div className="flex items-center justify-between gap-1">
                    <p className="text-sm md:text-base font-bold text-gray-800 dark:text-price">
                        {money(menuItem.price, currency)}
                    </p>
                    {menuItem.price !== null && (
                        <button
                            type="button"
                            data-slot="button"
                            data-add-dish={menuItem.productId}
                            aria-haspopup="dialog"
                            aria-label={`Add ${menuItem.engName} to cart`}
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-action text-action-foreground transition-[background-color,opacity,transform] outline-none select-none hover:bg-action/80 focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="pointer-events-none size-5"
                            >
                                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12M9 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm11 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}

export default function MenuCategory({
    category,
    items,
    currency,
    first = false,
}: {
    category: string;
    items: Dish[];
    currency: string;
    first?: boolean;
}) {
    return (
        <section className="w-full px-4 md:px-6 lg:px-8 my-6 md:my-8 lg:my-12">
            <div className="max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
                <MenuCategoryTitle categoryTitle={category} />
                <div
                    className="menu-grid grid grid-cols-1 lg:grid-cols-2"
                    style={
                        {
                            '--items': items.length,
                            '--pairs': Math.ceil(items.length / 2),
                        } as React.CSSProperties
                    }
                >
                    {items.map((menuItem, idx) => (
                        <MenuItem
                            key={menuItem.productId}
                            menuItem={menuItem}
                            currency={currency}
                            priority={first && idx < 4}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
