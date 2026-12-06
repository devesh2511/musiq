// Dev helper: screenshot routes for visual review.
// Usage: node tools/shoot.mjs <route> [width] [height] [--motion] [--wait=ms] [--out=name]
// Requires the dev server (npm run serve) on :4173.
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => {
  const [k, v] = a.slice(2).split('='); return [k, v ?? true];
}));
const [route = '', w = '412', h = '917'] = args.filter(a => !a.startsWith('--'));
const width = Number(w), height = Number(h);
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width, height }, deviceScaleFactor: 1,
  isMobile: width < 600, hasTouch: width < 600,
  reducedMotion: flags.motion ? 'no-preference' : 'reduce',
});
const page = await ctx.newPage();
page.on('pageerror', e => console.log('pageerror', e.message));
await page.goto(`http://127.0.0.1:4173/#${route}`);
await page.waitForTimeout(Number(flags.wait || 600));
const out = `.superpowers/shots/${flags.out || (route.replace(/\W+/g, '-') || 'home')}-${width}x${height}.png`;
await page.screenshot({ path: out });
console.log(out);
await browser.close();
