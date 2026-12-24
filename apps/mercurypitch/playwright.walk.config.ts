// ============================================================
// The phone's first screens, walked in the built app
// ============================================================
//
// Run from apps/mercurypitch, after `pnpm build`:
//
//   pnpm walk
//
// It serves `dist` as it is and opens it at a phone's size, for the short walks
// in walk/first-screens.walk.ts. PR Gate runs it over the store contents on
// every pull request that can change the app (pr-gate.yml, "Mercury Pitch
// browser"). MERCURYPITCH_WALK_DIST names another build to walk, and
// MERCURYPITCH_WALK_RESULTS where a failed walk leaves its picture and trace.
//
// scripts/probe-bundle.mjs is the long walk, by hand, before a release: every
// screen measured, on seven phones. This one asks early: do the first screens
// draw, does the app hear a voice, does a song play, and is it scored?

import { defineConfig } from '@playwright/test'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP_ROOT = fileURLToPath(new URL('.', import.meta.url))
const DIST = resolve(APP_ROOT, process.env.MERCURYPITCH_WALK_DIST ?? 'dist')

// A port per checkout, so parallel worktrees never answer for each other.
const port =
  5600 + (createHash('sha256').update(APP_ROOT).digest().readUInt16BE(0) % 400)

/** Chromium's microphone, sung by walk/global-setup.ts before it launches. */
export const VOICE_WAV = join(tmpdir(), `mercurypitch-walk-${port}`, 'sung.wav')

const inCi = process.env.CI !== undefined

export default defineConfig({
  testDir: './walk',
  testMatch: '*.walk.ts',
  globalSetup: './walk/global-setup.ts',
  // Out of the checkout: the app's `prettier --check .` would read them.
  outputDir:
    process.env.MERCURYPITCH_WALK_RESULTS ??
    join(tmpdir(), `mercurypitch-walk-${port}`, 'results'),
  forbidOnly: inCi,
  retries: inCi ? 1 : 0,
  workers: 2,
  fullyParallel: true,
  reporter: 'list',
  timeout: 60_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: 'dark',
    locale: 'en-US',
    permissions: ['microphone'],
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      args: [
        // A `--headed` run lands on the agents workspace, never on the one
        // somebody is looking at.
        '--class=agent-browser',
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
        `--use-file-for-fake-audio-capture=${VOICE_WAV}`,
        '--autoplay-policy=no-user-gesture-required',
        '--mute-audio',
      ],
    },
  },
  webServer: {
    command: `pnpm exec vite preview --host 127.0.0.1 --port ${port} --strictPort --outDir ${JSON.stringify(DIST)}`,
    cwd: APP_ROOT,
    url: `http://127.0.0.1:${port}`,
    // Never a server that is already there: it may hold another build.
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
