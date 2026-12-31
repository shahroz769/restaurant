import { storefront } from '@/db/store';
import Hero from '@/features/home/components/hero';
import Marquee from '@/features/home/components/marquee';
import Testimonials from '@/features/home/components/testimonials';
import Deals from '@/features/home/components/deals';
import DeliverySection from '@/features/home/components/delivery-section';
import Footer from '@/components/Footer';
import CategoriesNavigation from '@/features/dining/components/categories-navigation';
import CategoryCarousel from '@/features/dining/components/category-carousel';
import MenuCategory from '@/features/dining/components/menu-category';
import SectionHeader from '@/components/SectionHeader';
import { DescriptionTooltipLayer } from '@/features/dining/components/dish-description';
import { DishProvider } from '@/features/order/add-dish';

export default async function Home() {
    const { config, categories, items } = await storefront();
    const byCategory = new Map<string, typeof items>();
    for (const dish of items) {
        let group = byCategory.get(dish.category);
        if (!group) {
            group = [];
            byCategory.set(dish.category, group);
        }
        group.push(dish);
    }
    return (
        <>
            <Hero brand={config.brand} />
            <Marquee brand={config.brand} />
            <section id="menu" className="pb-10 pt-4 md:pt-8">
                <SectionHeader sub="BROWSE BY CATEGORY">Menu</SectionHeader>
                {categories.length > 0 && (
                    <>
                        <CategoryCarousel categories={categories} items={items} />
                        <CategoriesNavigation categories={categories.map((c) => c.name)} />
                    </>
                )}
                <DishProvider>
                    <DescriptionTooltipLayer>
                        {categories.map((c, index) => (
                            <MenuCategory
                                key={c.id}
                                category={c.name}
                                items={byCategory.get(c.id) ?? []}
                                currency={config.currency}
                                first={index === 0}
                            />
                        ))}
                    </DescriptionTooltipLayer>
                </DishProvider>
            </section>
            <Deals />
            <Testimonials />
            <DeliverySection photo={config.deliveryPhoto} />
            <Footer brand={config.brand} />
        </>
    );
}
