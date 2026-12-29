import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import links from './links';
import { menuItems } from './menuData copy 2';

const images = new Map<string, string>(links.flatMap((link) => Object.entries(link)));
const updated = menuItems.map((item) => ({
    ...item,
    image: images.get(item.productId) ?? item.image,
}));

writeFileSync(
    join(__dirname, 'updatedMenuData.ts'),
    'export const menuItems = ' + JSON.stringify(updated, null, 4) + ';\n',
);
