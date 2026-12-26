// What the party's browser checks share: a headless browser, a TV page with
// the stand-in YouTube player, phones that join, and one line per check.

import { createRequire } from 'node:module'
import { FAKE_YT } from './fake-youtube.mjs'

const require = createRequire(import.meta.url)

export const BASE = process.env.PARTY_BASE || 'http://127.0.0.1:8791'
/** The app's dev server makes its own certificate. */
const CERTIFICATE = { ignoreHTTPSErrors: true }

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

/** Opens the TV page and waits until it has a party. `noYouTube`: its script
 * doesn't load, as behind a filter. */
export async function openTv(
  browser,
  { width, height, query = '', fails, prepare, noYouTube = false },
) {
  const context = await browser.newContext({
    viewport: { width, height },
    ...CERTIFICATE,
  })
  if (prepare !== undefined) await context.addInitScript(prepare)
  await context.route('**/iframe_api', (route) =>
    noYouTube
      ? route.abort()
      : route.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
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

/** Puts a page behind another one ('hidden') or in front again ('visible'), as
 * far as the page can tell. */
export const turnPage = (page, state) =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      value,
      configurable: true,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)

/** A phone of its own that joins the party under a name. `prepare` runs in the
 * page before its own scripts. */
export async function joinPhone(
  browser,
  code,
  name,
  { width = 390, fails, prepare },
) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    ...CERTIFICATE,
  })
  if (prepare !== undefined) await context.addInitScript(prepare)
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

/** Runs in a phone's page: the app's own library there, made up, in the four
 * tables the party reads. `wav` is each song's sound in base64. */
export function writeLibrary({ titles, seconds, wav }) {
  const bytes = Uint8Array.from(atob(wav), (c) => c.charCodeAt(0))
  const at = [2, 6, 10, 14]
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MercuryPitchDB', 160)
    request.onerror = () => reject(request.error)
    request.onupgradeneeded = () => {
      const db = request.result
      const store = (name) => db.createObjectStore(name, { keyPath: 'id' })
      store('uvrSessions')
      const stems = store('uvrStemBlobs')
      const kind = ['sessionId', 'stemType']
      stems.createIndex('[sessionId+stemType]', kind)
      store('uvrSessionLyrics').createIndex('sessionId', 'sessionId')
      store('offlinePitchAnalysis').createIndex('fileHash', 'fileHash')
    }
    request.onsuccess = () => {
      const db = request.result
      const write = db.transaction([...db.objectStoreNames], 'readwrite')
      const createdAt = new Date(0).toISOString()
      titles.forEach((title, n) => {
        const id = `made-up-session-${n}`
        const put = (name, row) =>
          write.objectStore(name).put({ id, createdAt, ...row })
        put('uvrSessions', {
          appSessionId: id,
          status: 'completed',
          fileHash: `made-up-fingerprint-${n}`,
          originalFileName: `${title}.mp3`,
          appCreatedAt: 1000 - n,
          stemMetaJson: JSON.stringify({ instrumental: { duration: seconds } }),
        })
        put('uvrStemBlobs', {
          sessionId: id,
          stemType: 'instrumental',
          mimeType: 'audio/wav',
          data: new Blob([bytes], { type: 'audio/wav' }),
        })
        put('offlinePitchAnalysis', {
          fileHash: `session:${id}`,
          analysisResultsJson: '[]',
          lrcLinesJson: '[]',
          segmentedNotesJson: JSON.stringify(
            at.map((startSec, k) => ({
              midi: 57 + k * 2,
              startSec,
              endSec: startSec + 3,
            })),
          ),
        })
        // The second song was never given any words.
        if (n === 1) return
        put('uvrSessionLyrics', {
          sessionId: id,
          format: 'lrc',
          filename: 'made-up.lrc',
          text: at
            .map(
              (sec, k) =>
                `[00:${String(sec).padStart(2, '0')}.00]Line ${k + 1} of ${title}`,
            )
            .join('\n'),
        })
      })
      write.oncomplete = () => {
        db.close()
        resolve(undefined)
      }
      write.onerror = () => reject(write.error)
    }
  })
}

/** What songFile's song is sung to: two notes to a line. */
export const SONG_FILE_NOTES = [2, 3.5, 6, 7.5, 10, 11.5, 14, 15.5].map(
  (at, n) => ({ t0: at, t1: at + 1.4, midi: 57 + n }),
)

/** In a phone's page, before its own scripts (joinPhone's `prepare`): a
 * microphone that hears an oscillator, and window.sing() to have it sing a
 * song's notes, `behind` seconds late and `off` semitones off. */
export function standInMic() {
  window.tracks = []
  navigator.mediaDevices.getUserMedia = async () => {
    const sound = new AudioContext()
    const voice = sound.createOscillator()
    const loudness = sound.createGain()
    const microphone = sound.createMediaStreamDestination()
    voice.type = 'triangle'
    loudness.gain.value = 0
    voice.connect(loudness).connect(microphone)
    voice.start()
    window.tracks.push(...microphone.stream.getTracks())
    window.sing = ({ notes, position, at, behind, off }) => {
      const start =
        sound.currentTime + (at - Date.now()) / 1000 - position + behind
      loudness.gain.cancelScheduledValues(0)
      voice.frequency.cancelScheduledValues(0)
      for (const { t0, t1, midi } of notes) {
        if (start + t0 < sound.currentTime) continue
        const hertz = 440 * 2 ** ((midi + off - 69) / 12)
        voice.frequency.setValueAtTime(hertz, start + t0)
        loudness.gain.setValueAtTime(0.3, start + t0)
        loudness.gain.setValueAtTime(0, start + t1)
      }
    }
    return microphone.stream
  }
}

/** Waits until a phone says that the TV hears it. */
export function micOn(phone) {
  return phone.waitForFunction(
    () => /Mic on/.test(document.querySelector('.mic')?.textContent ?? ''),
    null,
    { timeout: 20000 },
  )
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
      segmentedNotes: SONG_FILE_NOTES.map(({ t0, t1, midi }) => ({
        midi,
        startSec: t0,
        endSec: t1,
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
