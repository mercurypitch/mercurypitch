// ============================================================
// Import a song, walked against the built bundle (plan S8, Stage 2)
// ============================================================
//
// A build that imports songs (Cloud's row of store-contents.mjs, on in
// every build today) is walked through one import, end to end, on each
// upright frame, the way a singer meets it:
//
//   - the library opens on Import, and says where imported songs go;
//   - Import opens the phone's picker inside the tap (several songs at once),
//     and a song that passes the checks is asked about once: what it uses,
//     where it goes, how long to keep the app open. Asking is what gives the
//     phone its identity, so the songs left are only known from then on;
//   - Separate puts it in the queue, whose row says each thing it waits for:
//     Sending with the keep-open line, a studio slot, Separating with its
//     bar (and the room's song line says so too), Saving to this phone;
//   - the song arrives as yours, marked new, and plays in the room from the
//     stems saved on the phone: streamed, never decoded whole, and then
//     again with AudioDecoder taken away, decoded whole as a stem under the
//     guard may be. The stems are MP3 as the deployed handler writes them
//     (owner, 28 Sep: no new RunPod image), made from a take in the
//     repository;
//   - the app starts again (closed and opened over the same storage):
//     the room opens on the song, the library still lists it, and it plays
//     from the stems on the phone;
//   - the room's options and Settings count the songs; Restore purchase
//     and Subscribe fail closed, since no store is there yet (owner, 27 Sep);
//   - the song's own menu removes it from this phone;
//   - with no songs and no subscription, Import is the Cloud offer (paywall
//     B v2, S7b §4), with the free account under Subscribe.
//
// NO REAL HOST IS REACHED. The db-worker and the separation host the build
// names (api-base.mjs) are answered here by a stand-in that keeps the little
// state an import needs: the songs left, one job and its phase. What the
// stand-in does not answer is refused: the separation host's at the network,
// as the rest of the probe refuses it, and the db-worker's with a 503. One
// request to the db-worker with no answer makes the app leave it alone for a
// while (src/db/api-reachability.ts), and then the songs left are never
// asked for and Import opens no picker. The walk holds the upload and the
// stems open while it reads the rows that only exist while they are in
// flight.
//
// Nothing scrolls sideways on any surface it opens (readSideways).

import { Buffer } from 'node:buffer'
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readEnvFiles, resolveApiBase, resolveUvrOrigin } from '../api-base.mjs'
import { resolveContents } from '../store-contents.mjs'
import { cueReady, readSideways, readStage } from './probe-karaoke.mjs'
import { LANDSCAPE_INSET_FRAMES } from './probe-landscape.mjs'

const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Whether the bundle imports songs, and the two hosts it would reach, from
 * the switches the build read (api-base.mjs, store-contents.mjs), as
 * assert-bundle.mjs reads them. assert-bundle proves the bundle says the
 * same.
 */
export function importTarget(processEnv = process.env) {
  const api = resolveApiBase(readEnvFiles(APP_DIR, 'production'), processEnv)
  const { switches } = resolveContents(api, processEnv)
  return {
    importing: switches.KARAOKE_IMPORT,
    pianoGuitar: switches.PIANO_GUITAR,
    target: api.target,
    api: api.base,
    uvr: resolveUvrOrigin(api, processEnv),
  }
}

/**
 * The Developer screen's record of the last song the room held, read in the
 * page (src/features/stem-mixer/stem-load-path.ts). A test build keeps it,
 * which is the build this walk runs; null when there is none.
 */
const lastSongPath = () =>
  JSON.parse(localStorage.getItem('mp:dev-karaoke-last-song-path') ?? 'null')

/**
 * In the page: where a sheet's button named `label` is drawn, and whether it
 * is whole on the screen above the home indicator's band and on top there,
 * with the sheet as it opened (nothing scrolled).
 */
const readSheetButton = ([sheet, label, bottomInset]) => {
  const panel = document.querySelector(sheet)
  const button = [...(panel?.querySelectorAll('button') ?? [])].find(
    (el) => el.textContent?.trim() === label,
  )
  if (panel === null || button === undefined) return { missing: true }
  const r = button.getBoundingClientRect()
  const hit = document.elementFromPoint(
    (r.left + r.right) / 2,
    (r.top + r.bottom) / 2,
  )
  return {
    missing: false,
    top: Math.round(r.top),
    bottom: Math.round(r.bottom),
    limit: window.innerHeight - bottomInset,
    scrolled: Math.round(panel.scrollTop),
    onTop: hit !== null && (hit === button || button.contains(hit)),
  }
}

/**
 * A sheet on its side (review V4): the same phone turned, with its own
 * insets (probe-landscape.mjs), must show its answer, `label`, without a
 * scroll. The walk goes on upright afterwards, with no insets, as before.
 * Returns what is wrong, or null.
 */
async function answerOnItsSide(page, context, frame, sheet, label) {
  const side = LANDSCAPE_INSET_FRAMES.find(
    (turned) => turned.width === frame.height && turned.height === frame.width,
  )
  if (side === undefined) return { where: 'no turned frame', problem: null }
  const where = `${side.width}x${side.height}`
  const cdp = await context.newCDPSession(page)
  try {
    await page.setViewportSize({ width: side.width, height: side.height })
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: {
        top: 0,
        left: side.side,
        right: side.side,
        bottom: side.bottom,
      },
    })
    await page.waitForTimeout(600)
    const at = await page.evaluate(readSheetButton, [sheet, label, side.bottom])
    if (at.missing) return { where, problem: `no "${label}"` }
    if (at.scrolled !== 0) {
      return { where, problem: `the sheet opened scrolled by ${at.scrolled}` }
    }
    if (at.top < 0 || at.bottom > at.limit + 0.5 || !at.onTop) {
      return {
        where,
        problem: `"${label}" is at ${at.top}..${at.bottom}, not on screen above ${at.limit}${at.onTop ? '' : ' and on top'} without a scroll`,
      }
    }
    return { where, problem: null, at }
  } finally {
    await page.setViewportSize({ width: frame.width, height: frame.height })
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    })
    await cdp.detach()
    await page.waitForTimeout(400)
  }
}

/** Two short takes of real AAC in the bundle: the song, and its "stems". */
const MEDIA = {
  song: 'rooms/alley/ear-lab-workshop-ambient-take2-loop.m4a',
  vocal: 'rooms/alley/ear-lab-workshop-ambient-take2-loop.m4a',
  instrumental: 'rooms/alley/retro-analog-studio-ambient-take2-loop.m4a',
}

