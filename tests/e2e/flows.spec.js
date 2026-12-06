import { test, expect } from '@playwright/test';

const top = page => page.locator('#app > .screen:last-child');
const screen = (page, name) => page.locator(`#app > .screen:last-child[data-screen="${name}"]`);

test('full jury walkthrough with no page errors', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('/#home');
  await expect(screen(page, 'home')).toBeVisible();

  // Home → drawer → Regional → Gujarat → pin → card → back ×3 → Home
  await page.locator('.menu-btn').click();
  await page.locator('.drawer-item', { hasText: 'Regional' }).click();
  await expect(screen(page, 'regional')).toBeVisible();
  await top(page).locator('.state-row', { hasText: 'Gujarat' }).click();
  await expect(screen(page, 'map')).toBeVisible();
  await top(page).locator('.pin').first().click();
  await expect(screen(page, 'artist-card')).toBeVisible();
  for (const name of ['map', 'regional', 'home']) {
    await top(page).locator('.back-btn').first().click();
    await expect(screen(page, name)).toBeVisible();
  }

  // search → spin → R&B → Darzi card → header cover → Woh player → share → Alia → Share
  await top(page).locator('.search-bar').click();
  await expect(screen(page, 'search')).toBeVisible();
  await top(page).locator('.spin-btn').click();
  await expect(screen(page, 'genre')).toBeVisible({ timeout: 10_000 });
  await top(page).locator('.pl-card[data-id="alt-rnb-darzi"]').click();
  await expect(screen(page, 'playlist')).toBeVisible();
  await top(page).locator('.pl-header-cover').click();
  await expect(page).toHaveURL(/#player\/woh$/);
  await top(page).locator('.share-btn').click();
  await page.locator('.contact', { hasText: "Alia D'souza" }).click();
  await page.locator('.share-confirm').click();
  await expect(page.locator('.toast')).toHaveText("Shared with Alia D'souza");
  await expect(page.locator('.share-sheet')).toHaveCount(0);

  // pencil → editor → mono filter → back → back
  await top(page).locator('.pencil-btn').click();
  await expect(screen(page, 'editor')).toBeVisible();
  await top(page).locator('.tool[data-tool="filters"]').click();
  await top(page).locator('.filter-thumb[data-filter="mono"]').click();
  await expect.poll(() => top(page).locator('.editor-img').evaluate(e => getComputedStyle(e).filter)).toContain('grayscale');
  await top(page).locator('.back-btn').click();
  await expect(screen(page, 'player')).toBeVisible();
  await top(page).locator('.back-btn').click();
  await expect(screen(page, 'playlist')).toBeVisible();

  // Neelay row via search → artist → bio → chevron → back
  await page.goto('/#search');
  await top(page).locator('.search-input').fill('neelay');
  await top(page).locator('.song-row[data-song-id="neelay"] .song-main').click();
  await expect(page).toHaveURL(/#player\/neelay$/);
  await top(page).locator('.track-artist').click();
  await expect(screen(page, 'artist')).toBeVisible();
  await top(page).locator('.artist-photo').click();
  await expect(top(page)).toHaveClass(/is-bio/);
  await top(page).locator('.back-btn.chevron').click();
  await expect(top(page)).not.toHaveClass(/is-bio/, { timeout: 5_000 });
  await top(page).locator('.back-btn--mint').click();
  await expect(screen(page, 'player')).toBeVisible();

  // drawer → Communities → JOIN → back → drawer → Design & more → Merch
  await page.goto('/#home');
  await expect(screen(page, 'home')).toBeVisible();
  await top(page).locator('.menu-btn').click();
  await page.locator('.drawer-item', { hasText: 'Communities' }).click();
  await expect(screen(page, 'communities')).toBeVisible();
  await top(page).locator('.join-btn').click();
  await expect(top(page).locator('.join-btn')).toHaveText("You're in!");
  await top(page).locator('.back-btn').click();
  await expect(screen(page, 'home')).toBeVisible();
  await top(page).locator('.menu-btn').click();
  await page.locator('.drawer-item', { hasText: 'Design & more' }).click();
  await expect(screen(page, 'design')).toBeVisible();
  await top(page).locator('.chip[data-cat="Merch"]').click();
  await expect(top(page).locator('.design-row')).toHaveCount(2);

  expect(errors).toEqual([]);
});

test.describe('intro', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('intro shows once per session and skips on deep link', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.intro')).toBeVisible();
    await expect(page.locator('.intro-word')).toHaveAttribute('aria-label', 'musiq');
    await expect(page.locator('.intro')).toHaveCount(0, { timeout: 3_000 });
    await expect(screen(page, 'home')).toBeVisible();
    await page.reload();
    await page.waitForTimeout(150);
    await expect(page.locator('.intro')).toHaveCount(0);

    const fresh = await page.context().newPage();
    await fresh.goto('/#search');
    await fresh.waitForTimeout(150);
    await expect(fresh.locator('.intro')).toHaveCount(0);
    await expect(fresh.locator('[data-screen="search"]')).toBeVisible();
  });

  test('intro is dismissed by a tap', async ({ page }) => {
    await page.goto('/#home');
    await expect(page.locator('.intro')).toBeVisible();
    await page.locator('.intro').click();
    await expect(page.locator('.intro')).toHaveCount(0, { timeout: 800 });
  });
});

test('intro is skipped under reduced motion', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForTimeout(150);
  await expect(page.locator('.intro')).toHaveCount(0);
  await ctx.close();
});
