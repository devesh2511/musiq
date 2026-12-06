import { test, expect } from '@playwright/test';

const activeLyric = page => page.locator('.lyric').evaluateAll(els => els.findIndex(e => e.classList.contains('is-active')));

// Turn a record by `degrees` (negative = counter-clockwise), starting at 12 o'clock.
async function turn(page, locator, degrees, { release = true } = {}) {
  const b = await locator.boundingBox();
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = Math.min(b.width, b.height) / 2 * 0.8;
  const at = deg => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
  await page.mouse.move(...at(0));
  await page.mouse.down();
  const step = Math.sign(degrees) * 10;
  for (let d = step; Math.abs(d) <= Math.abs(degrees); d += step) await page.mouse.move(...at(d));
  if (release) await page.mouse.up();
}

// Every song opens on its poster; a tap shows the record.
const showRecord = async (page, scope = '') => {
  await page.locator(`${scope} .cover-face--poster`.trim()).click();
  await expect(page.locator(`${scope} .vinyl-label`.trim())).toBeVisible();
};

test.describe('thumb-cover record', () => {
  test('turning maushi record forward advances time and lyric', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await expect(page.locator('.lyric.is-active')).toHaveCount(1);
    const before = await activeLyric(page);
    await turn(page, page.locator('.vinyl-label'), 270);       // 270° = 22.5 s
    await expect(page.locator('.time-current')).toHaveText(/^0:2[23]$/);
    expect(await activeLyric(page)).not.toBe(before);
  });

  test('turning back rewinds', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await turn(page, page.locator('.vinyl-label'), 360);
    await expect(page.locator('.time-current')).toHaveText(/^0:(29|30)$/);
    await turn(page, page.locator('.vinyl-label'), -180);
    await expect(page.locator('.time-current')).toHaveText(/^0:1[45]$/);
  });

  test('cannot rewind past 0', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await turn(page, page.locator('.vinyl-label'), -180);
    await expect(page.locator('.time-current')).toHaveText('0:00');
  });

  test('tap on record does not seek', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await page.locator('.vinyl-label').click();
    await expect(page.locator('.time-current')).toHaveText('0:00');
    await expect(page.locator('.screen-player')).not.toHaveClass(/is-scrubbing/);
  });

  test('a drag on the record does not flip back to the poster', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await turn(page, page.locator('.vinyl-label'), 90);
    await expect(page.locator('.ticket-cover')).toHaveClass(/is-record/);
    await expect(page.locator('.vinyl-label')).toBeVisible();
  });

  test('scrubbing past the end while playing stays on the song', async ({ page }) => {
    await page.goto('/#player/vaastara');                      // 124 s
    await showRecord(page);
    await page.locator('.play-btn').click();
    await turn(page, page.locator('.vinyl-label'), 1800);      // 150 s → clamped
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/#player\/vaastara$/);
    await expect(page.locator('.time-current')).toHaveText(/^2:0[34]$/);
  });
});

