import { test, expect } from '@playwright/test';

const HOME_TOP = ['maushi', 'vaastara', 'shor', 'kaala-teeka', '8peti', 'rukawat', 'ishq'];

test.beforeEach(async ({ page }) => { await page.goto('/#home'); });

test('home lists 7 top songs in order', async ({ page }) => {
  const ids = await page.locator('.song-row').evaluateAll(els => els.map(e => e.dataset.songId));
  expect(ids).toEqual(HOME_TOP);
  await expect(page.locator('.song-row').first().locator('.song-duration')).toHaveText('3:14');
});

test('row opens player route', async ({ page }) => {
  await page.locator('.song-row[data-song-id="maushi"]').click();
  await expect(page).toHaveURL(/#player\/maushi$/);
});

test('double-tap row navigates once', async ({ page }) => {
  const before = await page.evaluate(() => history.length);
  await page.locator('.song-row[data-song-id="shor"]').dblclick();
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => history.length)).toBe(before + 1);
  expect(await page.locator('[data-screen="player"]').count()).toBeLessThanOrEqual(1);
});

test('add button toggles and does not navigate', async ({ page }) => {
  const add = page.locator('.song-row[data-song-id="vaastara"] .add-btn');
  await add.click();
  await expect(add).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.toast')).toHaveText('Added to your library');
  await expect(page).toHaveURL(/#home$/);
  await add.click();
  await expect(add).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.toast')).toHaveText('Removed from your library');
});

test('Explore more goes to search', async ({ page }) => {
  await page.getByRole('button', { name: 'Explore more' }).click();
  await expect(page).toHaveURL(/#search$/);
});

test('search bar goes to search', async ({ page }) => {
  await page.locator('.search-bar').click();
  await expect(page).toHaveURL(/#search$/);
});

test('drawer opens, Regional navigates and closes drawer', async ({ page }) => {
  await page.locator('.menu-btn').click();
  await expect(page.locator('.drawer')).toBeVisible();
  await page.locator('.drawer-item', { hasText: 'Regional' }).click();
  await expect(page).toHaveURL(/#regional$/);
  await expect(page.locator('.drawer')).toHaveCount(0);
  await expect(page.locator('.scrim')).toHaveCount(0);
});

test('drawer Settings shows coming soon and stays', async ({ page }) => {
  await page.locator('.menu-btn').click();
  await page.locator('.drawer-item', { hasText: 'Settings' }).click();
  await expect(page.locator('.toast')).toHaveText('Settings is coming soon');
  await expect(page.locator('.drawer')).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
});

test('browser back closes drawer with no scrim left', async ({ page }) => {
  await page.locator('.menu-btn').click();
  await expect(page.locator('.drawer')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.drawer')).toHaveCount(0);
  await expect(page.locator('.scrim')).toHaveCount(0);
  await expect(page).toHaveURL(/#home$/);
});

test('back from a drawer destination returns home in one press', async ({ page }) => {
  await page.locator('.menu-btn').click();
  await page.locator('.drawer-item', { hasText: 'Communities' }).click();
  await expect(page).toHaveURL(/#communities$/);
  await page.goBack();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator('.drawer')).toHaveCount(0);
});

test('scrim tap closes drawer', async ({ page }) => {
  await page.locator('.menu-btn').click();
  await page.locator('.scrim').click({ position: { x: 390, y: 600 } });
  await expect(page.locator('.drawer')).toHaveCount(0);
});

test('bottom nav chat and profile → coming soon', async ({ page }) => {
  await page.getByRole('button', { name: 'Chat' }).click();
  await expect(page.locator('.toast')).toHaveText('Chat is coming soon');
  await page.getByRole('button', { name: 'Profile' }).click();
  await expect(page.locator('.toast')).toHaveText('Profile is coming soon');
});

test('typos fixed', async ({ page }) => {
  await expect(page.getByText('Top songs voted by listeners')).toBeVisible();
  await expect(page.getByText('listerners')).toHaveCount(0);
  await page.locator('.menu-btn').click();
  await expect(page.locator('.drawer-item', { hasText: 'Regional' })).toBeVisible();
});

test('review fix: ticket + shares library state with song rows', async ({ page }) => {
  await page.locator('.song-row[data-song-id="maushi"] .add-btn').click();
  await page.locator('.song-row[data-song-id="maushi"] .song-main').click();
  await expect(page.locator('#app > .screen:last-child .add-btn--ticket')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#app > .screen:last-child .add-btn--ticket').click();
  await expect(page.locator('.toast')).toHaveText('Removed from your library');
});
