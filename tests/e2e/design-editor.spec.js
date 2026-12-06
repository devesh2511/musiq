import { test, expect } from '@playwright/test';

const rows = page => page.locator('.design-row');

test('design list shows 7 rows with initials tiles for rows without thumbs', async ({ page }) => {
  await page.goto('/#design');
  await expect(rows(page)).toHaveCount(7);
  await expect(page.locator('.design-row .initials')).toHaveCount(5);
  await expect(page.locator('.design-search')).toHaveAttribute('placeholder', 'Search artist or project');
});

test('chips filter list; tapping active chip clears', async ({ page }) => {
  await page.goto('/#design');
  const merch = page.locator('.chip[data-cat="Merch"]');
  await merch.click();
  await expect(merch).toHaveAttribute('aria-pressed', 'true');
  await expect(rows(page)).toHaveCount(2);
  await expect(page.locator('.design-name')).toHaveText(['Niel Kaiz', 'Neel.wav']);
  await page.locator('.chip[data-cat="Poster"]').click();
  await expect(merch).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.design-name')).toHaveText(['Vanya Noir', 'Rehan Sol']);
  await page.locator('.chip[data-cat="Poster"]').click();
  await expect(rows(page)).toHaveCount(7);
});

test('search filters design list; no matches note', async ({ page }) => {
  await page.goto('/#design');
  await page.locator('.design-search').fill('noo');
  await expect(page.locator('.design-name')).toHaveText(['Noor']);
  await page.locator('.design-search').fill('zzz');
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator('.design-empty')).toHaveText('No matches');
});

test('design row → coming soon', async ({ page }) => {
  await page.goto('/#design');
  await page.locator('.design-row', { hasText: 'Natkhat' }).click();
  await expect(page.locator('.toast')).toHaveText('Natkhat is coming soon');
});

test('editor opens for woh with toolbar of 5 tools', async ({ page }) => {
  await page.goto('/#editor/woh');
  await expect(page.locator('.editor-img')).toBeVisible();
  await expect(page.locator('.tool')).toHaveCount(5);
  const tools = await page.locator('.tool').evaluateAll(els => els.map(e => e.dataset.tool));
  expect(tools).toEqual(['filters', 'pencil', 'text', 'save', 'layout']);
});

test('editor for thumb song or unknown song → home', async ({ page }) => {
  await page.goto('/#editor/maushi');
  await expect(page.locator('[data-screen=home]')).toBeVisible();
  await page.goto('/#editor/nope');
  await expect(page.locator('[data-screen=home]')).toBeVisible();
});

test('filters apply to image and toggle off', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="filters"]').click();
  await expect(page.locator('.filter-thumb')).toHaveCount(3);
  await page.locator('.filter-thumb[data-filter="mono"]').click();
  await expect.poll(() => page.locator('.editor-img').evaluate(e => getComputedStyle(e).filter)).toContain('grayscale');
  await page.locator('.filter-thumb[data-filter="mono"]').click();
  await expect.poll(() => page.locator('.editor-img').evaluate(e => getComputedStyle(e).filter)).toBe('none');
});

test('pencil draws on canvas', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="pencil"]').click();
  await expect(page.locator('.tool[data-tool="pencil"]')).toHaveAttribute('aria-pressed', 'true');
  const box = await page.locator('.draw-layer').boundingBox();
  await page.mouse.move(box.x + 50, box.y + 50);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 120, { steps: 8 });
  await page.mouse.move(box.x + 200, box.y + 60, { steps: 8 });
  await page.mouse.up();
  const inked = await page.locator('.draw-layer').evaluate(c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
    return n;
  });
  expect(inked).toBeGreaterThan(100);
});

test('text tool adds draggable label', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="text"]').click();
  const layer = page.locator('.text-layer');
  await expect(layer).toHaveText('musiq');
  await expect(layer).toHaveAttribute('contenteditable', 'true');
  const before = await layer.boundingBox();
  await page.mouse.move(before.x + 10, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + 70, before.y + before.height / 2 + 60, { steps: 6 });
  await page.mouse.up();
  const after = await layer.boundingBox();
  expect(after.x - before.x).toBeGreaterThan(30);
  expect(after.y - before.y).toBeGreaterThan(30);
});

test('save toasts; layout coming soon', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="save"]').click();
  await expect(page.locator('.toast')).toHaveText('Saved to your designs');
  await page.locator('.tool[data-tool="layout"]').click();
  await expect(page.locator('.toast')).toHaveText('Layouts is coming soon');
});

test('review fix: pencil offers mint, white and magenta pens', async ({ page }) => {
  await page.goto('/#editor/woh');
  await page.locator('.tool[data-tool="pencil"]').click();
  await expect(page.locator('.pen-swatch')).toHaveCount(3);
  await page.locator('.pen-swatch[data-color="magenta"]').click();
  await expect(page.locator('.pen-swatch[data-color="magenta"]')).toHaveAttribute('aria-pressed', 'true');
  const box = await page.locator('.draw-layer').boundingBox();
  await page.mouse.move(box.x + 40, box.y + 40); await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 100, { steps: 10 }); await page.mouse.up();
  const rgb = await page.locator('.draw-layer').evaluate(c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let best = 0, at = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > best) { best = d[i]; at = i - 3; }
    return [d[at], d[at + 1], d[at + 2]];
  });
  expect(rgb[0]).toBeGreaterThan(150); expect(rgb[1]).toBeLessThan(80); expect(rgb[2]).toBeGreaterThan(150);
});
