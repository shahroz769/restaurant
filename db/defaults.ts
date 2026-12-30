import { categories } from '../features/dining/categories';
import { menuItems } from '../features/dining/menu';
import previews from '../lib/menu-previews.json';

import type { Store, Permission, Dish } from '../features/order/options';
import { permissions } from '../features/order/options';
export const menuPreviews: Readonly<Record<string, string | undefined>> = previews;
export const defaultRoles: { id: string; name: string; permissions: Permission[] }[] = [
    { id: 'owner', name: 'Super admin', permissions: [...permissions] },
    { id: 'manager', name: 'Manager', permissions: ['orders', 'create', 'menu'] },
    { id: 'kitchen', name: 'Kitchen', permissions: ['orders'] },
    { id: 'customer', name: 'Customer', permissions: [] },
];
// Sample labels keyed by product ID, independent of menu ordering and prices.
const sampleBadges: Partial<Record<string, Dish['badge']>> = {
    '1111': 'Popular',
    '333': 'New',
    '777': 'Offer',
    '19': 'Popular',
    '24': 'New',
    '15': 'Popular',
    '29': 'Popular',
    '33': 'Offer',
    '54': 'New',
    '63': 'Popular',
    '71': 'Offer',
    '96': 'Popular',
    '115': 'Offer',
    '127': 'New',
    '134': 'Popular',
};

export const defaults: Store = {
    deals: [
        {
            price: null,
            id: 'combo-1',
            position: 0,
            active: true,
            title: 'Mixed Grill Feast',
            ids: ['29', '1111', '113'],
        },
        {
            price: null,
            id: 'combo-2',
            position: 1,
            active: true,
            title: 'Biryani Lunch',
            ids: ['96', '666', '135'],
        },
        {
            price: null,
            id: 'combo-3',
            position: 2,
            active: true,
            title: 'Chicken Burger Combo',
            ids: ['115', '777', '135'],
        },
        {
            price: null,
            id: 'combo-4',
            position: 3,
            active: true,
            title: 'Soup & Manchurian',
            ids: ['55', '15'],
        },
        {
            price: null,
            id: 'combo-5',
            position: 4,
            active: true,
            title: 'Grilled Chicken Platter',
            ids: ['40', '109', '999'],
        },
    ],
    config: {
        id: 'main',
        brand: 'Krunchy Palace',
        currency: 'PKR',
        accepting: false,
        delivery: 0,
        deliveryPhoto: null,
    },
    categories: categories.map((name, position) => ({ id: name, name, position, active: true })),
    items: menuItems.map(({ productId, description, image, category, engName, price }) => ({
        productId,
        badge: sampleBadges[productId] ?? null,
        description,
        image,
        thumbhash: menuPreviews[image] ?? null,
        category,
        engName,
        // Sample PKR prices only. The merchant must review and enable sales.
        price: Math.round(Number(price) * 10000) || null,
        active: true,
        sizes: !/\(Full\)|\(Half\)|\(Large\)|\(Small\)/.test(engName),
        spicy: !['SALADS', 'SWEETS', 'REFRESHMENTS', 'BREAD'].includes(category),
        cheese: ['BURGER & SHAWARMA', 'PASTAS'].includes(category) ? 5000 : null,
    })),
};
