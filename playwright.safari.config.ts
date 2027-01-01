// ── Safari's engine on the built site, with the site's own headers ───
//
// Apart from playwright.config.ts for its server: `serve dist` sends no
// headers, and this suite is about what the site's security rules let through
// in WebKit. It tests the same `dist`, so `pnpm run build:e2e` comes first.

import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.VITE_E2E_SAFARI_PORT ?? 3005)

export default defineConfig({
  testDir: './src/e2e-safari',
  forbidOnly: process.env.CI !== undefined,
  retries: process.env.CI !== undefined ? 2 : 0,
  reporter: [['list']],
  timeout: 90_000,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
    // A service worker would answer for the page before the test's own routes.
    serviceWorkers: 'block',
    // As in playwright.config.ts: no cookie question, and English words.
    timezoneId: 'UTC',
    locale: 'en-US',
  },
  projects: [{ name: 'webkit', use: { ...devices['iPhone 13'] } }],
  webServer: {
    command: `node scripts/serve-dist-with-rules.mjs dist ${port}`,
    url: `http://localhost:${port}/karaoke-night`,
    reuseExistingServer: false,
    timeout: 20_000,
  },
})