/**
 * A stem as the deployed handler writes one for a native build, which asks
 * for MP3: audio-separator 0.44.2 exports through pydub and ffmpeg at 320
 * kb/s whenever no bitrate is set (common_separator.py, write_audio_pydub),
 * and runpod/handler.py never sets one. Made from the take's source in the
 * repository, since the bundle carries no MP3 of its own.
 */
function handlerMp3(path, name) {
  const made = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      resolve(APP_DIR, '../../public', path),
      '-vn',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '320k',
      '-f',
      'mp3',
      'pipe:1',
    ],
    { maxBuffer: 64 * 1024 * 1024 },
  )
  if (made.status !== 0) {
    throw new Error(
      `the stand-in's ${name}: ffmpeg made no MP3 (${made.error?.message ?? String(made.stderr).trim()})`,
    )
  }
  return made.stdout
}

const SONG = 'Harbour Lights'
const JOB = 'probe-import-job'
const SINGER = 'probe-singer'
/** When the stand-in's subscription renews: "27 October" in the sheets. */
const RENEWS = '2026-10-27T09:00:00.000Z'

const SUBSCRIBED = Object.freeze({
  subscribed: true,
  left: 18,
  renewsAt: RENEWS,
  perPeriod: 20,
  cap: 50,
})
const LAPSED = Object.freeze({
  subscribed: false,
  left: 0,
  renewsAt: null,
  perPeriod: 20,
  cap: 50,
})

function deferred() {
  let release = () => undefined
  const done = new Promise((resolveIt) => {
    release = resolveIt
  })
  return { done, release }
}

const b64url = (value) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

/** A token shaped like the worker's: the app reads its subject and expiry. */
function probeToken() {
  const now = Math.floor(Date.now() / 1000)
  return [
    b64url({ alg: 'HS256', typ: 'JWT' }),
    b64url({ sub: SINGER, iat: now, exp: now + 3600 }),
    'probe',
  ].join('.')
}

/** The bytes the stand-in serves: the song as the bundle being walked
 *  serves it, and its stems as MP3, the way the handler returns them. */
async function readMedia(context, baseUrl) {
  const response = await context.request.get(new URL(MEDIA.song, baseUrl).href)
  if (!response.ok()) {
    throw new Error(
      `the stand-in's song: ${MEDIA.song} answered ${response.status()}`,
    )
  }
  return {
    song: await response.body(),
    vocal: handlerMp3(MEDIA.vocal, 'vocal'),
    instrumental: handlerMp3(MEDIA.instrumental, 'instrumental'),
  }
}

/**
 * The db-worker and the separation host, as far as one import goes. Every
 * answer carries the CORS headers the real workers send, because the page
 * reaches both across origins.
 */
function standIn(media) {
  const token = probeToken()
  const state = {
    songs: SUBSCRIBED,
    phase: 'queued',
    upload: deferred(),
    stems: deferred(),
    anonymous: 0,
    billing: { withToken: 0, without: 0 },
    uploads: [],
    downloads: [],
    refused: new Set(),
  }

  const cors = (headers) => ({
    'access-control-allow-origin': headers.origin ?? '*',
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
    'access-control-allow-headers':
      headers['access-control-request-headers'] ??
      'authorization, content-type',
    vary: 'Origin',
  })
  const json = (route, headers, body, status = 200) =>
    route.fulfill({
      status,
      headers: cors(headers),
      contentType: 'application/json',
      body: JSON.stringify(body),
    })
  const refuse = (route, method, pathname, headers = null) => {
    state.refused.add(`${method} ${pathname}`)
    return headers === null
      ? route.abort('internetdisconnected')
      : json(route, headers, { error: 'Service Unavailable' }, 503)
  }
  const signedIn = (headers) => headers.authorization === `Bearer ${token}`

  async function answerApi(route) {
    const request = route.request()
    const headers = await request.allHeaders()
    const method = request.method()
    const { pathname } = new URL(request.url())
    if (method === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: cors(headers) })
    }
    if (method === 'POST' && pathname === '/api/auth/anonymous') {
      state.anonymous += 1
      const at = new Date().toISOString()
      return json(route, headers, {
        token,
        userId: SINGER,
        isNew: true,
        user: {
          id: SINGER,
          createdAt: at,
          updatedAt: at,
          authProvider: 'anonymous',
          email: null,
          emailVerified: false,
          lastLoginAt: null,
          isTestAccount: false,
          testAccountExpiresAt: null,
        },
      })
    }
    if (method === 'GET' && pathname === '/api/billing/me') {
      // As the worker does: nobody's songs without an identity.
      if (!signedIn(headers)) {
        state.billing.without += 1
        return json(route, headers, { error: 'Unauthorized' }, 401)
      }
      state.billing.withToken += 1
      return json(route, headers, {
        creditBalance: state.songs.left,
        entitlements: [],
        stripeConfigured: false,
        songs: state.songs,
      })
    }
    return refuse(route, method, pathname, headers)
  }

  const statusOf = () => {
    const job = { session_id: JOB, files: [] }
    if (state.phase === 'separating') {
      return {
        ...job,
        status: 'processing',
        message: 'Separating',
        progress: 62,
      }
    }
    if (state.phase === 'done') {
      return {
        ...job,
        status: 'completed',
        progress: 100,
        files: ['vocal', 'instrumental'].map((stem) => ({
          stem,
          filename: `${stem}.mp3`,
          path: `${stem}.mp3`,
          size: media[stem].length,
        })),
      }
    }
    return { ...job, status: 'processing', message: 'Queued', progress: null }
  }

  async function answerUvr(route) {
    const request = route.request()
    const headers = await request.allHeaders()
    const method = request.method()
    const { pathname } = new URL(request.url())
    if (method === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: cors(headers) })
    }
    if (method === 'POST' && pathname === '/api/uvr/process') {
      const body = request.postDataBuffer()?.toString('latin1') ?? ''
      state.uploads.push({
        signedIn: signedIn(headers),
        mp3: /name="output_format"\r\n\r\nMP3\r\n/u.test(body),
        song: body.includes(`filename="${SONG}.m4a"`),
      })
      await state.upload.done
      // The server's admission takes the song.
      state.songs = { ...state.songs, left: state.songs.left - 1 }
      return json(route, headers, {
        session_id: JOB,
        status: 'processing',
        message: 'Queued',
        model: 'roformer',
        output_format: 'MP3',
      })
    }
    if (method === 'GET' && pathname === `/api/uvr/status/${JOB}`) {
      return json(route, headers, statusOf())
    }
    const output = new RegExp(
      `^/api/uvr/output/${JOB}/(vocal|instrumental)\\.mp3$`,
      'u',
    ).exec(pathname)
    if (method === 'GET' && output !== null) {
      state.downloads.push(output[1])
      await state.stems.done
      return route.fulfill({
        status: 200,
        headers: cors(headers),
        contentType: 'audio/mpeg',
        body: media[output[1]],
      })
    }
    return refuse(route, method, pathname)
  }

  const quietly = (answer) => (route) =>
    answer(route).catch(() => {
      // The context closed under a held answer: the walk is over.
    })

  return {
    state,
    answerApi: quietly(answerApi),
    answerUvr: quietly(answerUvr),
    releaseAll() {
      state.upload.release()
      state.stems.release()
    },
  }
}

