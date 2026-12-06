import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#player/woh');
  await page.locator('.share-btn').click();
  await expect(page.locator('.share-sheet')).toBeVisible();
});

test('share flow selects and confirms', async ({ page }) => {
  const confirm = page.locator('.share-confirm');
  await expect(confirm).toBeDisabled();
  await page.locator('.contact', { hasText: "Alia D'souza" }).click();
  await expect(page.locator('.contact', { hasText: "Alia D'souza" })).toHaveAttribute('aria-selected', 'true');
  await expect(confirm).toBeEnabled();
  await expect(confirm).toHaveClass(/btn-mint/);
  await confirm.click();
  await expect(page.locator('.toast')).toHaveText("Shared with Alia D'souza");
  await expect(page.locator('.share-sheet')).toHaveCount(0);
  await expect(page).toHaveURL(/#player\/woh$/);
});

test('single select moves the selection', async ({ page }) => {
  await page.locator('.contact', { hasText: 'Soham' }).click();
  await page.locator('.contact', { hasText: 'Rohan' }).click();
  await expect(page.locator('.contact[aria-selected="true"]')).toHaveCount(1);
  await expect(page.locator('.contact[aria-selected="true"]')).toContainText('Rohan');
});

test('search filters and shows empty state', async ({ page }) => {
  await page.locator('.share-search').fill('ali');
  await expect(page.locator('.contact')).toHaveCount(1);
  await page.locator('.share-search').fill('zz');
  await expect(page.locator('.share-empty')).toBeVisible();
  await expect(page.locator('.share-empty')).toHaveText('No matches');
});

test('back button closes sheet without leaving player and no scrim remains', async ({ page }) => {
  await page.goBack();
  await expect(page.locator('.share-sheet')).toHaveCount(0);
  await expect(page.locator('.scrim')).toHaveCount(0);
  await expect(page).toHaveURL(/#player\/woh$/);
  await expect(page.locator('[data-screen="player"]')).toBeVisible();
});

test('scrim tap closes the sheet', async ({ page }) => {
  await page.locator('.scrim').click({ position: { x: 200, y: 60 } });
  await expect(page.locator('.share-sheet')).toHaveCount(0);
  await expect(page).toHaveURL(/#player\/woh$/);
});
