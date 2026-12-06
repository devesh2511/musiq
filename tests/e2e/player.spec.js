import { test, expect } from '@playwright/test';

test('deep link renders song', async ({ page }) => {
  await page.goto('/#player/neelay');
  await expect(page.locator('.track-title')).toHaveText('Neelay');
  await expect(page.locator('.ticket-artist')).toHaveText('DIZLAW');
  await expect(page.locator('.time-total')).toHaveText('2:49');
  await expect(page.locator('.time-current')).toHaveText('0:00');
});

test('unknown song id → home', async ({ page }) => {
  await page.goto('/#player/nope');
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});

test('play advances time and lyric', async ({ page }) => {
  await page.goto('/#player/woh');
  await page.locator('.play-btn').click();
  await expect(page.locator('.play-btn')).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(4500);
  await expect(page.locator('.time-current')).not.toHaveText('0:00');
  const idx = await page.locator('.lyric').evaluateAll(els => els.findIndex(e => e.classList.contains('is-active')));
  expect(idx).toBeGreaterThanOrEqual(3);   // starts on line 2 (design), advances every 4s
});

test('muted play still advances', async ({ page }) => {
  await page.goto('/#player/woh');
  await page.locator('#sound-toggle').click();
  await page.locator('.play-btn').click();
  await page.waitForTimeout(1600);
  await expect(page.locator('.time-current')).not.toHaveText('0:00');
});

test('every song opens on the poster', async ({ page }) => {
  for (const id of ['maushi', 'woh']) {
    await page.goto(`/#player/${id}`);
    const screen = page.locator(`[data-song-id="${id}"]`);
    await expect(screen.locator('.cover-face--poster')).toBeVisible();
    await expect(screen.locator('.cover-face--poster')).toHaveAttribute('aria-label', 'Show record');
    await expect(screen.locator('.vinyl-label')).toBeHidden();
  }
  await page.goto('/#player/neelay');
  await expect(page.locator('[data-song-id="neelay"] .ticket-cover')).toHaveClass(/is-hires/);
  await page.goto('/#player/maushi');
  await expect(page.locator('[data-song-id="maushi"] .cover-face--poster img.cover-img')).toBeVisible();
  await expect(page.locator('[data-song-id="maushi"] .ticket-cover')).not.toHaveClass(/is-hires/);
});

test('tapping poster shows the record, tapping record shows the poster', async ({ page }) => {
  await page.goto('/#player/maushi');
  const poster = page.locator('.cover-face--poster');
  await poster.click();
  await expect(page.locator('.vinyl-label')).toBeVisible();
  await expect(page.locator('.vinyl-label')).toHaveAttribute('aria-label', 'Show poster');
  await expect(poster).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.vinyl-label').click();
  await expect(poster).toBeVisible();
  await expect(poster).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.time-current')).toHaveText('0:00');
});

test('touch: tapping the record goes back to the poster and stays there', async ({ page }) => {
  await page.goto('/#player/maushi');
  await page.locator('.cover-face--poster').tap();
  await expect(page.locator('.vinyl-label')).toBeVisible();
  await page.locator('.vinyl-label').tap();
  await page.waitForTimeout(400);
  await expect(page.locator('.ticket-cover')).not.toHaveClass(/is-record/);
  await expect(page.locator('.cover-face--poster')).toBeVisible();
});

test('keyboard: Enter on the record goes back to the poster', async ({ page }) => {
  await page.goto('/#player/maushi');
  await page.locator('.cover-face--poster').click();
  await expect(page.locator('.vinyl-label')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.cover-face--poster')).toBeVisible();
  await expect(page.locator('.cover-face--poster')).toBeFocused();
});

test('pencil: woh → editor route', async ({ page }) => {
  await page.goto('/#player/woh');
  await page.locator('.pencil-btn').click();
  await expect(page).toHaveURL(/#editor\/woh$/);
});

test('pencil: maushi → coming soon', async ({ page }) => {
  await page.goto('/#player/maushi');
  await page.locator('.pencil-btn').click();
  await expect(page.locator('.toast')).toHaveText('Editing this cover is coming soon');
  await expect(page).toHaveURL(/#player\/maushi$/);
});

test('artist tap: neelay → artist profile; woh → coming soon', async ({ page }) => {
  await page.goto('/#player/neelay');
  await page.locator('.track-artist').click();
  await expect(page).toHaveURL(/#artist\/dizlaw$/);
  await page.goto('/#player/woh');
  await page.locator('.track-artist').click();
  await expect(page.locator('.toast')).toHaveText("Darzi's profile is coming soon");
});

test('next from home queue goes to following song', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('.song-row[data-song-id="maushi"]').click();
  const top = sel => page.locator(`#app > .screen:last-child ${sel}`);
  await expect(top('.track-title')).toHaveText('Maushi');
  await top('.next-btn').click();
  await expect(page).toHaveURL(/#player\/vaastara$/);
  await expect(top('.track-title')).toHaveText('Vaastara');
  await top('.prev-btn').click();
  await expect(page).toHaveURL(/#player\/maushi$/);
});

test('back returns to the previous screen', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('.song-row[data-song-id="shor"]').click();
  await expect(page.locator('[data-screen="player"]')).toBeVisible();
  await page.locator('.player-topbar .back-btn').click();
  await expect(page).toHaveURL(/#home$/);
});

test('share opens the share sheet', async ({ page }) => {
  await page.goto('/#player/woh');
  await page.locator('.share-btn').click();
  await expect(page.locator('.toast, .share-sheet').first()).toBeVisible();
});

test('controls visible on small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/#player/woh');
  const box = await page.locator('.play-btn').boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(640);
  const prev = await page.locator('.prev-btn').boundingBox();
  expect(prev.y + prev.height).toBeLessThanOrEqual(640);
});
