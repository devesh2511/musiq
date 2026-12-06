import { test, expect } from '@playwright/test';

test('state list shows 5 states and filters; Gujarat opens map', async ({ page }) => {
  await page.goto('/#regional');
  await expect(page.locator('.state-row')).toHaveCount(5);
  await page.locator('.state-search').fill('guj');
  await expect(page.locator('.state-row')).toHaveCount(1);
  await page.locator('.state-row', { hasText: 'Gujarat' }).click();
  await expect(page).toHaveURL(/#map\/gujarat$/);
});

test('no-match state search shows No matches', async ({ page }) => {
  await page.goto('/#regional');
  await page.locator('.state-search').fill('xyz');
  await expect(page.locator('.state-empty')).toHaveText('No matches');
});

test('other state → coming soon', async ({ page }) => {
  await page.goto('/#regional');
  await page.locator('.state-row', { hasText: 'Rajasthan' }).click();
  await expect(page.locator('.toast')).toHaveText('Rajasthan is coming soon');
  await expect(page).toHaveURL(/#regional$/);
});

test('map has 10 pins; any pin opens artist card', async ({ page }) => {
  await page.goto('/#map/gujarat');
  await expect(page.locator('.pin')).toHaveCount(10);
  await page.locator('.pin').nth(2).click();
  await expect(page).toHaveURL(/#artist-card\/bhandrankar$/);
  await expect(page.getByText('Independent rapper-producer hailing from Vadodara, Gujarat')).toBeVisible();
  await expect(page.locator('.artist-card .serif-name')).toHaveText('BHANDRANKAR');
});

test('deep link #map/gujarat renders silhouette svg path', async ({ page }) => {
  await page.goto('/#map/gujarat');
  await expect(page.locator('.map-title')).toHaveText('Gujarat');
  await expect(page.locator('.map-svg path.state-shape')).toHaveCount(1);
});

test('unknown map/state → home', async ({ page }) => {
  await page.goto('/#map/kerala');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
  await page.goto('/#artist-card/nobody');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});

test('artist card tap → coming soon; back returns to map', async ({ page }) => {
  await page.goto('/#map/gujarat');
  await page.locator('.pin.is-featured').click();
  await expect(page).toHaveURL(/#artist-card\/bhandrankar$/);
  await page.locator('.artist-card').click();
  await expect(page.locator('.toast')).toHaveText('Full profile is coming soon');
  await page.locator('[data-screen="artist-card"] .back-btn').click();
  await expect(page).toHaveURL(/#map\/gujarat$/);
});
