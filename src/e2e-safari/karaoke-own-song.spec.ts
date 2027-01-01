// ============================================================
// Safari's engine splits a song on the device, under the site's own rules
// ============================================================
//
// From 24 June 2026 to 1 January 2027 no song could be split on an iPhone: our
// security rules refused a script that only a browser without `credentialless`
// isolation loads from the storage host. Every other browser test runs in
// Chromium, on a server that sends no rules, and saw nothing. So this one runs
// the built site in WebKit, with the headers of dist/_headers.
//
// The model and the song are made up. The engine's own files are the real
// ones, answered here as the storage host would.

import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { madeUpSong, modelThatChangesNothing } from './splitter-stand-in'

const ENGINE_FILES = 'node_modules/onnxruntime-web/dist/'
const FROM_ANYWHERE = { 'access-control-allow-origin': '*' }

test('a song is split on the device and lands in the library', async ({
  page,
}) => {
  const refused: string[] = []
  page.on('console', (line) => {
    if (/Refused to|Content Security Policy/u.test(line.text()))
      refused.push(line.text())
  })
  // Whichever build this runs on, nothing here reaches a real server.
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.route('**/*.onnx', (route) =>
    route.fulfill({
      body: modelThatChangesNothing(),
      contentType: 'application/octet-stream',
      headers: FROM_ANYWHERE,
    }),
  )
  await page.route(/\/ort-wasm[^/]*\.(mjs|wasm)$/u, async (route) => {
    const file = basename(new URL(route.request().url()).pathname)
    await route.fulfill({
      body: await readFile(`${ENGINE_FILES}${file}`),
      contentType: file.endsWith('.wasm')
        ? 'application/wasm'
        : 'text/javascript',
      headers: FROM_ANYWHERE,
    })
  })

  await page.goto('/karaoke-night')
  // What makes Safari different here. Were this to change, the test would no
  // longer walk the way an iPhone does.
  expect(await page.evaluate(() => globalThis.crossOriginIsolated)).toBe(false)

  await page.locator('.kn-file-input').setInputFiles({
    name: 'Made up.wav',
    mimeType: 'audio/wav',
    buffer: madeUpSong(),
  })
  await expect(
    page.locator('.kn-library-title', { hasText: 'Made up' }),
  ).toBeVisible({ timeout: 60_000 })
  await expect(page.locator('.kn-error')).toHaveCount(0)
  expect(refused.filter((line) => /ort-wasm|\.onnx/u.test(line))).toEqual([])
})