test.describe('scrub edge cases', () => {
  test('holding still past the end does not auto-advance', async ({ page }) => {
    await page.goto('/#player/vaastara');                      // 124 s
    await showRecord(page);
    await page.locator('.play-btn').click();
    await turn(page, page.locator('.vinyl-label'), 1800, { release: false });
    await page.waitForTimeout(1800);
    await expect(page).toHaveURL(/#player\/vaastara$/);
    await expect(page.locator('.time-current')).toHaveText('2:03');
    await page.mouse.up();
  });

  test('holding still mid-song keeps the time where the finger left it', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await page.locator('.play-btn').click();
    await turn(page, page.locator('.vinyl-label'), 360, { release: false });
    const held = await page.locator('.time-current').textContent();
    await page.waitForTimeout(2200);
    await expect(page.locator('.time-current')).toHaveText(held);
    await page.mouse.up();
  });

  test('mouse released outside the record does not leave it stuck', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    const b = await page.locator('.vinyl-label').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + 12);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y - 60);       // leave in one move, before the threshold
    await page.mouse.up();
    // hover back over it, with no button pressed
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * 0.4;
    for (let d = 0; d <= 270; d += 10) {
      await page.mouse.move(cx + r * Math.sin(d * Math.PI / 180), cy - r * Math.cos(d * Math.PI / 180));
    }
    await expect(page.locator('.time-current')).toHaveText('0:00');
    await expect(page.locator('.screen-player')).not.toHaveClass(/is-scrubbing/);
  });

  test('next during a held drag does not move the new song', async ({ page }) => {
    await page.goto('/#home');
    await page.locator('.song-row[data-song-id="maushi"]').click();
    const top = sel => page.locator(`#app > .screen:last-child ${sel}`);
    await expect(top('.track-title')).toHaveText('Maushi');
    await showRecord(page, '#app > .screen:last-child');
    await turn(page, top('.vinyl-label'), 360, { release: false });
    await page.evaluate(() => document.querySelector('#app > .screen:last-child .next-btn').click());
    const b = await page.locator('#phone').boundingBox();
    for (let i = 0; i < 10; i++) { await page.mouse.move(b.x + 200 + i * 5, b.y + 300 + i * 8); await page.waitForTimeout(30); }
    await page.mouse.up();
    await expect(page).toHaveURL(/#player\/vaastara$/);
    await expect(top('.time-current')).toHaveText('0:00');
  });

  test('a swipe through the centre of the record does not jump the song', async ({ page }) => {
    await page.goto('/#player/maushi');
    await showRecord(page);
    await turn(page, page.locator('.vinyl-label'), 360);            // park at ~0:30 so a jump either way shows
    const before = await page.locator('.time-current').textContent();
    const b = await page.locator('.vinyl-label').boundingBox();
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    await page.mouse.move(cx - 25, cy + 1);
    await page.mouse.down();
    await page.mouse.move(cx + 25, cy - 1, { steps: 6 });
    await page.mouse.up();
    await expect(page.locator('.time-current')).toHaveText(before);
  });
});

test.describe('large-cover record', () => {
  test('woh record scrubs like the others', async ({ page }) => {
    await page.goto('/#player/woh');
    await showRecord(page);
    await turn(page, page.locator('.vinyl-label'), 360);
    await expect(page.locator('.time-current')).toHaveText(/^0:(29|30)$/);
  });

  test('dragging the woh poster does not seek', async ({ page }) => {
    await page.goto('/#player/woh');
    const b = await page.locator('.cover-face--poster').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + 150, b.y + b.height / 2, { steps: 10 });
    await page.mouse.up();
    await expect(page.locator('.time-current')).toHaveText('0:00');
  });
});

test.describe('hint', () => {
  test('poster hint, then record hint, once per session', async ({ page }) => {
    await page.goto('/#player/maushi');
    await expect(page.locator('.disc-hint')).toBeVisible();
    await expect(page.locator('.disc-hint .disc-hint-long')).toHaveText('Tap the cover to spin the record');
    await page.waitForTimeout(1300);
    await expect(page.locator('.disc-hint')).toHaveCSS('opacity', '1');   // reduced motion still shows it
    await showRecord(page);
    await expect(page.locator('.disc-hint .disc-hint-long')).toHaveText('Spin the record to skip ahead');
    await page.goto('/#player/shor');
    await expect(page.locator('[data-song-id="shor"]')).toBeVisible();
    await expect(page.locator('.disc-hint')).toHaveCount(0);
    await showRecord(page);
    await expect(page.locator('.disc-hint')).toHaveCount(0);
  });

  test('record hint hides on first drag', async ({ page }) => {
    await page.goto('/#player/woh');
    await showRecord(page);
    await expect(page.locator('.disc-hint')).toBeVisible();
    await turn(page, page.locator('.vinyl-label'), 60);
    await expect(page.locator('.disc-hint')).toHaveCount(0);
  });
});
