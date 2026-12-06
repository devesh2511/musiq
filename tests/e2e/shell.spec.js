import { test, expect } from '@playwright/test';

test('unknown route → home', async ({ page }) => {
  await page.goto('/#zzz');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
});

test('toast replaces and auto-dismisses', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.__musiq.comingSoon('Chat'));
  await page.evaluate(() => window.__musiq.comingSoon('Settings'));
  await expect(page.locator('.toast')).toHaveCount(1);
  await expect(page.locator('.toast')).toHaveText('Settings is coming soon');
  await expect(page.locator('.toast')).toHaveCount(0, { timeout: 3500 });
});

test('onTap ignores second tap while pending', async ({ page }) => {
  await page.goto('/');
  const count = await page.evaluate(async () => {
    const { onTap } = await import('./js/lib/dom.js');
    const b = document.createElement('button');
    b.id = 'tap-probe';
    b.textContent = 'probe';
    Object.assign(b.style, { position: 'fixed', top: '200px', left: '20px', width: '120px', height: '48px', zIndex: 999 });
    document.body.append(b);
    window.__taps = 0;
    onTap(b, () => { window.__taps++; });
    return 0;
  });
  await page.locator('#tap-probe').dblclick();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__taps)).toBe(1);
  expect(count).toBe(0);
});

test('back() with no in-app history goes home', async ({ page }) => {
  await page.goto('/#home');
  await page.evaluate(() => window.__musiq.back());
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});
