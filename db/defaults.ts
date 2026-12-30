import { categories } from '../features/dining/categories';
import { menuItems } from '../features/dining/menu';
import type { Store, Permission, Dish } from '../features/order/options';
import { permissions } from '../features/order/options';
export const defaultRoles: { id: string; name: string; permissions: Permission[] }[] = [
    { id: 'owner', name: 'Super admin', permissions: [...permissions] },
    { id: 'manager', name: 'Manager', permissions: ['orders', 'create', 'menu'] },
    { id: 'kitchen', name: 'Kitchen', permissions: ['orders'] },
    { id: 'customer', name: 'Customer', permissions: [] },
];
// Sample labels keyed by product ID, independent of menu ordering and prices.
const sampleBadges: Partial<Record<string, Dish['badge']>> = {
    'deal-1': 'Popular',
    'deal-3': 'Popular',
    'deal-6-family-deal': 'Offer',
    'zinger-burger': 'Popular',
    'injected-nuggets-with-fries-6-pcs': 'New',
    'korean-zinger-burger': 'New',
    'masala-fries': 'Popular',
    'pizza-fries': 'Offer',
    'quarter-broast-chest': 'Popular',
};

export const defaults: Store = {
    deals: [
        { price: 75000, id: 'krunchy-deal-1', position: 0, active: true, title: 'Deal 1: Double Zinger Combo', ids: ['deal-1'] },
        { price: 80000, id: 'krunchy-deal-2', position: 1, active: true, title: 'Deal 2: Zinger & Club Combo', ids: ['deal-2'] },
        { price: 95000, id: 'krunchy-deal-3', position: 2, active: true, title: 'Deal 3: Zinger & Broast Combo', ids: ['deal-3'] },
        { price: 110000, id: 'krunchy-deal-4', position: 3, active: true, title: 'Deal 4: Sandwich & Chipotle Combo', ids: ['deal-4'] },
        { price: 180000, id: 'krunchy-deal-5', position: 4, active: true, title: 'Deal 5: Family Deal', ids: ['deal-5-family-deal'] },
        { price: 245000, id: 'krunchy-deal-6', position: 5, active: true, title: 'Deal 6: Mega Family Deal', ids: ['deal-6-family-deal'] },
    ],
    config: { id: 'main', brand: 'Krunchy Palace', currency: 'PKR', accepting: false, delivery: 0 },
    categories: categories.map((name, position) => ({ id: name, name, position, active: true })),
    items: menuItems.map(({ productId, description, image, category, engName, price, spicy }) => ({
        productId,
        badge: sampleBadges[productId] ?? null,
        description,
        image,
        category,
        engName,
        // Menu prices are PKR rupees; stored as paisa.
        price: price * 100,
        active: true,
        sizes: false,
        spicy,
        cheese: category === 'BURGERS' && !engName.includes('Cheese') ? 10000 : null,
    })),
};
