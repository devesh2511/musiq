import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('/#artist/dizlaw'); });

test('profile renders name, listeners, 4 songs', async ({ page }) => {
  await expect(page.locator('.artist-name')).toHaveText('DIZLAW');
  await expect(page.locator('.listeners')).toHaveText('112.9k monthly listeners');
  const ids = await page.locator('[data-screen="artist"] .song-row').evaluateAll(els => els.map(e => e.dataset.songId));
  expect(ids).toEqual(['dilbar', 'neelay', 'jahapana', 'kaala-teeka']);
  await expect(page.locator('.hint')).toHaveText('Click profile to know more');
});

test('unknown artist → home', async ({ page }) => {
  await page.goto('/#artist/darzi');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});

test('follow toggles', async ({ page }) => {
  const f = page.locator('.follow-btn');
  await expect(f).toHaveText('Follow');
  await f.click();
  await expect(f).toHaveText('Following');
  await expect(f).toHaveAttribute('aria-pressed', 'true');
  await f.click();
  await expect(f).toHaveText('Follow');
});

test('photo opens bio with stamp and chevron; chevron returns', async ({ page }) => {
  await page.locator('.artist-photo').click();
  await expect(page.locator('[data-screen="artist"]')).toHaveClass(/is-bio/);
  await expect(page.locator('.bio-text')).toContainText('Azadi Records');
  await expect(page.locator('.city-stamp')).toHaveText('NAVI MUMBAI');
  await expect(page.locator('.back-btn.chevron')).toBeVisible();
  await page.locator('.back-btn.chevron').click();
  await expect(page.locator('[data-screen="artist"]')).not.toHaveClass(/is-bio/);
  await expect(page.locator('.follow-btn')).toBeVisible();
});

test('browser back in bio mode returns to profile, not previous route', async ({ page }) => {
  await page.goto('/#home');
  await page.goto('/#artist/dizlaw');
  await page.locator('.artist-photo').click();
  await expect(page.locator('[data-screen="artist"]')).toHaveClass(/is-bio/);
  await page.goBack();
  await expect(page).toHaveURL(/#artist\/dizlaw$/);
  await expect(page.locator('[data-screen="artist"]')).not.toHaveClass(/is-bio/);
});

test('Azadi Records link → coming soon', async ({ page }) => {
  await page.locator('.artist-photo').click();
  await page.locator('.bio-link').click();
  await expect(page.locator('.toast')).toHaveText('Azadi Records is coming soon');
});

test('release card opens Neelay player', async ({ page }) => {
  await page.locator('.release-card').click();
  await expect(page).toHaveURL(/#player\/neelay$/);
});

test('share opens sheet', async ({ page }) => {
  await page.locator('.artist-share').click();
  await expect(page.locator('.share-sheet')).toBeVisible();
});
