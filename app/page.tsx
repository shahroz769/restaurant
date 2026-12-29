import { categories } from '@/features/dining/categories';
import CategoriesNavigation from '@/features/dining/components/categories-navigation';
import MenuCategory from '@/features/dining/components/menu-category';
import ContactSection from '@/features/home/components/contact-section';
import Hero from '@/features/home/components/hero';
import CategoryCarousel from '@/features/dining/components/category-carousel';
import Marquee from '@/features/home/components/marquee';
import PopularDishes from '@/features/dining/components/popular-dishes';
import Testimonials from '@/features/home/components/testimonials';

export default function Home() {
    return (
        <>
            <Hero />
            <Marquee />
            <PopularDishes />
            <section id="menu" aria-label="Menu" className="pt-8 pb-4">
                <CategoryCarousel />
                <div className="sticky top-0 z-20 mt-6">
                    <CategoriesNavigation categories={categories} />
                </div>
                {categories.map((category) => (
                    <MenuCategory category={category} key={category} />
                ))}
            </section>
            <Testimonials />
            <ContactSection />
        </>
    );
}
