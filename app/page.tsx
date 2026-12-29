import CateringMenu from '@/features/catering/components/catering-menu';
import ContactSection from '@/features/home/components/contact-section';
import Hero from '@/features/home/components/hero';
import CategoryCarousel from '@/features/dining/components/category-carousel';
import Marquee from '@/features/home/components/marquee';
import PopularDishes from '@/features/dining/components/popular-dishes';
import PopularCatering from '@/features/catering/components/popular-catering';
import FoodGallery from '@/features/catering/components/food-gallery';
import Testimonials from '@/features/home/components/testimonials';

export default function Home() {
    return (
        <>
            <Hero />
            <Marquee />
            <CategoryCarousel />
            <PopularDishes />
            <CateringMenu />
            <FoodGallery />
            <PopularCatering />
            <Testimonials />
            <ContactSection />
        </>
    );
}
