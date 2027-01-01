import Image from '@/components/PreviewImage';
import zcoolBold from '@/app/fonts/zcoolBold';
import type { Dish } from '@/features/order/options';
import { categoryId } from '../categories';
import { money } from '@/features/order/options';
import { badgeColors } from '../badges';

function MenuCategoryTitle({ categoryTitle }: { categoryTitle: string }) {
    const id = categoryId(categoryTitle);

    return (
        <div
            id={id}
            className="scroll-mt-[calc(5.75rem+env(safe-area-inset-top))] flex w-full items-center gap-4"
        >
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
    const available = menuItem.price !== null;
    const imageClass =
        'relative size-[calc(var(--card-height)-16px)] shrink-0 overflow-hidden rounded-xl bg-muted outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10';
    const photo = (
        <>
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
                sizes="(min-width: 640px) 152px, 136px"
                alt={available ? '' : menuItem.engName}
                className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105"
            />
            {label && available && (
                <span
                    className={`absolute top-2 start-2 inline-flex h-5 items-center rounded-full px-2 py-0.5 text-xs leading-none font-semibold whitespace-nowrap shadow-sm ${badgeColors[label]}`}
                >
                    {label}
                </span>
            )}
        </>
    );
    return (
        <article
            id={`dish-${menuItem.productId}`}
            className="group flex h-[var(--card-height)] w-full scroll-mt-[calc(5.75rem+env(safe-area-inset-top))] items-center gap-3 overflow-hidden rounded-[20px] bg-white/75 p-2 pe-3 text-sm text-card-foreground dark:bg-card"
        >
            {available ? (
                <button
                    type="button"
                    data-add-dish={menuItem.productId}
                    aria-haspopup="dialog"
                    aria-label={`View ${menuItem.engName}`}
                    className={`${imageClass} block cursor-pointer transition-transform duration-150 ease-[var(--ease-out)] focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:active:scale-[0.98]`}
                >
                    {photo}
                </button>
            ) : (
                <div className={imageClass}>{photo}</div>
            )}
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <h3 className="line-clamp-2 text-lg leading-[1.2] font-semibold text-gray-800 md:text-xl dark:text-card-foreground">
                    {menuItem.engName}
                </h3>
                {menuItem.description.length > 60 ? (
                    <button
                        type="button"
                        data-dish-desc=""
                        aria-expanded="false"
                        className="min-w-0 line-clamp-2 cursor-pointer rounded-sm text-start text-sm leading-[1.4] text-gray-600 wrap-anywhere focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 md:text-base dark:text-muted-foreground"
                    >
                        {menuItem.description}
                    </button>
                ) : (
                    <p className="min-w-0 line-clamp-2 text-sm leading-[1.4] text-gray-600 wrap-anywhere md:text-base dark:text-muted-foreground">
                        {menuItem.description}
                    </p>
                )}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                    <p className="text-sm font-bold text-gray-800 tabular-nums md:text-base dark:text-price">
                        {money(menuItem.price, currency)}
                    </p>
                    {menuItem.price !== null && (
                        <button
                            type="button"
                            data-slot="button"
                            data-add-dish={menuItem.productId}
                            aria-haspopup="dialog"
                            aria-label={`Add ${menuItem.engName} to cart`}
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-action text-action-foreground transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out)] outline-none select-none hover:bg-action/80 focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:active:scale-[0.96]"
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="pointer-events-none size-5"
                            >
                                <path d="M12 5v14M5 12h14" />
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
        <section className="w-full px-4 py-6 md:px-6 md:py-8 lg:px-8">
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
