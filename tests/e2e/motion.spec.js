import { test, expect } from '@playwright/test';

test('player entry animation runs without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#player/woh');
  await page.waitForTimeout(1500);
  await expect(page.locator('.ticket')).toBeVisible();
  await page.screenshot({ path: 'test-results/motion-player.png' });
  expect(errors).toEqual([]);
});

test('wheel spins with momentum and lands on R&B', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#search');
  await page.waitForTimeout(1600);
  await page.locator('.spin-btn').click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/motion-wheel-midspin.png' });
  await expect(page).toHaveURL(/#genre\/rnb$/, { timeout: 6000 });
  expect(errors).toEqual([]);
});

test('artist bio storyboard plays without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#artist/dizlaw');
  await page.waitForTimeout(800);
  await page.locator('.artist-photo').click();
  await page.waitForTimeout(2600);
  await page.screenshot({ path: 'test-results/motion-bio.png' });
  await expect(page.locator('.city-stamp')).toBeVisible();
  await page.locator('.back-btn.chevron').click();
  await page.waitForTimeout(1800);
  await expect(page.locator('.follow-btn')).toBeVisible();
  expect(errors).toEqual([]);
});

test('map draws and pins drop without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#map/gujarat');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: 'test-results/motion-map.png' });
  await expect(page.locator('.pin')).toHaveCount(10);
  expect(errors).toEqual([]);
});

test('communities staged reveal and join burst without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#communities');
  await page.waitForTimeout(2000);
  await page.locator('.join-btn').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/motion-communities.png' });
  await page.waitForTimeout(1500);
  expect(await page.locator('.burst-dot').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('review fix: leaving Search mid-spin does not drag you to R&B', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('#app > .screen:last-child .search-bar').click();
  await expect(page.locator('#app > .screen:last-child[data-screen="search"]')).toBeVisible();
  await page.waitForTimeout(1500);
  await page.locator('.spin-btn').click();
  await page.waitForTimeout(400);
  await page.locator('#app > .screen:last-child .back-btn').click();
  await page.waitForTimeout(4500);
  await expect(page).toHaveURL(/#home$/);
});

test('review fix: a queued replace to the hash already showing does not corrupt back navigation', async ({ page }) => {
  await page.goto('/#search');
  await expect(page.locator('[data-screen="search"]')).toBeVisible();
  await page.evaluate(async () => {
    const r = await import('./js/router.js');
    r.go('genre/rnb');          // starts a transition
    r.replace('genre/rnb');     // queued; resolves to the hash already showing
  });
  await page.waitForTimeout(800);
  await page.locator('#app > .screen:last-child .back-btn').click();
  await expect(page).toHaveURL(/#search$/);
  await page.waitForTimeout(800);
  await page.locator('#app > .screen:last-child .back-btn').click();
  await page.waitForTimeout(800);
  await expect(page).toHaveURL(/127\.0\.0\.1:4173\/#home$/);
});
