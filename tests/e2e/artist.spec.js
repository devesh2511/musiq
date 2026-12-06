import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('/#artist/dizlaw'); });

// Clockwise strokes from 20° to 160° (or back, for negative) around the record's centre,
// on the half of the record that shows beside the photo.
async function spin(page, degrees) {
  const b = await page.locator('.vinyl-disc').boundingBox();
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width / 2 * 0.75;
  const at = d => [cx + r * Math.sin(d * Math.PI / 180), cy - r * Math.cos(d * Math.PI / 180)];
  let left = Math.abs(degrees); const dir = Math.sign(degrees);
  while (left > 0) {
    const sweep = Math.min(140, left), [a, z] = dir > 0 ? [20, 20 + sweep] : [160, 160 - sweep];
    await page.mouse.move(...at(a)); await page.mouse.down();
    for (let k = 1; k <= 14; k++) await page.mouse.move(...at(a + (z - a) * k / 14));
    await page.mouse.up(); left -= sweep;
  }
}
const reveal = page => page.locator('[data-screen="artist"]').getAttribute('data-reveal').then(Number);
const openBio = async page => {
  await page.locator('.artist-photo').click();
  await expect(page.locator('.spin-hint')).toBeVisible();
};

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

test('photo opens bio with the record waiting to be spun; chevron returns', async ({ page }) => {
  await page.locator('.artist-photo').click();
  await expect(page.locator('[data-screen="artist"]')).toHaveClass(/is-bio/);
  await expect(page.locator('.back-btn.chevron')).toBeVisible();
  await expect(page.locator('.spin-hint')).toBeVisible();
  await expect(page.locator('.spin-hint')).toHaveText('Spin the record');
  expect(await reveal(page)).toBe(0);
  await expect(page.locator('.city-stamp')).not.toBeVisible();
  await page.locator('.back-btn.chevron').click();
  await expect(page.locator('[data-screen="artist"]')).not.toHaveClass(/is-bio/);
  await expect(page.locator('.follow-btn')).toBeVisible();
});

test('spinning reveals the card bit by bit', async ({ page }) => {
  await openBio(page);
  await spin(page, 140);
  const first = await reveal(page);
  expect(first).toBeGreaterThanOrEqual(20);
  expect(first).toBeLessThanOrEqual(32);
  await expect(page.locator('.bio-panel')).toBeVisible();
  await expect(page.locator('.spin-hint')).not.toBeVisible();
  await spin(page, -70);
  const second = await reveal(page);
  expect(second).toBeLessThan(first);
  expect(second).toBeGreaterThan(0);
});

test('spinning far enough completes the reveal', async ({ page }) => {
  await openBio(page);
  await spin(page, 470);
  await expect.poll(() => reveal(page)).toBe(100);
  await expect(page.locator('.city-stamp')).toBeVisible();
  await expect(page.locator('.city-stamp')).toHaveText('NAVI MUMBAI');
  await expect(page.locator('.bio-text')).toContainText('Azadi Records');
});

test('back-spin past 0 does not store debt', async ({ page }) => {
  await openBio(page);
  await spin(page, -280);
  await spin(page, 140);
  expect(await reveal(page)).toBeGreaterThan(20);
});

test('reopening the bio starts the reveal from zero', async ({ page }) => {
  await openBio(page);
  await spin(page, 140);
  await page.locator('.back-btn.chevron').click();
  await expect(page.locator('[data-screen="artist"]')).not.toHaveClass(/is-bio/);
  await openBio(page);
  expect(await reveal(page)).toBe(0);
  await expect(page.locator('.city-stamp')).not.toBeVisible();
});

test('keyboard completes the reveal', async ({ page }) => {
  await openBio(page);
  await page.locator('.artist-photo').press('Enter');
  await expect.poll(() => reveal(page)).toBe(100);
  await expect(page.locator('.city-stamp')).toBeVisible();
});

test.describe('small phone', () => {
  test.use({ viewport: { width: 360, height: 640 } });
  test('fits a 360x640 phone', async ({ page }) => {
    await openBio(page);
    await page.locator('.artist-photo').press('Enter');
    await expect(page.locator('.city-stamp')).toBeVisible();
    const disc = await page.locator('.vinyl-disc').boundingBox();
    const phone = await page.locator('#phone').boundingBox();
    expect(disc.x + disc.width).toBeLessThanOrEqual(phone.x + phone.width);
    const text = await page.locator('.bio-text').boundingBox();
    const stamp = await page.locator('.city-stamp-wrap').boundingBox();
    expect(text.y + text.height).toBeLessThanOrEqual(stamp.y + 30);
  });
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
  await openBio(page);
  await page.locator('.artist-photo').press('Enter');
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