/** In the page: the library sheet as a singer reads it. */
const readLibrary = () => {
  const sheet = document.querySelector('[data-testid="karaoke-library"]')
  if (sheet === null) return null
  const text = (el) => (el?.textContent ?? '').trim().replace(/\s+/gu, ' ')
  const importBlock = sheet.querySelector('[data-testid="karaoke-import"]')
  return {
    importFirst:
      sheet
        .querySelector('[data-testid="karaoke-import"], section')
        ?.getAttribute('data-testid') === 'karaoke-import',
    button: text(importBlock?.querySelector('button')),
    line: text(importBlock?.querySelector('p')),
    keepOpen:
      [...sheet.querySelectorAll('p[role="status"]')]
        .map(text)
        .find((line) => line.startsWith('Keep Mercury Pitch open')) ?? null,
    empty: [...sheet.querySelectorAll('p')].some(
      (p) => text(p) === 'Songs you import appear here.',
    ),
    queue: [...sheet.querySelectorAll('[data-testid="karaoke-queue-row"]')].map(
      (row) => {
        const [title, line] = [
          ...row.querySelectorAll(':scope > span:nth-of-type(2) > span'),
        ].map(text)
        return {
          title,
          line,
          state: row.getAttribute('data-state'),
          bar:
            row
              .querySelector('[role="progressbar"]')
              ?.getAttribute('aria-valuenow') ?? null,
          buttons: row.querySelectorAll('button').length,
        }
      },
    ),
    songs: [
      ...sheet.querySelectorAll('[data-testid="karaoke-library-row"]'),
    ].map((row) => {
      const title = row.querySelector('span > span')
      return {
        id: row.getAttribute('data-session'),
        title: (title?.firstChild?.textContent ?? '').trim(),
        fresh: title?.querySelector('span') !== null,
        group: text(row.closest('section')?.querySelector('h3')),
      }
    }),
  }
}

/** In the page: an open sheet's words, in order, and its buttons. */
const readSheet = (selector) => {
  const dialog = document.querySelector(selector)
  if (dialog === null) return null
  const text = (el) => (el?.textContent ?? '').trim().replace(/\s+/gu, ' ')
  return {
    title: text(dialog.querySelector('h2')),
    items: [...dialog.querySelectorAll('li')].map(text),
    // A line of links is read as links.
    lines: [...dialog.querySelectorAll('p')]
      .filter((p) => p.querySelector('a') === null)
      .map(text),
    buttons: [...dialog.querySelectorAll('button')].map(
      (button) => button.getAttribute('aria-label') ?? text(button),
    ),
    links: [...dialog.querySelectorAll('a')].map(text),
    all: text(dialog),
  }
}

/** In the page: Settings rows by id, each line of a row as it is laid out. */
const readSettingsRows = (ids) => {
  const rows = {}
  for (const id of ids) {
    const row = document.querySelector(`[data-settings-row="${id}"]`)
    rows[id] =
      row === null
        ? null
        : row.innerText
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .join(' | ')
  }
  return rows
}

/** Copy the singer never reads in the app (owner, 27 Sep; plan §6.7). */
const NEVER = /credit|7 days|seven days|practise|nothing uploaded/iu

const exactly = (text) => `^${text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}$`

/**
 * One upright frame, one import from the picker to the room and back out.
 * Returns the step lines; throws with every problem found.
 */
