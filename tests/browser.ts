import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { categories, categoryId } from '../features/dining/categories';
import { menuItems } from '../features/dining/menu';
import { menuDishes } from '../features/catering/menus';

const baseURL = 'http://127.0.0.1:41237';
const server = Bun.spawn(
    [process.execPath, '--bun', 'next', 'start', '-p', '41237', '-H', '127.0.0.1'],
    { stdout: 'inherit', stderr: 'inherit' },
);
try {
    for (let i = 0; i < 100; i++) {
        if (server.exitCode !== null) throw Error('Production server exited');
        if (await fetch(baseURL).catch(() => null)) break;
        await Bun.sleep(200);
    }
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
        const page = await browser.newPage({ baseURL, reducedMotion: 'reduce' });
        page.setDefaultTimeout(10000);
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        // Wait for Embla to initialize the gallery before testing hydrated controls.
        await page.waitForFunction(
            () =>
                document.querySelector('[data-pswp-width]')?.closest<HTMLElement>('.flex')?.style
                    ?.transform,
        );
        const options = page.getByRole('group', { name: 'Catering menu' }).getByRole('button');
        assert.equal(await options.count(), Object.keys(menuDishes).length);
        for (const [index, menu] of Object.values(menuDishes).entries()) {
            await options.nth(index).click();
            await page
                .locator('button[aria-pressed=true]')
                .filter({ hasText: 'Menu ' + (index + 1) })
                .waitFor();
            assert.equal(await page.locator('article').count(), Object.values(menu).flat().length);
        }
        console.log('Catering menus passed');
        await page.locator('a[data-pswp-width]').first().click();
        await page.locator('.pswp--open').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('.pswp').waitFor({ state: 'detached' });
        await page.locator('#date').click();
        await page.locator('[role=gridcell] button, td button').first().click();
        assert.ok(!(await page.locator('#date').innerText()).includes('Pick a date'));
        await page.keyboard.press('Escape');
        await page.locator('#time').click();
        await page.getByRole('option').first().click();
        console.log('Gallery and date/time controls passed');
        await page.goto('/dine-in', { waitUntil: 'domcontentloaded' });
        assert.equal(await page.locator('main h3').count(), menuItems.length);
        for (const category of categories)
            assert.equal(await page.locator('[id="' + categoryId(category) + '"]').count(), 1);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole('link', { name: 'GRILL', exact: true }).click();
        await page.waitForURL('**/dine-in#grill');
        await page.getByRole('button', { name: 'Open main menu' }).click();
        await page.getByRole('link', { name: 'Contact', exact: true }).click();
        await page.waitForURL('**/#contact-section');
        await page.locator('#contact-section').waitFor();
        assert.deepEqual(errors, []);
        console.log('Mobile navigation and dining passed');
    } finally {
        await browser.close();
    }
} finally {
    server.kill();
    await server.exited;
}
