import { test, expect } from '@playwright/test';

test('genre shows three sections in order', async ({ page }) => {
  await page.goto('/#genre/rnb');
  await expect(page.locator('.genre-section-title')).toHaveText(['Alternative R&B', 'Contemporary R&B', 'R&B Underground']);
  await expect(page.locator('.pl-card')).toHaveCount(6);
});

test('unknown genre → home', async ({ page }) => {
  await page.goto('/#genre/jazz');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});

test('darzi card opens Alternative R&B playlist with 4 tracks', async ({ page }) => {
  await page.goto('/#genre/rnb');
  await page.locator('.pl-card[data-id="alt-rnb-darzi"]').click();
  await expect(page).toHaveURL(/#playlist\/alt-rnb-darzi$/);
  await expect(page.locator('.pl-title')).toHaveText('Alternative R&B');
  await expect(page.locator('.pl-caption')).toHaveText('Darzi, Dizlaw, Gunda, Kaif & more');
  const ids = await page.locator('[data-screen="playlist"] .song-row').evaluateAll(els => els.map(e => e.dataset.songId));
  expect(ids).toEqual(['neelay', 'shor', 'rukawat', 'ishq']);
});

test('header cover plays Woh', async ({ page }) => {
  await page.goto('/#playlist/alt-rnb-darzi');
  await page.locator('.pl-header-cover').click();
  await expect(page).toHaveURL(/#player\/woh$/);
  await expect(page.locator('.play-btn')).toHaveAttribute('aria-pressed', 'true');
});

test('header cover without headerSong plays first track', async ({ page }) => {
  await page.goto('/#playlist/cont-rnb-bizzare');
  await page.locator('.pl-header-cover').click();
  await expect(page).toHaveURL(/#player\/neelay$/);
});

test('other card opens playlist template with its own cover', async ({ page }) => {
  await page.goto('/#genre/rnb');
  await page.locator('.pl-card[data-id="cont-rnb-bizzare"]').click();
  await expect(page).toHaveURL(/#playlist\/cont-rnb-bizzare$/);
  await expect(page.locator('.pl-title')).toHaveText('Contemporary R&B');
  await expect(page.locator('.pl-header-cover img')).toHaveAttribute('src', /pl-bizzare/);
});

test('unknown playlist id → home', async ({ page }) => {
  await page.goto('/#playlist/nope');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});

test('playlist row next uses playlist queue', async ({ page }) => {
  await page.goto('/#playlist/alt-rnb-darzi');
  await page.locator('[data-screen="playlist"] .song-row[data-song-id="shor"]').click();
  await expect(page).toHaveURL(/#player\/shor$/);
  await page.locator('#app > .screen:last-child .next-btn').click();
  await expect(page).toHaveURL(/#player\/rukawat$/);
});
