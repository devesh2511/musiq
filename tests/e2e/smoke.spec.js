import { test, expect } from '@playwright/test';

test('boots with no console errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await expect(page).toHaveTitle('musiq');
  await expect(page.locator('#app')).toBeAttached();
  expect(await page.evaluate(() => typeof window.gsap)).toBe('object');
  expect(errors).toEqual([]);
});
