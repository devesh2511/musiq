import { test, expect } from '@playwright/test';

test('h() applies CSS custom properties: pen swatches show their colour', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="pencil"]').click();
  const pen = await page.locator('.pen-swatch[data-color="magenta"]').evaluate(e => e.style.getPropertyValue('--pen'));
  expect(pen.toUpperCase()).toBe('#D600C7');
  const box = await page.locator('.pen-swatch').first().boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
});

test('editor undo removes the last stroke', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="pencil"]').click();
  const undo = page.locator('.pen-undo');
  await expect(undo).toBeDisabled();
  const b = await page.locator('.draw-layer').boundingBox();
  await page.mouse.move(b.x + 50, b.y + 50); await page.mouse.down();
  await page.mouse.move(b.x + 150, b.y + 120, { steps: 6 }); await page.mouse.up();
  const ink = () => page.locator('.draw-layer').evaluate(c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n;
  });
  expect(await ink()).toBeGreaterThan(0);
  await expect(undo).toBeEnabled();
  await undo.click();
  expect(await ink()).toBe(0);
  await expect(undo).toBeDisabled();
});

test('bio record can be spun from the photo, which covers half of it', async ({ page }) => {
  await page.goto('/#artist/dizlaw');
  await page.locator('.artist-photo').click();
  await expect(page.locator('.spin-hint')).toBeVisible();
  const v = await page.locator('.vinyl-disc').boundingBox();
  const cx = v.x + v.width / 2, cy = v.y + v.height / 2, r = v.width / 2 * 0.8;
  const at = d => [cx + r * Math.sin(d * Math.PI / 180), cy - r * Math.cos(d * Math.PI / 180)];
  // 200° → 320°: the record's lower-left and left edge, under the photo.
  await page.mouse.move(...at(200)); await page.mouse.down();
  for (let k = 1; k <= 14; k++) await page.mouse.move(...at(200 + 120 * k / 14));
  await page.mouse.up();
  const reveal = Number(await page.locator('[data-screen="artist"]').getAttribute('data-reveal'));
  expect(reveal).toBeGreaterThan(20);
  await expect(page.locator('.city-stamp')).not.toBeVisible();   // the drag did not count as a tap
});

test('Esc closes the drawer', async ({ page }) => {
  await page.goto('/#home');
  await page.locator('.menu-btn, [aria-label="Menu"], [aria-label="Open menu"]').first().click();
  await expect(page.locator('.drawer')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.drawer')).toHaveCount(0);
  await expect(page.locator('[data-screen="home"]')).toBeVisible();
});

test('playlist caption keeps "& more" together', async ({ page }) => {
  await page.goto('/#playlist/alt-rnb-darzi');
  const text = await page.locator('.pl-caption').evaluate(e => e.textContent);
  expect(text).toContain('& more');
});

test('touch: a drag on the photo whose click arrives late does not finish the reveal', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'uses CDP touch input');
  await page.goto('/#artist/dizlaw');
  await page.locator('.artist-photo').click();
  await expect(page.locator('.spin-hint')).toBeVisible();
  const v = await page.locator('.vinyl-disc').boundingBox();
  const cx = v.x + v.width / 2, cy = v.y + v.height / 2, r = v.width / 2 * 0.8;
  const at = d => ({ x: cx + r * Math.sin(d * Math.PI / 180), y: cy - r * Math.cos(d * Math.PI / 180) });
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [at(d)] });
  await touch('touchStart', 200);                       // lower-left of the record, under the photo
  for (let k = 1; k <= 12; k++) await touch('touchMove', 200 + 8 * k);
  await touch('touchEnd', 296);
  const reveal = () => page.locator('[data-screen="artist"]').getAttribute('data-reveal').then(Number);
  const after = await reveal();
  expect(after).toBeGreaterThan(0);
  await page.waitForTimeout(60);
  await page.locator('.artist-photo').evaluate(e => e.click());   // a click that trails the drag in a later task
  expect(await reveal()).toBe(after);
});
