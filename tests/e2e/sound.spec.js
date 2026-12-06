import { test, expect } from '@playwright/test';

test('mute persists across reload', async ({ page }) => {
  await page.goto('/#home');
  const toggle = page.locator('#sound-toggle');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('#sound-toggle')).toHaveAttribute('aria-pressed', 'true');
});

test('muted play still advances clock', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#home');
  await page.locator('#sound-toggle').click();
  await page.evaluate(() => { window.__musiq.setQueue(['neelay'], 0); window.__musiq.toggle(); });
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__musiq.elapsed())).toBeGreaterThan(1);
  await expect(page.locator('#sound-toggle')).toHaveClass(/is-playing/);
  expect(errors).toEqual([]);
});

test('unmuted play runs the beat engine without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/#home');
  await page.locator('#sound-toggle').click();   // gesture
  await page.locator('#sound-toggle').click();   // unmute again
  await page.evaluate(() => { window.__musiq.setQueue(['woh'], 0); window.__musiq.toggle(); });
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.__musiq.engineRunning())).toBe(true);
  await page.evaluate(() => window.__musiq.toggle());
  expect(await page.evaluate(() => window.__musiq.engineRunning())).toBe(false);
  expect(errors).toEqual([]);
});
