import { storefront } from '@/db/store';
import Hero from '@/features/home/components/hero';
import Marquee from '@/features/home/components/marquee';
import CategoriesNavigation from '@/features/dining/components/categories-navigation';
import CategoryCarousel from '@/features/dining/components/category-carousel';
import MenuCategory from '@/features/dining/components/menu-category';
import SectionHeader from '@/components/SectionHeader';
import { TooltipProvider } from '@/components/ui/tooltip';

export default async function Home() {
    const { config, categories, items } = await storefront();
    return (
        <>
            <Hero brand={config.brand} />
            <Marquee />
            <section id="menu" className="pb-32 pt-12">
                <SectionHeader sub="BROWSE BY CATEGORY">Menu</SectionHeader>
                {categories.length > 0 && (
                    <>
                        <CategoryCarousel categories={categories} items={items} />
                        {!config.accepting && (
                            <p className="px-4 pt-4 text-center text-sm">
                                Ordering is currently closed. You can still browse the menu.
                            </p>
                        )}
                        <div className="sticky top-0 z-20 h-0">
                            <CategoriesNavigation categories={categories.map((c) => c.name)} />
                        </div>
                    </>
                )}
                <TooltipProvider delay={250}>
                    {categories.map((c) => (
                        <MenuCategory
                            key={c.id}
                            category={c.name}
                            items={items.filter((d) => d.category === c.id)}
                            currency={config.currency}
                        />
                    ))}
                </TooltipProvider>
            </section>
        </>
    );
}
