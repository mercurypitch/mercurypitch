// What the party's browser checks share: a headless browser, a TV page with
// the stand-in YouTube player, phones that join, and one line per check.

import { createRequire } from 'node:module'
import { FAKE_YT } from './fake-youtube.mjs'

const require = createRequire(import.meta.url)

export const BASE = process.env.PARTY_BASE || 'http://127.0.0.1:8791'

/** `channel: 'chrome'` for the installed Chrome, which decodes AAC. */
export async function launch(channel) {
  let pw
  try {
    pw = require('playwright')
  } catch {
    pw = require('@playwright/test')
  }
  return pw.chromium.launch({ headless: true, channel })
}

/** Collects the results. `done()` prints the verdict and sets the exit code. */
export function results(label) {
  const fails = []
  return {
    fails,
    check(name, ok, detail) {
      const shown = detail === undefined ? '' : JSON.stringify(detail)
      console.log(ok ? 'ok  ' : 'FAIL', name, shown)
      if (!ok) fails.push(name)
    },
    done() {
      const failed = fails.length > 0
      console.log(
        failed ? `FAILED ${label}: ${fails.join(' | ')}` : `ALL OK ${label}`,
      )
      process.exitCode = failed ? 1 : 0
    },
  }
}

/** Opens the TV page and waits until it has a party. */
export async function openTv(browser, { width, height, query = '', fails }) {
  const context = await browser.newContext({ viewport: { width, height } })
  await context.route('**/iframe_api', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
  )
  const page = await context.newPage()
  page.on('pageerror', (error) => fails.push(`TV error: ${error.message}`))
  await page.goto(`${BASE}/tv${query}`)
  await page.waitForFunction(
    () =>
      localStorage.getItem('mp-party-tv') !== null &&
      document.getElementById('top').className.includes('is-online'),
    null,
    { timeout: 15000 },
  )
  const session = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('mp-party-tv')),
  )
  return { context, page, session }
}

/** A phone of its own that joins the party under a name. */
export async function joinPhone(browser, code, name, { width = 390, fails }) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  page.on('pageerror', (error) => fails.push(`${name} error: ${error.message}`))
  await page.goto(`${BASE}/P/${code}`)
  await page.fill('#name-input', name)
  await page.press('#name-input', 'Enter')
  await page.waitForFunction(
    () => document.getElementById('conn-text').textContent === 'Connected',
    null,
    { timeout: 10000 },
  )
  return { context, page }
}

export function waitScreen(tv, name) {
  return tv.waitForFunction(
    (screen) => document.body.className.includes(`screen-${screen}`),
    name,
    { timeout: 10000 },
  )
}

/** A quiet 220 Hz tone as a WAV file. */
export function tone(seconds, rate = 8000) {
  const count = rate * seconds
  const wav = Buffer.alloc(44 + count * 2)
  wav.write('RIFF', 0)
  wav.writeUInt32LE(36 + count * 2, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(rate, 24)
  wav.writeUInt32LE(rate * 2, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(count * 2, 40)
  for (let n = 0; n < count; n += 1) {
    const level = Math.sin((2 * Math.PI * 220 * n) / rate) * 3000
    wav.writeInt16LE(Math.round(level), 44 + n * 2)
  }
  return wav
}

/** A song file as the app writes it: header, manifest, then the parts. The
 * sound is a tone in a WAV, because Playwright's Chromium can't decode AAC. */
export function songFile(name, seconds) {
  const lines = [2, 6, 10, 14].map(
    (at, n) => `[00:${String(at).padStart(2, '0')}.00]Line ${n + 1} of ${name}`,
  )
  const prep = {
    version: 1,
    lyrics: { text: lines.join('\n'), format: 'lrc', filename: 'made-up.lrc' },
    transcription: null,
    pitchAnalysis: {
      mergedNotes: [],
      pitchHistory: [],
      segmentedNotes: [2, 6, 10, 14].map((at, n) => ({
        midi: 57 + n * 2,
        startSec: at,
        endSec: at + 3,
      })),
    },
    fingerprint: null,
  }
  const parts = [
    ['stem:vocal', Buffer.alloc(2000, 1), 'audio/wav'],
    ['stem:instrumental', tone(seconds, 44100), 'audio/wav'],
    ['prep', Buffer.from(JSON.stringify(prep)), 'application/json'],
  ]
  const manifest = Buffer.from(
    JSON.stringify({
      format: 'mercurypitch-song',
      version: 1,
      song: {
        fileHash: `made-up-${name}`,
        title: `${name}.mp3`,
        durationSec: seconds,
        quality: 'portable-192',
      },
      parts: parts.map(([id, bytes, mime]) => ({
        id,
        bytes: bytes.length,
        sha256: 'unchecked',
        mime,
      })),
    }),
  )
  const head = Buffer.alloc(12)
  head.write('MPSB', 0)
  head.writeUInt32LE(1, 4)
  head.writeUInt32LE(manifest.length, 8)
  return {
    name: `${name}.mpsong`,
    mimeType: 'application/octet-stream',
    buffer: Buffer.concat([head, manifest, ...parts.map((part) => part[1])]),
  }
}
