import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('/#search'); });

test('spin always lands on R&B and opens genre', async ({ page }) => {
  await page.locator('.spin-btn').click();
  await expect(page).toHaveURL(/#genre\/rnb$/, { timeout: 6000 });
});

test('tap R&B slice opens genre', async ({ page }) => {
  await page.locator('.slice[data-index="1"]').click();
  await expect(page).toHaveURL(/#genre\/rnb$/, { timeout: 4000 });
});

test('tap Jazz slice → coming soon, stays on search', async ({ page }) => {
  await page.locator('.slice[data-index="5"]').click();
  await expect(page.locator('.toast')).toHaveText('Jazz is coming soon');
  await expect(page).toHaveURL(/#search$/);
});

test('flick drag spins and lands on R&B', async ({ page }) => {
  const box = await page.locator('.genre-wheel').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.mouse.move(cx + 120, cy - 40);
  await page.mouse.down();
  await page.mouse.move(cx + 130, cy + 30, { steps: 3 });
  await page.mouse.move(cx + 60, cy + 120, { steps: 3 });
  await page.mouse.up();
  await expect(page).toHaveURL(/#genre\/rnb$/, { timeout: 6000 });
});

test('typing filters songs; clearing restores wheel', async ({ page }) => {
  await page.locator('.search-input').fill('diz');
  const ids = await page.locator('.search-results .song-row').evaluateAll(els => els.map(e => e.dataset.songId));
  expect(ids).toContain('neelay');
  expect(ids).toContain('kaala-teeka');
  await expect(page.locator('.genre-wheel')).toBeHidden();
  await page.locator('.search-input').fill('');
  await expect(page.locator('.genre-wheel')).toBeVisible();
});

test('no-match query shows No matches', async ({ page }) => {
  await page.locator('.search-input').fill('qqqq');
  await expect(page.locator('.search-empty')).toHaveText('No matches');
});

test('search result opens player', async ({ page }) => {
  await page.locator('.search-input').fill('neelay');
  await page.locator('.search-results .song-row').first().click();
  await expect(page).toHaveURL(/#player\/neelay$/);
});

test('back arrow returns home', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('.search-bar').click();
  await expect(page).toHaveURL(/#search$/);
  await page.locator('[data-screen="search"] .back-btn').click();
  await expect(page).toHaveURL(/#home$/);
});
