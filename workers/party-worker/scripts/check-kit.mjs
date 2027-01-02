// What the party's browser checks share: a headless browser, a TV page with
// the stand-in YouTube player, phones that join, and one line per check.

import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FAKE_YT } from './fake-youtube.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const publicDir = join(workerDir, 'public')
const require = createRequire(import.meta.url)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.mp4': 'video/mp4',
}

export const BASE = process.env.PARTY_BASE || 'http://127.0.0.1:8791'
/** The app's dev server makes its own certificate. */
const CERTIFICATE = { ignoreHTTPSErrors: true }

/** `channel: 'chrome'` for the installed Chrome, which decodes AAC.
 * `executablePath` for a browser of another age. */
export async function launch(channel, args, executablePath) {
  let pw
  try {
    pw = require('playwright')
  } catch {
    pw = require('@playwright/test')
  }
  return pw.chromium.launch({
    headless: true,
    channel,
    args,
    executablePath,
  })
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
  { width, height, query = '', fails, prepare, noYouTube = false, old },
) {
  const context = await browser.newContext({
    viewport: { width, height },
    ...CERTIFICATE,
  })
  if (prepare !== undefined) await context.addInitScript(prepare)
  await old?.(context)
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
  { width = 390, height = 800, fails, prepare, old },
) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    ...CERTIFICATE,
  })
  if (prepare !== undefined) await context.addInitScript(prepare)
  await old?.(context)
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

export function waitScreen(tv, name, timeout = 10000) {
  return tv.waitForFunction(
    (screen) => document.body.className.includes(`screen-${screen}`),
    name,
    { timeout },
  )
}

/** What the TV's queue says: who stands where ('stage', 'called', 'score',
 * 'aside', '1' for the next in line, '2' ...), and the words over the line. */
export const lineUp = (tv) =>
  tv.evaluate(() => {
    // Also while a song has the whole screen, and the queue is out of sight.
    const said = (el) => el?.textContent.replace(/\s+/g, ' ').trim() ?? ''
    const at = {}

    for (const glass of document.querySelectorAll('.q-box[data-at]')) {
      const place = glass.getAttribute('data-at')
      const one = (at[place] ??= { name: '', song: '', digits: '' })
      for (const part of Object.keys(one))
        one[part] += said(glass.querySelector(`:scope .q-${part}`))
    }
    const label = (which) => {
      const el = document.querySelector(`#queue-front .q-label.${which}`)
      return el?.classList.contains('is-on') ? said(el) : ''
    }
    return {
      at,
      now: label('is-now'),
      next: label('is-next'),
      rest: label('is-rest'),
      left: Number((at.called?.digits ?? '').replace('0:', '')),
    }
  })

/** Beside a song: how many of the line the TV shows, how many it counts, and
 * by how much any of it is over the edge, the code or the song's own place. */
export const queueRows = (tv) =>
  tv.evaluate(() => {
    const box = (of) => document.querySelector(of).getBoundingClientRect()
    const songs = [...document.querySelectorAll('.q-box[data-at] .q-song')]
      .filter((song) => /^\d$/.test(song.parentNode.getAttribute('data-at')))
      .map((song) => song.getBoundingClientRect())
    const rest = document.querySelector('.q-label.is-rest')
    const isCounted = rest.classList.contains('is-on')
    const code = box('.side-join')
    return {
      rows: songs.length,
      more: isCounted ? Number(rest.textContent.replace(/\D/g, '')) : 0,
      spill: Math.round(
        Math.max(
          ...songs.map(({ right }) => right - innerWidth * 0.951),
          ...songs.map(({ bottom }) => bottom - code.top),
          isCounted ? rest.getBoundingClientRect().bottom - code.top : -1,
          box('#player-box').right - box('.q-flight.is-song').left,
        ),
      ),
    }
  })

/** A quiet 220 Hz tone as a WAV file. */
export const tone = (seconds, rate = 8000) =>
  wave(seconds, rate, (at) => Math.sin(2 * Math.PI * 220 * at) * 3000)

/** A short beep of `hertz` on every full second, as a WAV file. */
export const beeps = (seconds, hertz, rate = 44100) =>
  wave(seconds, rate, (at) =>
    at % 1 < 0.04 ? Math.sin(2 * Math.PI * hertz * at) * 9000 : 0,
  )

