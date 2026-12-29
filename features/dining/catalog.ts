import { menuItems } from './menu';
import type { Category } from './categories';

export type MenuItem = (typeof menuItems)[number];
const groups = Map.groupBy(menuItems, (item) => item.category);
export function dishesFor(category: Category): readonly MenuItem[] {
    return groups.get(category) ?? [];
}
