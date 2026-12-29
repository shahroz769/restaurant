import { test, expect } from 'bun:test';
import { categories, categoryId } from '../features/dining/categories';
import { dishesFor } from '../features/dining/catalog';
import { menuItems } from '../features/dining/menu';
import { menuDishes } from '../features/catering/menus';

test('all menu items appear once under a navigable category', () => {
    expect(new Set(categories.map(categoryId)).size).toBe(categories.length);
    const dishes = categories.flatMap(dishesFor);
    expect(dishes).toHaveLength(menuItems.length);
    expect(new Set(dishes.map((d) => d.productId)).size).toBe(menuItems.length);
    for (const category of categories) {
        expect(dishesFor(category).length).toBeGreaterThan(0);
        expect(dishesFor(category).every((item) => item.category === category)).toBe(true);
    }
});
test('each catering option has dishes with unique names within a section', () => {
    for (const menu of Object.values(menuDishes)) {
        for (const dishes of Object.values(menu)) {
            expect(dishes.length).toBeGreaterThan(0);
            expect(new Set(dishes.map((d) => d.engName)).size).toBe(dishes.length);
        }
    }
});
