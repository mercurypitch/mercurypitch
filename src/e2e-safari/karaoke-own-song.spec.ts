// ============================================================
// Safari's engine splits a song on the device, under the site's own rules
// ============================================================
//
// From 24 June 2026 to 1 January 2027 no song could be split in Safari: our
// security rules refused a script that only a browser without `credentialless`
// isolation loads from the storage host. Every other browser test runs in
// Chromium, on a server that sends no rules, and saw nothing. So this one runs
// the built site in WebKit, with the headers of dist/_headers.
//
// The model and the song are made up. The engine is the real one, from the
// built site itself.
//
// On an iPhone or iPad the page doesn't try (splits-here.ts): it says so the
// moment a song is picked, and asks for none of those files.

import type { Page } from '@playwright/test'
import { devices, expect, test } from '@playwright/test'
import { madeUpSong, modelThatChangesNothing } from './splitter-stand-in'

const FROM_ANYWHERE = { 'access-control-allow-origin': '*' }

const pickSong = async (page: Page): Promise<void> => {
  await page.locator('.kn-file-input').setInputFiles({
    name: 'Made up.wav',
    mimeType: 'audio/wav',
    buffer: madeUpSong(),
  })
}

const { defaultBrowserType: _mac, ...MAC } = devices['Desktop Safari']
test.describe('on a Mac', () => {
  test.use(MAC)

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
    const engine: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('ort-wasm')) engine.push(request.url())
    })

    await page.goto('/karaoke-night')
    // What makes Safari different here. Were this to change, the test would no
    // longer walk the way Safari does.
    expect(await page.evaluate(() => globalThis.crossOriginIsolated)).toBe(
      false,
    )

    await pickSong(page)
    await expect(
      page.locator('.kn-library-title', { hasText: 'Made up' }),
    ).toBeVisible({ timeout: 60_000 })
    await expect(page.locator('.kn-error')).toHaveCount(0)
    expect(refused.filter((line) => /ort-wasm|\.onnx/u.test(line))).toEqual([])
    // The full engine takes gigabytes in Safari (splitter-engine.ts), and no
    // limit ends a page here. So what is checked is that it never comes.
    expect(engine.map((url) => new URL(url).hostname)).toEqual(['localhost'])
    expect(engine[0]).not.toMatch(/jsep|asyncify/u)
  })
})

test('an iPhone says so at once, and loads neither engine nor model', async ({
  page,
}) => {
  const asked: string[] = []
  page.on('request', (request) => {
    if (/ort-wasm|\.onnx|vocal-separator/u.test(request.url()))
      asked.push(request.url())
  })
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.goto('/karaoke-night')
  await page.locator('.kn-file-input').waitFor({ state: 'attached' })
  await pickSong(page)
  await expect(page.getByTestId('song-needs-server')).toContainText(
    'more memory than an iPhone gives a web page',
  )
  await expect(page.getByText('Made up.wav')).toBeVisible()
  await expect(page.locator('.kn-error')).toHaveCount(0)
  // Nothing floats over the card's words.
  await expect(page.getByTestId('voice-control-pill')).toHaveCSS(
    'position',
    'static',
  )
  await expect(page.getByTestId('tour-chip')).toHaveCount(0)
  expect(asked).toEqual([])
})
