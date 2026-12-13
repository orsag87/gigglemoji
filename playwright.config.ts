import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 3,
  retries: 0,
  reporter: [['list']],
  // LIVE_URL=https://orsag87.github.io/gigglemoji/ runs the same tests against the published site.
  use: { baseURL: process.env.LIVE_URL ?? 'http://localhost:4173/gigglemoji/', trace: 'off', acceptDownloads: true },
  webServer: process.env.LIVE_URL
    ? undefined
    : { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/gigglemoji/', reuseExistingServer: false, timeout: 60_000 },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
    { name: 'ipad', use: { ...devices['iPad (gen 7)'] } },
    { name: 'android', use: { ...devices['Pixel 7'] } },
  ],
});
