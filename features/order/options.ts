import { menuItems } from '@/features/dining/menu';

export const products = new Map(menuItems.map((item) => [item.productId, item]));
const pairs = [
    ['39', '40'],
    ['99', '100'],
    ['101', '102'],
    ['129', '130'],
];

export function optionsFor(id: string) {
    const dish = products.get(id)!;
    const pair = pairs.find((ids) => ids.includes(id));
    const base = Number(dish.price);
    const sizes = pair
        ? pair.map((key) => {
              const item = products.get(key)!;
              return {
                  label: item.engName.split('(')[1].replace(')', ''),
                  price: Math.round(Number(item.price) * 1000),
              };
          })
        : ['Small', 'Regular', 'Large'].map((label, index) => ({
              label,
              price: Number.isFinite(base) ? Math.round(base * [750, 1000, 1500][index]) : null,
          }));
    const drink = dish.category === 'REFRESHMENTS';
    const preference =
        dish.category === 'SWEETS'
            ? null
            : drink
              ? ['131', '132'].includes(id)
                  ? { label: 'Sugar', choices: ['Regular sugar', 'No sugar', 'Less sugar'] }
                  : { label: 'Temperature', choices: ['Chilled', 'Room temperature'] }
              : ['SALADS', 'BREAD'].includes(dish.category)
                ? null
                : { label: 'Spice level', choices: ['Medium', 'Mild', 'Spicy', 'Extra spicy'] };
    return {
        name: pair ? dish.engName.split(' (')[0] : dish.engName,
        sizes,
        initial: pair ? pair.indexOf(id) : 1,
        preference,
        productId: pair?.[0] ?? id,
    };
}

export function money(amount: number | null) {
    return amount === null ? 'Market price' : `${(amount / 1000).toFixed(3)} AED`;
}
