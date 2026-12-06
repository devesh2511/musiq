import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('/#communities'); });

test('shows 4 cards with titles and bodies', async ({ page }) => {
  await expect(page.locator('.cc-title')).toHaveText(['Live Listening Room', 'Help Shape the Release', 'Community Challenges', 'Community Events']);
  await expect(page.locator('.cc-body').first()).toContainText('Members listen to the same track or album together');
  await expect(page.locator('.community-card img')).toHaveCount(4);
  await expect(page.locator('.communities-title')).toHaveText('Communities');
});

test("join toggles to You're in!", async ({ page }) => {
  const join = page.locator('.join-btn');
  await expect(join).toHaveText('JOIN');
  await join.click();
  await expect(join).toHaveText("You're in!");
  await expect(join).toHaveAttribute('aria-pressed', 'true');
  await join.click();
  await expect(join).toHaveText("You're in!");
});

test('join visible on small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/#communities');
  const box = await page.locator('.join-btn').boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(640);
});

test('back returns', async ({ page }) => {
  await page.goto('/#home');
  await page.goto('/#communities');
  await page.locator('[data-screen="communities"] .back-btn').click();
  await expect(page).toHaveURL(/#home$/);
});
