import { categories } from '../features/dining/categories';
import { menuItems } from '../features/dining/menu';
import type { Store, Permission } from '../features/order/options';
import { permissions } from '../features/order/options';
export const defaultRoles: { id: string; name: string; permissions: Permission[] }[] = [
    { id: 'owner', name: 'Super admin', permissions: [...permissions] },
    { id: 'manager', name: 'Manager', permissions: ['orders', 'create', 'menu'] },
    { id: 'kitchen', name: 'Kitchen', permissions: ['orders'] },
    { id: 'customer', name: 'Customer', permissions: [] },
];
export const defaults: Store = {
    config: { id: 'main', brand: 'Bait Al Ayawed', currency: 'PKR', accepting: false, delivery: 0 },
    categories: categories.map((name, position) => ({ id: name, name, position, active: true })),
    items: menuItems.map(({ productId, description, image, category, engName, price }) => ({
        productId,
        description,
        image,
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
