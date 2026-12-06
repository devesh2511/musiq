import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'off' },
  webServer: { command: 'node tools/serve.mjs 4173', url: 'http://127.0.0.1:4173/index.html', reuseExistingServer: true },
  projects: [
    {
      name: 'mobile',
      testIgnore: /motion\.spec/,
      use: { viewport: { width: 412, height: 917 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', browserName: 'chromium' },
    },
    {
      name: 'desktop',
      testMatch: /(desktop|viewport|flows)\.spec/,
      use: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', browserName: 'chromium' },
    },
    {
      name: 'motion',
      testMatch: /motion\.spec/,
      use: { viewport: { width: 412, height: 917 }, hasTouch: true, reducedMotion: 'no-preference', browserName: 'chromium' },
    },
  ],
});
