import { categories } from '@/features/dining/categories';
import CategoriesNavigation from '@/features/dining/components/categories-navigation';
import HeroDineIn from '@/features/dining/components/hero-dine-in';
import MenuCategory from '@/features/dining/components/menu-category';

export default function RestaurantMenu() {
    return (
        <div>
            <HeroDineIn />
            <div className="sticky top-16 z-50">
                <CategoriesNavigation categories={categories} />
            </div>
            {categories.map((category) => (
                <MenuCategory category={category} key={category} />
            ))}
        </div>
    );
}
