import { test, expect } from '@playwright/test';

async function phoneBox(page) {
  return page.locator('#phone').boundingBox();
}

test('phone fits viewport', async ({ page }, info) => {
  await page.goto('/');
  const vp = page.viewportSize();
  const box = await phoneBox(page);
  if (vp.width < 600) {
    expect(Math.round(box.width)).toBe(vp.width);
    expect(Math.round(box.height)).toBe(vp.height);
  } else {
    expect(box.height).toBeLessThanOrEqual(vp.height);
    const left = box.x, right = vp.width - (box.x + box.width);
    expect(Math.abs(left - right)).toBeLessThan(4);
  }
});

test('projector laptop 1366x650 shows whole phone', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto('/');
  const box = await phoneBox(page);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(650);
});

test('small phone 360x640 fills the screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  const box = await phoneBox(page);
  expect(Math.round(box.width)).toBe(360);
  expect(Math.round(box.height)).toBe(640);
});
