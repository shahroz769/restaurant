import { storefront } from '@/db/store';
import Hero from '@/features/home/components/hero';
import CategoriesNavigation from '@/features/dining/components/categories-navigation';
import CategoryCarousel from '@/features/dining/components/category-carousel';
import MenuCategory from '@/features/dining/components/menu-category';
import pangaiaBold from '@/app/fonts/pangaiaBold';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { identity } from '@/lib/auth';

export default async function Home() {
    const { config, categories, items } = await storefront();
    const actor = await identity();
    return (
        <>
            <Hero brand={config.brand} />
            <section id="menu" className="pb-32 pt-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-5 pb-5">
                    <h2 className={`${pangaiaBold.className} text-4xl`}>Menu</h2>
                    <Link href="/account" className={buttonVariants({ variant: 'outline' })}>
                        {actor ? 'My orders' : 'Sign in'}
                    </Link>
                </div>
                {!config.accepting && (
                    <p className="pb-4 text-center text-sm">
                        Ordering is currently closed. You can still browse the menu.
                    </p>
                )}
                {categories.length > 0 && (
                    <>
                        <CategoryCarousel categories={categories} items={items} />
                        <div className="sticky top-0 z-20 h-0">
                            <CategoriesNavigation categories={categories.map((c) => c.name)} />
                        </div>
                    </>
                )}
                {categories.map((c) => (
                    <MenuCategory
                        key={c.id}
                        category={c.name}
                        items={items.filter((d) => d.category === c.id)}
                        currency={config.currency}
                    />
                ))}
            </section>
        </>
    );
}