function wave(seconds, rate, levelAt) {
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
  for (let n = 0; n < count; n += 1)
    wav.writeInt16LE(Math.round(levelAt(n / rate)), 44 + n * 2)
  return wav
}

/** Runs in a phone's page: the app's own library there, made up, in the four
 * tables the party reads. `wav` is each song's sound in base64, and `voice`
 * its original singer, if they have one. */
export function writeLibrary({ titles, seconds, wav, voice }) {
  const bytesOf = (base64) =>
    Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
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
        const putStem = (stemType, sound) =>
          write.objectStore('uvrStemBlobs').put({
            id: `${id}-${stemType}`,
            createdAt,
            sessionId: id,
            stemType,
            mimeType: 'audio/wav',
            data: new Blob([bytesOf(sound)], { type: 'audio/wav' }),
          })
        putStem('instrumental', wav)
        if (voice !== undefined) putStem('vocal', voice)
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

/** Loads the real PartyRoom in-process via esbuild so checks need no open port. */
export async function loadPartyRoom() {
  const esbuild = createRequire(require.resolve('vite'))('esbuild')
  const built = await esbuild.build({
    absWorkingDir: workerDir,
    stdin: {
      contents: `export { openRoom, HOST_TOKEN, TV_TOKEN } from './src/testing/fake-room'`,
      resolveDir: workerDir,
      loader: 'ts',
    },
    alias: {
      'cloudflare:workers': join(
        workerDir,
        'src/testing/cloudflare-workers.ts',
      ),
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node22',
    write: false,
    logLevel: 'warning',
  })
  const b64 = Buffer.from(built.outputFiles[0].contents).toString('base64')
  return import(`data:text/javascript;base64,${b64}`)
}

/** Offline in-process PartyRoom peer opener (assets, WS, oEmbed, DataChannel). */
export function createPartyHarness(party, session, sound, titles = {}) {
  const orig = globalThis.fetch
  globalThis.fetch = async (u, init) => {
    const s = typeof u === 'string' ? u : u.url
    if (!s.includes('youtube.com/oembed')) return orig(u, init)
    const k = Object.keys(titles).find((id) => s.includes(id))
    return Response.json(k ? titles[k] : { title: 'Song', author_name: '' })
  }
  const peers = new Map()
  let seq = 0
  const emit = (p, a) =>
    p && !p.isClosed()
      ? p.evaluate((x) => window.__rtcEv?.(...x), a).catch(() => {})
      : null
  const rtcInit = () => {
    const chs = new Map()
    const sdp = (type, id) => ({
      type,
      sdp: `v=0\r\na=c:${id}\r\na=candidate:1 1 udp 1 127.0.0.1 9 typ host\r\n`,
    })
    window.__rtcEv = (ev, id, d) => {
      const c = chs.get(id)
      if (!c) return
      if (ev === 'o' && c.readyState !== 'open')
        ((c.readyState = 'open'), c.onopen?.())
      else if (ev === 'm' && c.readyState === 'open') c.onmessage?.({ data: d })
      else if (ev === 'x' && c.readyState !== 'closed')
        ((c.readyState = 'closed'), c.onclose?.(), chs.delete(id))
    }
    window.RTCPeerConnection = class extends EventTarget {
      createDataChannel(label) {
        return (this._c = {
          label,
          readyState: 'connecting',
          bufferedAmount: 0,
        })
      }
      async createOffer() {
        const id = (this._i = await window.__rtc('o', this._c?.label ?? 'v'))
        if (this._c) {
          this._c.send = (d) => window.__rtc('s', id, [1, d])
          this._c.close = () => window.__rtc('x', id)
          chs.set(id, this._c)
        }
        return sdp('offer', id)
      }
      async setLocalDescription(d) {
        this.localDescription = d
        this.iceGatheringState = 'complete'
        setTimeout(() => this.onicecandidate?.({ candidate: null }), 5)
      }
      async setRemoteDescription(d) {
        const id = /a=c:(\S+)/.exec(d.sdp || '')?.[1]
        if (!id) return
        if (d.type === 'offer') {
          this._i = id
          const c = {
            label: (await window.__rtc('a', id)) || 'v',
            readyState: 'connecting',
            bufferedAmount: 0,
            send: (x) => window.__rtc('s', id, [0, x]),
            close: () => window.__rtc('x', id),
          }
          chs.set(id, c)
          setTimeout(() => this.ondatachannel?.({ channel: c }), 10)
        } else setTimeout(() => window.__rtc('p', id), 15)
      }
      createAnswer = () => Promise.resolve(sdp('answer', this._i))
      getStats = () => Promise.resolve(new Map())
      close = () => (this._i ? window.__rtc('x', this._i) : null)
    }
  }
  return {
    async open(browser, { label, url, name, ctx: opts, prepare, fails }) {
      const ctx = await browser.newContext({ ...opts, ...CERTIFICATE })
      await ctx.addInitScript(rtcInit)
      if (prepare) await ctx.addInitScript(prepare)
      await ctx.route('**/iframe_api', (r) =>
        r.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
      )
      await ctx.route('**/instrumental.m4a', (r) => {
        const m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range ?? '')
        const [a, b] = [Number(m?.[1] ?? 0), Number(m?.[2] || sound.length - 1)]
        return r.fulfill({
          status: 206,
          headers: {
            'Content-Type': 'audio/wav',
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes ${a}-${b}/${sound.length}`,
          },
          body: sound.subarray(a, b + 1),
        })
      })
      await ctx.route('**/vocal.m4a', (r) =>
        r.fulfill({ status: 404, body: '' }),
      )
      await ctx.route('https://party.test/**', (r) => {
        const { pathname: p } = new URL(r.request().url())
        if (p === '/api/party' && r.request().method() === 'POST')
          return r.fulfill({
            contentType: 'application/json',
            body: JSON.stringify(session),
          })
        if (p.startsWith('/api/party/'))
          return r.fulfill({
            contentType: 'application/json',
            body: JSON.stringify({ code: session.code }),
          })
        const rel =
          p === '/tv'
            ? 'party/tv.html'
            : p === '/' || /^\/[PH]\//.test(p)
              ? 'party/index.html'
              : p.replace(/^\//, '')
        const full = join(publicDir, rel)
        return existsSync(full)
          ? r.fulfill({
              contentType: MIME[extname(full)] ?? 'application/octet-stream',
              body: readFileSync(full),
            })
          : r.fulfill({ status: 404, body: '' })
      })
      const page = await ctx.newPage()
      await page.exposeFunction('__rtc', async (op, id, arg) => {
        if (op === 'o') {
          const k = `c${(seq += 1)}`
          return (peers.set(k, { a: page, b: null, l: id }), k)
        }
        const e = peers.get(id)
        if (!e) return null
        if (op === 'a') return ((e.b = page), e.l)
        if (op === 's') return emit(arg[0] ? e.b : e.a, ['m', id, arg[1]])
        if (op === 'x') peers.delete(id)
        const tag = op === 'p' ? 'o' : 'x'
        return Promise.all([emit(e.a, [tag, id]), emit(e.b, [tag, id])])
      })
      page.on('pageerror', (e) => fails.push(`${label}: ${e.message}`))
      await page.routeWebSocket(/\/api\/party\/.*\/ws$/, (ws) => {
        const sock = party.open()
        const [s0, c0] = [sock.send.bind(sock), sock.close.bind(sock)]
        sock.send = (f) => (s0(f), ws.send(f))
        sock.close = (c) => (c0(c), ws.close({ code: c ?? 1000 }))
        ws.onMessage((m) =>
          m === 'ping'
            ? ws.send('pong')
            : void party.room.webSocketMessage(sock, String(m)),
        )
        ws.onClose(() => void party.room.webSocketClose(sock, 1000))
      })
      await page.goto(url)
      if (name) {
        await page.fill('#name-input', name)
        await page.press('#name-input', 'Enter')
        await page.waitForFunction(
          () =>
            document.getElementById('conn-text')?.textContent === 'Connected',
        )
      } else {
        await page.waitForFunction(() =>
          document.getElementById('top')?.className.includes('is-online'),
        )
      }
      return { ctx, page }
    },
  }
}