export async function walkKaraokeImport(browser, args, frame, kit, target) {
  const {
    isolate,
    seed,
    shoot,
    tapDoor,
    waitPhase,
    walkOpen,
    bootTimeoutMs,
    stepTimeoutMs,
    runTimeoutMs,
  } = kit
  const ctx = { ...args, frame }
  const context = await isolate(
    await browser.newContext({
      viewport: frame,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme: args.theme,
    }),
  )
  const failures = []
  const steps = []
  let at = 'boot'
  let server = null
  try {
    const media = await readMedia(context, args.baseUrl)
    server = standIn(media)
    const separation =
      target.uvr === '' ? new URL(args.baseUrl).origin : target.uvr
    // Registered after isolate's refusal, so these answer first.
    await context.route((url) => url.origin === target.api, server.answerApi)
    await context.route(
      (url) =>
        url.origin === separation && url.pathname.startsWith('/api/uvr/'),
      server.answerUvr,
    )
    const { state } = server

    const page = await context.newPage()
    page.on('pageerror', (error) => {
      failures.push(`page error: ${error.message}`)
    })
    await page.addInitScript(seed, args.theme)
    // Every whole decode the page asks for, by its size: a stem streamed is
    // never one of them.
    await page.addInitScript(() => {
      const sizes = []
      window.__probeDecodes = sizes
      const decode = BaseAudioContext.prototype.decodeAudioData
      BaseAudioContext.prototype.decodeAudioData = function (data, ...rest) {
        sizes.push(data?.byteLength ?? -1)
        return decode.call(this, data, ...rest)
      }
    })
    await page.goto(args.baseUrl, { waitUntil: 'domcontentloaded' })
    await page
      .locator('#root.loaded')
      .waitFor({ state: 'attached', timeout: bootTimeoutMs })

    const visible = (selector, timeout = stepTimeoutMs) =>
      page
        .locator(selector)
        .first()
        .waitFor({ state: 'visible', timeout })
        .catch(() => {
          throw new Error(`${selector} never showed`)
        })
    const hidden = (selector) =>
      page
        .locator(selector)
        .first()
        .waitFor({ state: 'hidden', timeout: stepTimeoutMs })
        .catch(() => {
          throw new Error(`${selector} never went`)
        })
    const settle = (ms = 400) => page.waitForTimeout(ms)
    const until = async (test, what, timeout = stepTimeoutMs) => {
      const end = Date.now() + timeout
      while (!test()) {
        if (Date.now() > end) throw new Error(what)
        await page.waitForTimeout(100)
      }
    }
    const library = () => page.evaluate(readLibrary)
    const sheetOf = (selector) => page.evaluate(readSheet, selector)
    const sideways = async (name, scope) => {
      const read = await page.evaluate(readSideways, scope)
      if (read.over.length > 0) {
        failures.push(...read.over.map((line) => `${name}: ${line}`))
        return null
      }
      return `${name} ${read.elements}`
    }
    const said = (name, words) => {
      const found = words.match(NEVER)
      if (found !== null) failures.push(`${name} says "${found[0]}"`)
    }
    /** Waits for the song's queue row to read `line` (a pattern). */
    const rowSays = async (line, what, timeout = runTimeoutMs) => {
      await page
        .waitForFunction(
          ([song, pattern]) => {
            const rows = document.querySelectorAll(
              '[data-testid="karaoke-queue-row"]',
            )
            return [...rows].some((row) => {
              const [title, sub] = [
                ...row.querySelectorAll(':scope > span:nth-of-type(2) > span'),
              ].map((el) => (el.textContent ?? '').trim())
              return title === song && new RegExp(pattern, 'u').test(sub ?? '')
            })
          },
          [SONG, line],
          { timeout },
        )
        .catch(async () => {
          throw new Error(
            `${what}: the row never read /${line}/ (${JSON.stringify((await library())?.queue)})`,
          )
        })
      return (await library()).queue.find((row) => row.title === SONG)
    }
    const cued = async (want, what) => {
      await page
        .waitForFunction(cueReady, want, { timeout: runTimeoutMs })
        .catch(async () => {
          throw new Error(
            `${what}: no song ready to play (${JSON.stringify(await page.evaluate(readStage))})`,
          )
        })
      const now = await page.evaluate(readStage)
      if (now.error !== null) throw new Error(`${what}: "${now.error}"`)
      return now
    }
    const librarySheet = '[role="dialog"][aria-label="Songs"]'
    const openLibrary = async () => {
      await page.locator('[data-testid="karaoke-songline"]').tap()
      await visible('[data-testid="karaoke-library"]')
      await settle()
    }
    const closeLibrary = async () => {
      await page
        .locator('[data-testid="karaoke-library"] button[aria-label="Close"]')
        .first()
        .tap()
      await hidden('[data-testid="karaoke-library"]')
    }
    const read = []

    // ── Into the room ─────────────────────────────────────────
    at = 'the Karaoke door'
    await visible('[data-testid="rooms-alley"]')
    await settle(600)
    await tapDoor(page, 'karaoke')
    await waitPhase(page, 'alive', 'karaoke', 'select Karaoke')
    await walkOpen(page, ctx, 'import-open', '[data-testid="karaoke-room"]')
    await cued(null, 'arrival')

    // ── The library opens on Import ───────────────────────────
    at = 'the library, before an import'
    await openLibrary()
    const first = await library()
    const baseLine =
      'Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes.'
    if (
      !first.importFirst ||
      first.button !== 'Import a song' ||
      first.line !== baseLine ||
      !first.empty ||
      first.queue.length !== 0 ||
      first.songs.some((song) => song.group !== 'Examples')
    ) {
      throw new Error(`the library: ${JSON.stringify(first)}`)
    }
    // Opening the room made no identity: the songs are not known yet.
    if (state.anonymous !== 0 || state.billing.withToken !== 0) {
      throw new Error(
        `the room made an identity before an import (${state.anonymous} anonymous, ${state.billing.withToken} signed-in /me)`,
      )
    }
    const accept =
      (await page
        .locator('[data-testid="karaoke-import-input"]')
        .getAttribute('accept')) ?? ''
    if (
      !['.mp3', '.m4a', '.wav', '.flac', 'audio/mpeg'].every((type) =>
        accept.split(',').includes(type),
      ) ||
      accept.includes('audio/*')
    ) {
      throw new Error(`the picker's accept: "${accept}"`)
    }
    await shoot(page, ctx, 'import-library')
    read.push(await sideways('the library with Import', librarySheet))
    steps.push(
      `karaoke import: the library opens on "${first.button}", "${first.line}", "Songs you import appear here." over ${first.songs.length} examples; no identity yet; the picker accepts ${accept.split(',').length} named types, not audio/*`,
    )

    // ── The picker, and the question asked once ──────────────
    at = 'Import a song'
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: stepTimeoutMs }),
      page
        .locator('[data-testid="karaoke-import"] button', {
          hasText: 'Import a song',
        })
        .tap(),
    ])
    if (!chooser.isMultiple()) {
      failures.push('Import: the picker takes one song at a time')
    }
    await chooser.setFiles({
      name: `${SONG}.m4a`,
      mimeType: 'audio/mp4',
      buffer: media.song,
    })
    at = 'the confirm sheet'
    const confirm = '[role="dialog"][aria-label="Separate this song?"]'
    await visible(confirm, runTimeoutMs)
    await settle()
    const asked = await sheetOf(confirm)
    const wantAsked = {
      title: 'Separate this song?',
      items: [SONG],
      lines: [
        'Uses 1 of your 20 songs this month. 17 left after this.',
        'Sends: this song to our server, which splits it into voice and music.',
        'Open Mercury Pitch within about a day to save it to this phone.',
        'Keep Mercury Pitch open while it is sent, about half a minute. The separating carries on if you leave.',
      ],
      buttons: ['Close', 'Separate', 'Cancel'],
    }
    for (const key of Object.keys(wantAsked)) {
      if (JSON.stringify(asked[key]) !== JSON.stringify(wantAsked[key])) {
        throw new Error(
          `the confirm sheet's ${key}: ${JSON.stringify(asked[key])}, not ${JSON.stringify(wantAsked[key])}`,
        )
      }
    }
    said('the confirm sheet', asked.all)
    if (state.anonymous !== 1 || state.billing.withToken < 1) {
      throw new Error(
        `the confirm: the phone's identity (${state.anonymous} anonymous, ${state.billing.withToken} signed-in /me)`,
      )
    }
    await shoot(page, ctx, 'import-confirm')
    read.push(await sideways('the confirm sheet', confirm))
    const confirmTurned = await answerOnItsSide(
      page,
      context,
      frame,
      confirm,
      'Separate',
    )
    if (confirmTurned.problem !== null) {
      failures.push(
        `the confirm sheet on its side (${confirmTurned.where}): ${confirmTurned.problem}`,
      )
    } else if (confirmTurned.at !== undefined) {
      steps.push(
        `karaoke import: on its side (${confirmTurned.where}) the confirm sheet shows Separate at ${confirmTurned.at.top}..${confirmTurned.at.bottom} without a scroll`,
      )
    }
    steps.push(
      `karaoke import: the picker opens inside the tap (several at once); "${asked.title}" names "${SONG}", "${asked.lines[0]}", the day to collect it in and the keep-open line; asking made the phone's identity (1 anonymous, then /me)`,
    )

    // ── The queue, each thing it waits for ────────────────────
    at = 'Separate'
    await page.locator(`${confirm} button`, { hasText: /^Separate$/u }).tap()
    await hidden(confirm)
    const sending = await rowSays('^Sending · \\d{1,3}%$', 'sending')
    await until(
      () => state.uploads.length === 1,
      'the upload never reached the separation host',
    )
    const [upload] = state.uploads
    if (!upload.signedIn || !upload.mp3 || !upload.song) {
      throw new Error(`the upload: ${JSON.stringify(upload)}`)
    }
    const whileSending = await library()
    if (
      whileSending.keepOpen !== `Keep Mercury Pitch open until ${SONG} is sent.`
    ) {
      throw new Error(
        `while sending: the keep-open line is "${whileSending.keepOpen}"`,
      )
    }
    if (whileSending.empty) {
      throw new Error('while sending: the library still says it has no songs')
    }
    await shoot(page, ctx, 'import-sending')
    read.push(await sideways('the library, sending', librarySheet))

    at = 'a studio slot'
    state.upload.release()
    const queued = await rowSays(exactly('Waiting for a studio slot'), 'queued')
    if (queued.bar !== null || queued.buttons !== 0) {
      throw new Error(`queued: ${JSON.stringify(queued)}`)
    }
    const afterSend = await library()
    if (afterSend.keepOpen !== null) {
      throw new Error(
        `queued: the keep-open line stayed ("${afterSend.keepOpen}")`,
      )
    }
    await shoot(page, ctx, 'import-queued')

    at = 'separating'
    state.phase = 'separating'
    const separating = await rowSays(exactly('Separating · 62%'), 'separating')
    if (separating.bar !== '62') {
      throw new Error(`separating: the bar reads ${separating.bar}`)
    }
    await shoot(page, ctx, 'import-separating')
    read.push(await sideways('the library, separating', librarySheet))
    await closeLibrary()
    const badge = page.locator('[data-testid="karaoke-songline-badge"]')
    await visible('[data-testid="karaoke-songline-badge"]')
    const badgeText = (await badge.textContent())?.trim()
    if (badgeText !== 'Separating 1') {
      throw new Error(`the song line's badge reads "${badgeText}"`)
    }
    await shoot(page, ctx, 'import-badge')

    at = 'saving'
    state.phase = 'done'
    await openLibrary()
    await rowSays(exactly('Saving to this phone'), 'saving')
    await until(
      () => state.downloads.length === 2,
      `the stems were not both asked for (${state.downloads.join(', ')})`,
      runTimeoutMs,
    )
    await shoot(page, ctx, 'import-saving')
    state.stems.release()
    steps.push(
      `karaoke import: the row reads "${sending.line}" with "${whileSending.keepOpen}", then "${queued.line}", "${separating.line}" (bar ${separating.bar}, the song line "${badgeText}"), then "Saving to this phone"; the upload carried the identity and asked for MP3`,
    )

    // ── Yours, new, and it plays ──────────────────────────────
    at = 'the song arrives'
    await visible(`text=${SONG} is ready to sing.`, runTimeoutMs)
    await page
      .waitForFunction(
        (song) =>
          document.querySelectorAll('[data-testid="karaoke-queue-row"]')
            .length === 0 &&
          [
            ...document.querySelectorAll('[data-testid="karaoke-library-row"]'),
          ].some((row) => (row.textContent ?? '').trim().startsWith(song)),
        SONG,
        { timeout: runTimeoutMs },
      )
      .catch(async () => {
        throw new Error(
          `the song never arrived: ${JSON.stringify(await library())}`,
        )
      })
    await settle()
    const arrived = await library()
    const mine = arrived.songs.find((song) => song.title === SONG)
    // The songs left are the button's chip now (S7b §4.3); the line under
    // it says only what can be imported.
    const leftButton = 'Import a song 17 of 20 songs left'
    if (
      mine === undefined ||
      mine.group !== 'Your songs' ||
      !mine.fresh ||
      arrived.empty ||
      arrived.button !== leftButton ||
      arrived.line !== baseLine ||
      arrived.songs.filter((song) => song.fresh).length !== 1
    ) {
      throw new Error(`the song arrived as ${JSON.stringify(arrived)}`)
    }
    await shoot(page, ctx, 'import-ready')
    read.push(await sideways('the library, a song arrived', librarySheet))

    at = 'the imported song plays'
    await page
      .locator(`[data-testid="karaoke-library-row"][data-session="${mine.id}"]`)
      .tap()
    await hidden('[data-testid="karaoke-library"]')
    const cue = await cued(SONG, 'the imported song')
    if (cue.button !== 'Play') {
      throw new Error(`the imported song: ${JSON.stringify(cue)}`)
    }
    const stage = '[data-testid="karaoke-mobile-stage"]'
    await page.locator(`${stage} button[aria-label="Play"]`).tap()
    await visible(`${stage} button[aria-label="Pause"]`)
    await page.waitForTimeout(2600)
    const playing = await page.evaluate(readStage)
    if (!(playing.elapsed >= cue.elapsed + 1)) {
      throw new Error(
        `the imported song: the time did not move (${cue.elapsed}s, then ${playing.elapsed}s)`,
      )
    }
    await page.locator(`${stage} button[aria-label="Pause"]`).tap()
    await visible(`${stage} button[aria-label="Play"]`)
    await shoot(page, ctx, 'import-playing')
    const badgeGone = (await badge.count()) === 0
    if (!badgeGone)
      failures.push('the song line still says a song is separating')
    const stemSizes = [media.vocal.length, media.instrumental.length]
    const wholeDecodes = async () =>
      (await page.evaluate(() => window.__probeDecodes ?? [])).filter((size) =>
        stemSizes.includes(size),
      )
    const streamedWhole = await wholeDecodes()
    if (streamedWhole.length > 0) {
      failures.push(
        `the imported song: its MP3 stems were decoded whole (${streamedWhole.join(', ')} bytes), not streamed`,
      )
    }
    // The Developer screen's record of it (stem-load-path.ts), which a test
    // build keeps: streamed, the two MP3s' size, and a whole decode's cost
    // read from their containers by the real demuxer.
    const streamedRecord = await page.evaluate(lastSongPath)
    if (
      streamedRecord?.path !== 'stream' ||
      streamedRecord.codec !== 'mp3' ||
      streamedRecord.state !== 'done' ||
      streamedRecord.songBytes !== stemSizes[0] + stemSizes[1] ||
      !(streamedRecord.wholeDecodeBytes > 0)
    ) {
      failures.push(
        `the imported song: the Developer record reads ${JSON.stringify(streamedRecord)}, not a finished streamed mp3`,
      )
    }
    steps.push(
      `karaoke import: "${SONG}" arrives under ${mine.group}, marked new, the only new one; Import's chip reads "17 of 20 songs left"; it cues and plays (${cue.elapsed}s to ${playing.elapsed}s) from the MP3 stems saved on the phone (${stemSizes.join(' and ')} bytes, 320 kb/s), streamed: neither decoded whole`,
    )

    // ── The app starts again ─────────────────────────────────
    // maff, 25 Oct 2026: a song imported and sung, then the app restarted
    // or was updated, and the library listed only the examples while Import
    // said the song was already in it. A launch reads the sessions back from
    // IndexedDB without the stems' object URLs, which die with the page
    // that minted them, and a walk that never leaves the page cannot see
    // that. So the app is closed and opened again over the same storage: the
    // page leaves, then loads the start page with no room in its address, as
    // a launch does.
    at = 'the app starts again'
    await page.goto('about:blank')
    await page.goto(args.baseUrl, { waitUntil: 'domcontentloaded' })
    await page
      .locator('#root.loaded')
      .waitFor({ state: 'attached', timeout: bootTimeoutMs })
    await visible('[data-testid="rooms-alley"]')
    await settle(600)
    await tapDoor(page, 'karaoke')
    await waitPhase(page, 'alive', 'karaoke', 'select Karaoke after a launch')
    await walkOpen(
      page,
      ctx,
      'import-relaunch-open',
      '[data-testid="karaoke-room"]',
    )
    // The room opens on the song last sung (KaraokeRoomStage arrivalSong).
    const relaunched = await cued(null, 'the room after a launch')
    await openLibrary()
    const kept = await library()
    const keptMine = kept.songs.find((song) => song.id === mine.id)
    if (keptMine === undefined || keptMine.group !== 'Your songs') {
      throw new Error(
        `after a launch the library lists ${JSON.stringify(kept.songs.map((song) => `${song.group}: ${song.title}`))}, without ${SONG} in Your songs`,
      )
    }
    await closeLibrary()
    if (relaunched.title !== SONG) {
      throw new Error(
        `after a launch the room opened on "${relaunched.title}", not on ${SONG}, the song last sung`,
      )
    }
    await page.locator(`${stage} button[aria-label="Play"]`).tap()
    await visible(`${stage} button[aria-label="Pause"]`)
    await page.waitForTimeout(2600)
    const replaying = await page.evaluate(readStage)
    if (!(replaying.elapsed >= relaunched.elapsed + 1)) {
      throw new Error(
        `after a launch: the time did not move (${relaunched.elapsed}s, then ${replaying.elapsed}s)`,
      )
    }
    await page.locator(`${stage} button[aria-label="Pause"]`).tap()
    await visible(`${stage} button[aria-label="Play"]`)
    await shoot(page, ctx, 'import-after-launch')
    steps.push(
      `karaoke import: after a launch (closed and opened over the same storage), the room opens on "${SONG}", the library still lists it under Your songs, and it plays (${relaunched.elapsed}s to ${replaying.elapsed}s) from the stems on the phone`,
    )

    // ── Again, on a phone without AudioDecoder ────────────────
    // The fallback every WKWebView before iOS 26 takes: the room decodes a
    // stem whole up to the guard, 12 MiB (stem-memory.ts), as these are.
    // Another song first, so the stems load again: an example, whose stems
    // are under the guard too, so it is decoded whole and cued. A song past
    // the guard is refused; probe-karaoke.mjs walks that.
    at = 'the imported song without AudioDecoder'
    await page.evaluate(() => {
      window.__probeAudioDecoder = window.AudioDecoder
      delete window.AudioDecoder
    })
    const example = arrived.songs.find((song) => song.group !== mine.group)
    if (example === undefined) {
      throw new Error(`no example to switch to: ${JSON.stringify(arrived)}`)
    }
    await openLibrary()
    await page
      .locator(
        `[data-testid="karaoke-library-row"][data-session="${example.id}"]`,
      )
      .tap()
    await hidden('[data-testid="karaoke-library"]')
    await page
      .waitForFunction(
        (song) => {
          const stage = document.querySelector(
            '[data-testid="karaoke-mobile-stage"]',
          )
          const title = stage
            ?.querySelector('[data-testid="karaoke-songline"]')
            ?.getAttribute('aria-label')
          const play = stage?.querySelector('button[aria-label="Play"]')
          return (
            typeof title === 'string' &&
            title !== `${song}. Open the songs` &&
            stage?.querySelector('[role="alert"]') === null &&
            play !== null &&
            play !== undefined &&
            !play.disabled
          )
        },
        SONG,
        { timeout: runTimeoutMs },
      )
      .catch(async () => {
        throw new Error(
          `the example without AudioDecoder never cued: ${JSON.stringify(await page.evaluate(readStage))}`,
        )
      })
    const exampleRecord = await page.evaluate(lastSongPath)
    if (
      exampleRecord?.path !== 'whole' ||
      exampleRecord.state !== 'done' ||
      !(exampleRecord.residentBytes > 0) ||
      !(exampleRecord.songBytes > 0) ||
      exampleRecord.songBytes > 2 * 12 * 1024 * 1024
    ) {
      failures.push(
        `the example without AudioDecoder: the Developer record reads ${JSON.stringify(exampleRecord)}, not a finished whole decode under the guard`,
      )
    }
    await openLibrary()
    await page
      .locator(`[data-testid="karaoke-library-row"][data-session="${mine.id}"]`)
      .tap()
    await hidden('[data-testid="karaoke-library"]')
    // Not cued(): that one settles for any card, and the example's refusal
    // is still up for a moment after the tap.
    await page
      .waitForFunction(
        (song) => {
          const stage = document.querySelector(
            '[data-testid="karaoke-mobile-stage"]',
          )
          const title = stage
            ?.querySelector('[data-testid="karaoke-songline"]')
            ?.getAttribute('aria-label')
          const play = stage?.querySelector('button[aria-label="Play"]')
          return (
            title === `${song}. Open the songs` &&
            stage?.querySelector('[role="alert"]') === null &&
            play !== null &&
            play !== undefined &&
            !play.disabled
          )
        },
        SONG,
        { timeout: runTimeoutMs },
      )
      .catch(async () => {
        throw new Error(
          `the imported song without AudioDecoder never cued: ${JSON.stringify(await page.evaluate(readStage))}`,
        )
      })
    const whole = await page.evaluate(readStage)
    await page.locator(`${stage} button[aria-label="Play"]`).tap()
    await visible(`${stage} button[aria-label="Pause"]`)
    await page.waitForTimeout(2600)
    const decodedPlaying = await page.evaluate(readStage)
    if (!(decodedPlaying.elapsed >= whole.elapsed + 1)) {
      throw new Error(
        `the imported song without AudioDecoder: the time did not move (${whole.elapsed}s, then ${decodedPlaying.elapsed}s)`,
      )
    }
    await page.locator(`${stage} button[aria-label="Pause"]`).tap()
    await visible(`${stage} button[aria-label="Play"]`)
    const decodedWhole = await wholeDecodes()
    if (
      stemSizes.some((size) => !decodedWhole.includes(size)) ||
      decodedWhole.length !== 2
    ) {
      failures.push(
        `the imported song without AudioDecoder: whole decodes of ${JSON.stringify(decodedWhole)} bytes, not one of each stem`,
      )
    }
    const wholeRecord = await page.evaluate(lastSongPath)
    if (
      wholeRecord?.path !== 'whole' ||
      wholeRecord.codec !== 'mp3' ||
      wholeRecord.state !== 'done' ||
      !(wholeRecord.residentBytes > 0)
    ) {
      failures.push(
        `the imported song without AudioDecoder: the Developer record reads ${JSON.stringify(wholeRecord)}, not a finished whole decode`,
      )
    }
    await page.evaluate(() => {
      window.AudioDecoder = window.__probeAudioDecoder
    })
    steps.push(
      `karaoke import: without AudioDecoder, "${example.title}" is decoded whole under the guard (${exampleRecord?.songBytes} bytes) and "${SONG}" plays again (${whole.elapsed}s to ${decodedPlaying.elapsed}s), each MP3 stem decoded whole once, from the phone`,
    )

    // ── The options and Settings count the songs ──────────────
    at = 'the options count the songs'
    await page.locator('[data-testid="shell-room-gear"]').tap()
    await visible('[data-testid="karaoke-options"]')
    const songsRow = page.locator(
      '[data-testid="karaoke-options"] button[aria-label="Songs this month: 17 of 20 left"]',
    )
    if ((await songsRow.count()) !== 1) {
      throw new Error(
        `the options: no "Songs this month: 17 of 20 left" (${JSON.stringify(await sheetOf('[role="dialog"][aria-label="Karaoke options"]'))})`,
      )
    }
    await songsRow.tap()
    // The songs left are Mercury Pitch Cloud's, in Settings itself (S7b
    // §5): the row opens Settings, where the Cloud group stands above the
    // rooms; the songs on this phone are still Karaoke's own screen's.
    at = 'Settings, Mercury Pitch Cloud'
    await visible('[data-testid="settings-screen"]')
    await settle(600)
    const settingsRows = await page.evaluate(readSettingsRows, [
      'cloud-status',
      'cloud-songs-left',
      'cloud-plan',
      'cloud-manage',
      'cloud-restore',
    ])
    const wantRows = {
      'cloud-status': /^Subscribed, renews on 27 October \| 20 songs a month$/u,
      'cloud-songs-left': /^Songs this month \| 17 of 20 left$/u,
      'cloud-plan': null,
      'cloud-manage': null,
      'cloud-restore': /^Restore purchase$/u,
    }
    for (const [id, want] of Object.entries(wantRows)) {
      const row = settingsRows[id]
      if (want === null ? row !== null : row === null || !want.test(row)) {
        throw new Error(`Settings, Cloud: ${id} reads ${JSON.stringify(row)}`)
      }
    }
    await page.locator('[data-settings-row="cloud-restore"]').tap()
    await visible('text=Purchases are not available yet.')
    const settingsScreen =
      '[data-testid="shell-pushed"]:has([data-testid="settings-screen"])'
    said(
      'Settings, Mercury Pitch Cloud',
      (await page.locator(settingsScreen).textContent()) ?? '',
    )
    await shoot(page, ctx, 'import-settings')
    read.push(await sideways('Settings, Mercury Pitch Cloud', settingsScreen))
    at = 'Settings, Karaoke'
    await page.locator('[data-settings-row="rooms-karaoke"]').tap()
    await visible('[data-testid="karaoke-settings-screen"]')
    await settle(600)
    const karaokeRows = await page.evaluate(readSettingsRows, [
      'karaoke-imported-songs',
      'karaoke-remove-imported',
    ])
    const wantKaraoke = {
      'karaoke-imported-songs':
        /^Imported songs \| 1 song · \d+(\.\d)? (KB|MB)$/u,
      'karaoke-remove-imported': /^Remove imported songs$/u,
    }
    for (const [id, want] of Object.entries(wantKaraoke)) {
      const row = karaokeRows[id]
      if (row === null || !want.test(row)) {
        throw new Error(`Settings, Karaoke: ${id} reads ${JSON.stringify(row)}`)
      }
    }
    const karaokeScreen =
      '[data-testid="shell-pushed"]:has([data-testid="karaoke-settings-screen"])'
    said(
      'Settings, Karaoke',
      (await page.locator(karaokeScreen).textContent()) ?? '',
    )
    read.push(await sideways('Settings, Karaoke', karaokeScreen))
    for (let back = 0; back < 3; back += 1) {
      const pushed = page.locator('[data-testid="shell-pushed-back"]')
      if ((await pushed.count()) === 0) break
      await pushed.first().tap()
      await settle(500)
    }
    await visible('[data-testid="karaoke-room"]')
    steps.push(
      `karaoke import: the options say "Songs this month: 17 of 20 left" and open Settings, where Mercury Pitch Cloud says "${settingsRows['cloud-status']}", "${settingsRows['cloud-songs-left']}", no See the plan for a subscriber, no Manage without a store, and Restore purchase says "Purchases are not available yet."; Settings, Karaoke keeps "${karaokeRows['karaoke-imported-songs']}"`,
    )

    // ── Removed from this phone ──────────────────────────────
    at = 'remove the song'
    await openLibrary()
    await page.getByRole('button', { name: `More for ${SONG}` }).tap()
    const menu = page.getByRole('menu', { name: SONG })
    await menu.waitFor({ state: 'visible', timeout: stepTimeoutMs })
    const items = await menu.getByRole('menuitem').allTextContents()
    if (JSON.stringify(items) !== JSON.stringify(['Remove from this phone'])) {
      throw new Error(`the song's menu: ${JSON.stringify(items)}`)
    }
    await menu.getByRole('menuitem').first().tap()
    // It asks first, by name, since the song goes for good.
    const question = page.getByRole('alertdialog', {
      name: 'Delete this song?',
    })
    await question.waitFor({ state: 'visible', timeout: stepTimeoutMs })
    const warned = (await question.textContent()) ?? ''
    if (!warned.includes(SONG) || !warned.includes('This cannot be undone.')) {
      throw new Error(`the question before Remove: ${warned}`)
    }
    await question.getByRole('button', { name: 'Delete' }).tap()
    await page
      .waitForFunction(
        (song) =>
          ![
            ...document.querySelectorAll('[data-testid="karaoke-library-row"]'),
          ].some((row) => (row.textContent ?? '').trim().startsWith(song)),
        SONG,
        { timeout: stepTimeoutMs },
      )
      .catch(() => {
        throw new Error(`${SONG} stayed after Remove from this phone`)
      })
    const removed = await library()
    if (!removed.empty) {
      throw new Error(`after removing: ${JSON.stringify(removed)}`)
    }
    await closeLibrary()
    steps.push(
      `karaoke import: the song's one menu item, "Remove from this phone", asks first and removes it; "Songs you import appear here." is back`,
    )

    // ── No songs, no subscription: the Cloud offer ────────────
    at = 'the paywall'
    state.songs = LAPSED
    await openLibrary()
    const paywallLine =
      'Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription.'
    await page
      .waitForFunction(
        (line) =>
          document
            .querySelector('[data-testid="karaoke-import"] p')
            ?.textContent?.trim() === line,
        paywallLine,
        { timeout: stepTimeoutMs },
      )
      .catch(async () => {
        throw new Error(`the import line: "${(await library()).line}"`)
      })
    let picker = false
    const noPicker = () => {
      picker = true
    }
    page.on('filechooser', noPicker)
    await page
      .locator('[data-testid="karaoke-import"] button', {
        hasText: 'Import a song',
      })
      .tap()
    const paywall = '[role="dialog"][aria-label="Sing your own songs"]'
    await visible(paywall)
    await settle()
    page.off('filechooser', noPicker)
    if (picker) failures.push('the paywall: the picker opened too')
    const offer = await sheetOf(paywall)
    // Since #880 the price is the store's own, asked for as the paywall
    // opens, in the singer's storefront. A browser has no store, so the plan
    // line names the songs and no price at all (never one the store did not
    // give), the note says why, and Subscribe stays off: it is there to tap
    // only with a price in view (App Store 3.1.2).
    // Paywall B v2 (S7b §4.2): the path in three numbered steps, the plan
    // with the store's price beside it, and, for a phone with no account,
    // the free account under Subscribe.
    const wantOffer = {
      title: 'Sing your own songs',
      items: [
        '1 Pick a song from Files MP3, M4A, WAV or FLAC, up to 12 minutes',
        '2 Our servers take the voice out Keep it as a quiet guide, or switch it off',
        '3 Sing it on this phone Saved here. Plays offline.',
      ],
      // What stays free, above the plan. No renewal terms: there is no
      // price for them to renew at.
      lines: [
        'Mercury Pitch Cloud',
        'The Sing room, the Ear Lab drills and the example songs are free without a subscription.',
        '20 songs a month Unused songs carry over, up to 50',
        'Subscriptions are not available yet.',
      ],
      buttons: [
        'Not now',
        'Subscribe',
        'Sign up and confirm your email for 1 free song a month',
        'Restore purchase',
      ],
      links: ['Terms', 'Privacy'],
    }
    for (const key of Object.keys(wantOffer)) {
      if (JSON.stringify(offer[key]) !== JSON.stringify(wantOffer[key])) {
        throw new Error(
          `the paywall's ${key}: ${JSON.stringify(offer[key])}, not ${JSON.stringify(wantOffer[key])}`,
        )
      }
    }
    said('the paywall', offer.all)
    const paywallTurned = await answerOnItsSide(
      page,
      context,
      frame,
      paywall,
      'Subscribe',
    )
    if (paywallTurned.problem !== null) {
      failures.push(
        `the paywall on its side (${paywallTurned.where}): ${paywallTurned.problem}`,
      )
    } else if (paywallTurned.at !== undefined) {
      steps.push(
        `karaoke import: on its side (${paywallTurned.where}) the paywall shows Subscribe at ${paywallTurned.at.top}..${paywallTurned.at.bottom} without a scroll`,
      )
    }
    const subscribe = page.locator(`${paywall} button`, {
      hasText: /^Subscribe$/u,
    })
    if (!(await subscribe.isDisabled())) {
      failures.push('the paywall: Subscribe can be tapped with no price shown')
    }
    await shoot(page, ctx, 'import-paywall')
    read.push(await sideways('the paywall', paywall))
    await page
      .locator(`${paywall} button`, { hasText: /^Restore purchase$/u })
      .tap()
    await visible(`${paywall} >> text=Purchases are not available yet.`)
    await page.locator(`${paywall} button`, { hasText: /^Not now$/u }).tap()
    await hidden(paywall)
    steps.push(
      `karaoke import: with no songs and no subscription Import is the Cloud offer, no picker: "${offer.lines[1]}" above "${offer.lines[2]}" with no price the store did not give, the free account under Subscribe, Terms and Privacy; with no store "${offer.lines[3]}" and Subscribe off, Restore purchase "Purchases are not available yet.", Not now closes it`,
    )

    const measured = read.filter((line) => line !== null)
    if (measured.length === read.length) {
      steps.push(
        `karaoke import sideways: nothing wider than its box (elements read: ${measured.join(', ')})`,
      )
    }
    steps.push(
      `karaoke import network: the stand-in answered ${state.anonymous} anonymous identity, ${state.billing.withToken} signed-in /me (${state.billing.without} refused without one), ${state.uploads.length} upload, ${state.downloads.length} stems; refused ${state.refused.size === 0 ? 'nothing else' : [...state.refused].sort().join(', ')}`,
    )
  } catch (error) {
    failures.push(`${at}: ${error.message.split('\n')[0]}`)
  } finally {
    server?.releaseAll()
    await context.close()
  }
  const where = `${frame.width}x${frame.height}`
  if (failures.length > 0) {
    throw new Error(failures.map((f) => `[${where}] ${f}`).join('; '))
  }
  return steps.map((step) => `[${where}] ${step}`)
}
