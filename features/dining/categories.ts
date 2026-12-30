export const categories = [
    'SALADS',
    'APPETIZERS',
    'SOUP',
    'GRILL',
    'CHINESE',
    'PASTAS',
    'CURRY ITEMS',
    'DISH OF THE DAY',
    'RICE',
    'BREAD',
    'BURGER & SHAWARMA',
    'REFRESHMENTS',
    'SWEETS',
] as const;

export type Category = (typeof categories)[number];
export function categoryId(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-');
}
