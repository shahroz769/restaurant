export const categories = [
    "DEALS",
    "BURGERS",
    "BROAST",
    "SANDWICHES",
    "FRIES",
    "WRAPS",
    "STARTERS",
    "DRINKS & EXTRAS",
] as const;

export type Category = (typeof categories)[number];
export function categoryId(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
}
