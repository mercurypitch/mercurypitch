// Full headless browser party check for the TV end screen (Part A) and
// "Show on TV" for played songs (Part B): 1 TV + 3 made-up phones (Ana host,
// Ben, Clara) at 1920x1080 and 1280x720, running the real PartyRoom in-process
// with no port bound and no real YouTube requests.
//
// Build client assets first (`node workers/party-worker/build-client.mjs`), then:
//   node workers/party-worker/scripts/tv-end-check.mjs [out-dir]

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { micOn, standInMic, tone } from './check-kit.mjs'
import { FAKE_YT } from './fake-youtube.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const publicDir = join(workerDir, 'public')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

const [OUT] = process.argv.slice(2)
if (OUT) mkdirSync(OUT, { recursive: true })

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

const TITLES = {
  vid11111111: {
    title: 'Midnight Ferry (Karaoke)',
    author_name: 'Harbour Band',
  },
  vid22222222: {
    title: 'Lanterns by the Pier (Karaoke)',
    author_name: 'Coastline',
  },
  vid33333333: {
    title: 'Silver Train Home (Karaoke)',
    author_name: 'Night Line',
  },
  vid44444444: {
    title: 'Paper Boats in Rain (Karaoke)',
    author_name: 'East Bay',
  },
}

// Stub YouTube oEmbed lookup in Node so PartyRoom never tries the network.
const origFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input.url
  if (url.includes('youtube.com/oembed')) {
    const id = Object.keys(TITLES).find((k) => url.includes(k))
    const info = id
      ? TITLES[id]
      : { title: 'Evening Song (Karaoke)', author_name: 'Stage' }
    return new Response(JSON.stringify(info), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return origFetch(input, init)
}

async function loadPartyRoom() {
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
  const code = Buffer.from(built.outputFiles[0].contents).toString('base64')
  return import(`data:text/javascript;base64,${code}`)
}

async function launchBrowser() {
  let pw
  try {
    pw = require('playwright')
  } catch {
    pw = require('@playwright/test')
  }
  return pw.chromium.launch({
    headless: true,
    args: ['--class=agent-browser'],
  })
}

/** In-process WebRTC DataChannel bridge for networkless sandbox runs: preserves
 * the real PartyRoom SDP offer/answer flow while delivering pitch frames
 * directly between browser pages in Node. */
function createRtcBridge() {
  const peers = new Map() // channelId -> { offerer: Page, answerer: Page, label: string }
  let seq = 0
  return {
    async attach(page) {
      await page.exposeFunction('__rtcOffer', (label) => {
        seq += 1
        const id = `ch${seq}`
        peers.set(id, { offerer: page, answerer: null, label })
        return id
      })
      await page.exposeFunction('__rtcAnswer', async (id) => {
        const entry = peers.get(id)
        if (!entry) return null
        entry.answerer = page
        return entry.label
      })
      await page.exposeFunction('__rtcOpen', async (id) => {
        const entry = peers.get(id)
        if (!entry) return
        for (const p of [entry.offerer, entry.answerer]) {
          if (p && !p.isClosed()) {
            await p
              .evaluate((cid) => window.__rtcOnOpen?.(cid), id)
              .catch(() => {})
          }
        }
      })
      await page.exposeFunction('__rtcSend', async (id, fromOfferer, data) => {
        const entry = peers.get(id)
        if (!entry) return
        const target = fromOfferer ? entry.answerer : entry.offerer
        if (target && !target.isClosed()) {
          await target
            .evaluate(({ cid, msg }) => window.__rtcOnMsg?.(cid, msg), {
              cid: id,
              msg: data,
            })
            .catch(() => {})
        }
      })
      await page.exposeFunction('__rtcClose', async (id) => {
        const entry = peers.get(id)
        if (!entry) return
        peers.delete(id)
        for (const p of [entry.offerer, entry.answerer]) {
          if (p && !p.isClosed()) {
            await p
              .evaluate((cid) => window.__rtcOnClose?.(cid), id)
              .catch(() => {})
          }
        }
      })
    },
    initScript: () => {
      const channels = new Map()
      window.__rtcOnOpen = (id) => {
        const ch = channels.get(id)
        if (!ch || ch.readyState === 'open') return
        ch.readyState = 'open'
        ch.onopen?.()
      }
      window.__rtcOnMsg = (id, data) => {
        const ch = channels.get(id)
        if (ch && ch.readyState === 'open') ch.onmessage?.({ data })
      }
      window.__rtcOnClose = (id) => {
        const ch = channels.get(id)
        if (!ch || ch.readyState === 'closed') return
        ch.readyState = 'closed'
        ch.onclose?.()
        channels.delete(id)
      }
      window.RTCPeerConnection = class MockRTC extends EventTarget {
        constructor() {
          super()
          this.iceGatheringState = 'new'
          this.connectionState = 'new'
          this.localDescription = null
          this.remoteDescription = null
          this._ch = null
          this._id = null
          this._offerer = false
          this.ondatachannel = null
          this.onicecandidate = null
          this.onicegatheringstatechange = null
          this.onconnectionstatechange = null
        }
        createDataChannel(label) {
          this._offerer = true
          const ch = {
            label,
            readyState: 'connecting',
            bufferedAmount: 0,
            onopen: null,
            onmessage: null,
            onclose: null,
            send: (data) => {
              if (this._id) void window.__rtcSend(this._id, true, data)
            },
            close: () => {
              if (this._id) void window.__rtcClose(this._id)
            },
          }
          this._ch = ch
          return ch
        }
        async createOffer() {
          const label = this._ch ? this._ch.label : 'voice'
          this._id = await window.__rtcOffer(label)
          if (this._ch) channels.set(this._id, this._ch)
          return {
            type: 'offer',
            sdp: `v=0\r\na=mp-ch:${this._id}\r\na=candidate:1 1 udp 1 127.0.0.1 9 typ host\r\n`,
          }
        }
        async setLocalDescription(desc) {
          this.localDescription = desc
          this.iceGatheringState = 'complete'
          setTimeout(() => {
            this.onicegatheringstatechange?.()
            this.onicecandidate?.({ candidate: null })
          }, 10)
        }
        async setRemoteDescription(desc) {
          this.remoteDescription = desc
          const m = /a=mp-ch:(\S+)/.exec(desc.sdp || '')
          if (!m) return
          const id = m[1]
          if (desc.type === 'offer') {
            this._id = id
            const label = (await window.__rtcAnswer(id)) || 'voice'
            const ch = {
              label,
              readyState: 'connecting',
              bufferedAmount: 0,
              onopen: null,
              onmessage: null,
              onclose: null,
              send: (data) => {
                void window.__rtcSend(id, false, data)
              },
              close: () => {
                void window.__rtcClose(id)
              },
            }
            this._ch = ch
            channels.set(id, ch)
            setTimeout(() => this.ondatachannel?.({ channel: ch }), 15)
          } else if (desc.type === 'answer') {
            this.connectionState = 'connected'
            setTimeout(() => void window.__rtcOpen(id), 20)
          }
        }
        async createAnswer() {
          return {
            type: 'answer',
            sdp: `v=0\r\na=mp-ch:${this._id}\r\na=candidate:1 1 udp 1 127.0.0.1 9 typ host\r\n`,
          }
        }
        async getStats() {
          return new Map()
        }
        close() {
          this.connectionState = 'closed'
          if (this._id) void window.__rtcClose(this._id)
        }
      }
    },
  }
}

const fails = []
function check(name, ok, detail) {
  const shown = detail === undefined ? '' : ` ${JSON.stringify(detail)}`
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${shown}`)
  if (!ok) fails.push(name)
}

function attachFakeWebSocket(page, party) {
  return page.routeWebSocket(/\/api\/party\/.*\/ws$/, (ws) => {
    const serverSock = party.open()
    const origSend = serverSock.send.bind(serverSock)
    serverSock.send = (frame) => {
      origSend(frame)
      try {
        ws.send(frame)
      } catch {
        // Page closed.
      }
    }
    const origClose = serverSock.close.bind(serverSock)
    serverSock.close = (code) => {
      origClose(code)
      try {
        ws.close({ code: code ?? 1000 })
      } catch {
        // Already closed.
      }
    }
    ws.onMessage((raw) => {
      if (raw === 'ping') {
        ws.send('pong')
        return
      }
      void party.room.webSocketMessage(serverSock, String(raw))
    })
    ws.onClose(() => {
      void party.room.webSocketClose(serverSock, 1000)
    })
  })
}

const SOUND = tone(60)

function routeContext(context, sessionInfo) {
  return Promise.all([
    context.route('**/iframe_api', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: FAKE_YT }),
    ),
    context.route('**/instrumental.m4a', (route) => {
      const range = /bytes=(\d+)-(\d*)/.exec(
        route.request().headers().range ?? '',
      )
      const from = Number(range?.[1] ?? 0)
      const to = Number(range?.[2] || SOUND.length - 1)
      return route.fulfill({
        status: 206,
        headers: {
          'Content-Type': 'audio/wav',
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${from}-${to}/${SOUND.length}`,
        },
        body: SOUND.subarray(from, to + 1),
      })
    }),
    context.route('**/vocal.m4a', (route) =>
      route.fulfill({ status: 404, body: '' }),
    ),
    context.route('https://party.test/**', (route) => {
      const url = new URL(route.request().url())
      const { pathname } = url
      if (pathname === '/api/party' && route.request().method() === 'POST') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(sessionInfo),
        })
      }
      if (pathname.startsWith('/api/party/')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ code: sessionInfo.code }),
        })
      }
      let rel
      if (pathname === '/tv') rel = 'party/tv.html'
      else if (
        pathname === '/' ||
        pathname.startsWith('/P/') ||
        pathname.startsWith('/H/')
      )
        rel = 'party/index.html'
      else rel = pathname.replace(/^\//, '')
      const full = join(publicDir, rel)
      if (!existsSync(full))
        return route.fulfill({ status: 404, body: 'Not found' })
      return route.fulfill({
        status: 200,
        contentType: MIME[extname(full)] ?? 'application/octet-stream',
        body: readFileSync(full),
      })
    }),
  ])
}

async function openTvPage(browser, party, sessionInfo, viewport, rtc) {
  const context = await browser.newContext({
    viewport,
    ignoreHTTPSErrors: true,
  })
  await context.addInitScript(rtc.initScript)
  await routeContext(context, sessionInfo)
  const page = await context.newPage()
  await rtc.attach(page)
  page.on('pageerror', (err) =>
    fails.push(`TV ${viewport.width} error: ${err.message}`),
  )
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log(`[TV console]`, msg.text())
  })
  await attachFakeWebSocket(page, party)
  await page.goto('https://party.test/tv?awake=0&full=0')
  await page.waitForFunction(
    () =>
      localStorage.getItem('mp-party-tv') !== null &&
      document.getElementById('top')?.className.includes('is-online'),
    null,
    { timeout: 15000 },
  )
  return { context, page }
}

async function openPhone(browser, party, sessionInfo, name, rtc, prepare) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    ignoreHTTPSErrors: true,
  })
  await context.addInitScript(rtc.initScript)
  if (prepare) await context.addInitScript(prepare)
  await routeContext(context, sessionInfo)
  const page = await context.newPage()
  await rtc.attach(page)
  page.on('pageerror', (err) => fails.push(`${name} error: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log(`[${name} console]`, msg.text())
  })
  await attachFakeWebSocket(page, party)
  await page.goto(`https://party.test/P/${sessionInfo.code}`)
  await page.fill('#name-input', name)
  await page.press('#name-input', 'Enter')
  await page.waitForFunction(
    () => document.getElementById('conn-text')?.textContent === 'Connected',
    null,
    { timeout: 10000 },
  )
  return { context, page }
}

const waitScreen = (tv, name, timeout = 12000) =>
  tv.waitForFunction(
    (s) => document.body.className.includes(`screen-${s}`),
    name,
    { timeout },
  )

async function addExample(phone, songId) {
  await phone.click('#tab-ours')
  await phone.click(`[data-song="${songId}"]`)
  await phone.waitForFunction(() =>
    /^Added/.test(document.getElementById('add-status')?.textContent ?? ''),
  )
}

async function addVideo(phone, id) {
  await phone.click('#tab-youtube')
  await phone.fill('#add-input', `https://youtu.be/${id}`)
  await phone.click('#add-button')
  await phone.waitForFunction(() =>
    /^Added/.test(document.getElementById('add-status')?.textContent ?? ''),
  )
}

/** Measures layout, overlaps, minimum font size, voice print, and iframes on #score. */
async function inspectScore(tv) {
  return tv.evaluate(() => {
    const rect = (el) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return r.width === 0 || r.height === 0
        ? null
        : {
            l: Math.round(r.left),
            t: Math.round(r.top),
            r: Math.round(r.right),
            b: Math.round(r.bottom),
            w: Math.round(r.width),
            h: Math.round(r.height),
          }
    }
    const overlap = (a, b) =>
      a && b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t
    const bar = document.getElementById('score-bar')
    const barVisible =
      bar !== null &&
      !bar.classList.contains('is-hidden') &&
      getComputedStyle(bar).opacity !== '0'
    const nextBox = barVisible
      ? rect(document.getElementById('score-next-box'))
      : null
    const actBox = barVisible
      ? rect(document.getElementById('score-act-box'))
      : null
    const orbBox = rect(document.querySelector('#score-orb .orb'))
    const singerBox = rect(document.getElementById('score-singer'))
    const titleBox = rect(document.getElementById('score-title'))
    const fansBox = rect(document.getElementById('score-fans'))
    const faces = [...document.querySelectorAll('#sky img.sky-face')]
      .filter((f) => f.naturalWidth > 0)
      .map((f) => rect(f))
      .filter(Boolean)
    const sky = document.getElementById('sky')
    const corona = sky?.querySelector('.sky-corona') ?? null
    let coronaLit = 0
    if (corona && corona.width > 0) {
      const data = corona
        .getContext('2d')
        .getImageData(0, 0, corona.width, corona.height).data
      let count = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 40) count += 1
      coronaLit = Number((count / (corona.width * corona.height)).toFixed(4))
    }
    const small = []
    for (const el of document.querySelectorAll('#app *')) {
      const own = [...el.childNodes].some(
        (n) => n.nodeType === 3 && n.textContent.trim() !== '',
      )
      const r = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      if (
        !own ||
        r.width === 0 ||
        style.visibility === 'hidden' ||
        Number(style.opacity) === 0
      )
        continue
      const sz = parseFloat(style.fontSize)
      if (sz < innerWidth * 0.0125 - 0.1)
        small.push(`${el.textContent.trim().slice(0, 20)}=${sz.toFixed(1)}`)
    }
    const barBlocks = [nextBox, actBox].filter(Boolean)
    const targets = [orbBox, singerBox, titleBox, fansBox].filter(Boolean)
    const hitsMain = barBlocks.some((b) => targets.some((t) => overlap(b, t)))
    const hitsFace = barBlocks.some((b) => faces.some((f) => overlap(b, f)))
    const orbVal =
      document.querySelector('#score-orb .orb-value')?.textContent?.trim() ?? ''
    const orbUnit =
      document.querySelector('#score-orb .orb-unit')?.textContent?.trim() ?? ''
    const orbLanded =
      document.querySelector('#score-orb .orb.is-landed') !== null
    return {
      screen: document.body.className,
      iframes: document.querySelectorAll('iframe').length,
      vlHidden: document.getElementById('video-lyrics')?.hidden ?? true,
      barVisible,
      nextText:
        document
          .getElementById('score-next-box')
          ?.innerText.replace(/\s+/g, ' ')
          .trim() ?? '',
      ringNum:
        document.getElementById('score-ring-num')?.textContent?.trim() ?? '',
      actText:
        document.getElementById('score-act-label')?.textContent?.trim() ?? '',
      singer:
        document.getElementById('score-singer')?.textContent?.trim() ?? '',
      title: document.getElementById('score-title')?.textContent?.trim() ?? '',
      count:
        document
          .getElementById('score-count')
          ?.innerText.replace(/\s+/g, ' ')
          .trim() ?? '',
      fans:
        document
          .getElementById('score-fans')
          ?.innerText.replace(/\s+/g, ' ')
          .trim() ?? '',
      hasOrb: orbBox !== null,
      orbVal,
      orbUnit,
      orbLanded,
      coronaLit,
      faceCount: faces.length,
      hitsMain,
      hitsFace,
      small,
      overflow: document.documentElement.scrollHeight - innerHeight,
    }
  })
}

async function runViewport(browser, loadMod, vp) {
  const tag = `${vp.width}x${vp.height}`
  const { openRoom, HOST_TOKEN, TV_TOKEN } = loadMod
  const party = await openRoom()
  const sessionInfo = {
    code: 'ABCD2345',
    hostToken: HOST_TOKEN,
    tvToken: TV_TOKEN,
  }

  // Drive room Durable Object alarm automatically in real time.
  const alarmTick = setInterval(() => {
    const at = party.alarm()
    if (at !== null && Date.now() >= at) void party.fireAlarm()
  }, 100)

  const rtc = createRtcBridge()
  const tvObj = await openTvPage(browser, party, sessionInfo, vp, rtc)
  const tv = tvObj.page
  const anaObj = await openPhone(
    browser,
    party,
    sessionInfo,
    'Ana',
    rtc,
    standInMic,
  )
  const benObj = await openPhone(browser, party, sessionInfo, 'Ben', rtc)
  const claraObj = await openPhone(browser, party, sessionInfo, 'Clara', rtc)
  const [ana, ben, clara] = [anaObj.page, benObj.page, claraObj.page]

  const shot = async (page, name) => {
    if (OUT) await page.screenshot({ path: join(OUT, name) })
  }

  try {
    // Give Ana a saved twin so the real voiceprint portrait lights up too.
    await ana.evaluate(() =>
      localStorage.setItem(
        'mercurypitch.voiceprints.v1',
        JSON.stringify([
          { id: '1', takenAt: '2026-12-20T20:00:00.000Z', twin: 'Adele' },
        ]),
      ),
    )

    // Queue: Ana (example scored with mic), Ben (YouTube unscored), Clara (YouTube to skip), Ana (example for "Not scored" few notes).
    await addExample(ana, 'josephine')
    await addVideo(ben, 'vid11111111')
    await addVideo(clara, 'vid22222222')
    await addExample(ana, 'goodbye-to-spring')

    // Start the party on TV (welcome -> intro -> playing Ana's song).
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'intro')
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing')
    await tv.waitForFunction(
      () => document.getElementById('song-audio').currentTime > 0.1,
      null,
      { timeout: 8000 },
    )

    // Turn Ana's phone mic on and sing >=10 real notes of Josephine so we get a real numeric score + voice print!
    await ana.click('[data-act="mic"]')
    await micOn(ana)
    const singData = await tv.evaluate(async () => {
      const res = await fetch('/party/build/songs/josephine.json')
      const { notes } = await res.json()
      const startAt = Math.max(0, notes[0].t0 - 0.5)
      const targetNotes = notes.slice(0, Math.min(16, notes.length))
      const singMs = Math.min(
        13000,
        Math.max(
          7000,
          Math.round(
            (targetNotes[targetNotes.length - 1].t1 - startAt + 1.5) * 1000,
          ),
        ),
      )
      document.getElementById('song-audio').currentTime = startAt
      return { notes: targetNotes, startAt, singMs }
    })
    await tv.waitForTimeout(250)
    const pos1 = await tv.evaluate(() => ({
      position: document.getElementById('song-audio').currentTime,
      at: Date.now(),
    }))
    await ana.evaluate((d) => window.sing({ ...d, behind: 0.25, off: 0 }), {
      notes: singData.notes,
      ...pos1,
    })

    // Ben and Clara cheer while Ana sings.
    await ben.click('#cheer')
    await ben.click('#cheer')
    await clara.click('#cheer')
    await tv.waitForTimeout(singData.singMs)

    // Jump to end of audio so Ana's song finishes naturally with score + voice print!
    await tv.evaluate(() => {
      const audio = document.getElementById('song-audio')
      audio.currentTime = Math.max(0, audio.duration - 0.15)
    })
    await waitScreen(tv, 'score', 12000)
    await tv.waitForFunction(
      () => document.querySelector('#score-orb .orb.is-landed') !== null,
      null,
      { timeout: 5000 },
    )

    // Right after orb lands, reveal animation is still running -> score-bar stays hidden so full 15s wait follows!
    const duringReveal = await inspectScore(tv)
    check(
      `${tag} 1a: scored card with real voice print hides countdown bar during reveal`,
      duringReveal.hasOrb &&
        /\d+%/.test(duringReveal.orbVal) &&
        duringReveal.coronaLit > 0 &&
        !duringReveal.barVisible &&
        duringReveal.iframes === 0,
      duringReveal,
    )

    // Wait for reveal to finish (7s or 10.5s depending on score) -> 15s countdown bar appears cleanly!
    await tv.waitForFunction(
      () =>
        !document.getElementById('score-bar')?.classList.contains('is-hidden'),
      null,
      { timeout: 14000 },
    )
    await tv.waitForTimeout(450)
    const counting = await inspectScore(tv)
    const secsBeforeCheer = Number(counting.ringNum)
    check(
      `${tag} 1b: counting after reveal shows Next + ring (12..15s) + Stay here, clear of orb/faces/type>=1.25vw`,
      counting.barVisible &&
        counting.nextText.includes('Next:') &&
        counting.nextText.includes('Ben') &&
        counting.nextText.includes('Midnight Ferry') &&
        secsBeforeCheer >= 12 &&
        secsBeforeCheer <= 15 &&
        counting.actText === 'Stay here' &&
        !counting.hitsMain &&
        !counting.hitsFace &&
        counting.small.length === 0 &&
        counting.overflow <= 0,
      counting,
    )
    await shot(tv, `tv-${vp.width}-01-counting.png`)

    // Cheering while card stands updates count without resetting countdown!
    const alarmBeforeCheer = party.alarm()
    await clara.click('#cheer')
    await tv.waitForTimeout(700)
    const afterCheer = await inspectScore(tv)
    check(
      `${tag} 1c: cheers work during end card without altering deadline`,
      party.alarm() === alarmBeforeCheer && afterCheer.fans.includes('4'),
      {
        alarmBefore: alarmBeforeCheer,
        alarmAfter: party.alarm(),
        fans: afterCheer.fans,
      },
    )

    // Test TV reload in the middle of counting!
    await tv.reload()
    await waitScreen(tv, 'score', 10000)
    await tv.waitForFunction(
      () =>
        !document.getElementById('score-bar')?.classList.contains('is-hidden'),
      null,
      { timeout: 5000 },
    )
    await tv.waitForFunction(
      () => document.querySelector('#score-orb .orb.is-landed') !== null,
      null,
      { timeout: 4000 },
    )
    await tv.waitForTimeout(500)
    const reloadCounting = await inspectScore(tv)
    check(
      `${tag} 2: TV reload during counting restores same card, ring, no voice print, no error`,
      reloadCounting.barVisible &&
        reloadCounting.hasOrb &&
        reloadCounting.orbVal === counting.orbVal &&
        reloadCounting.coronaLit === 0 &&
        Number(reloadCounting.ringNum) >= 1 &&
        Number(reloadCounting.ringNum) <= secsBeforeCheer,
      reloadCounting,
    )
    await shot(tv, `tv-${vp.width}-02-reload-counting.png`)

    // Hold on TV with OK (Enter) -> switches to Held + Continue!
    await tv.keyboard.press('Enter')
    await tv.waitForFunction(
      () =>
        document.getElementById('score-act-label')?.textContent === 'Continue',
      null,
      { timeout: 5000 },
    )
    await tv.waitForTimeout(250)
    const heldTv = await inspectScore(tv)
    const phoneHeld = await ana.evaluate(
      () => document.getElementById('after-status')?.textContent ?? '',
    )
    check(
      `${tag} 3: OK on TV holds card (Stay here -> Held + Continue) and syncs phones`,
      heldTv.barVisible &&
        heldTv.nextText.includes('Held') &&
        heldTv.nextText.includes('Ben') &&
        heldTv.actText === 'Continue' &&
        phoneHeld === 'Held' &&
        !heldTv.hitsMain &&
        !heldTv.hitsFace,
      { heldTv, phoneHeld },
    )
    await shot(tv, `tv-${vp.width}-03-held-tv.png`)

    // Reload TV during Held -> comes straight back held!
    await tv.reload()
    await waitScreen(tv, 'score', 10000)
    await tv.waitForFunction(
      () => document.querySelector('#score-orb .orb.is-landed') !== null,
      null,
      { timeout: 4000 },
    )
    await tv.waitForTimeout(500)
    const reloadHeld = await inspectScore(tv)
    check(
      `${tag} 4: TV reload during held returns directly to Held card`,
      reloadHeld.barVisible &&
        reloadHeld.nextText.includes('Held') &&
        reloadHeld.actText === 'Continue',
      reloadHeld,
    )
    await shot(tv, `tv-${vp.width}-04-reload-held.png`)

    // Press OK on TV again -> continues to Ben's YouTube video!
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'intro', 8000)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing', 8000)
    const ytBeforeEnd = await tv.evaluate(
      () => document.querySelectorAll('iframe').length,
    )
    check(`${tag} 5a: YouTube video plays inside iframe`, ytBeforeEnd === 1, {
      ytBeforeEnd,
    })

    // While Ben is singing: check Part B disabled reason on host phone under Played!
    await ana.click('#played [data-act="open-played"]')
    const whyWhileSinging = await ana.evaluate(() => ({
      why: document.querySelector('.played-why')?.textContent?.trim() ?? '',
      hasShow: document.querySelector('[data-act="show-played"]') !== null,
      hasAgain:
        document.querySelector('.played-actions [data-act="again"]') !== null,
    }))
    check(
      `${tag} 5b: while somebody sings, Played row explains why Show on TV isn't offered`,
      !whyWhileSinging.hasShow &&
        whyWhileSinging.why.length > 0 &&
        whyWhileSinging.hasAgain,
      whyWhileSinging,
    )
    if (vp.width === 1920) {
      await ana.locator('#played-section').scrollIntoViewIfNeeded()
      await shot(ana, 'phone-played-while-singing.png')
    }

    // End Ben's uncheered YouTube video -> YouTube iframe MUST be gone BEFORE card comes; no orb, no 0%, no 0 cheers!
    await tv.evaluate(() => window.__end())
    await waitScreen(tv, 'score', 8000)
    await tv.waitForFunction(
      () =>
        !document.getElementById('score-bar')?.classList.contains('is-hidden'),
      null,
      { timeout: 5000 },
    )
    await tv.waitForTimeout(450)
    const ytCard = await inspectScore(tv)
    check(
      `${tag} 5c: unscored uncheered YouTube video removes iframe, shows no orb/0%/0 cheers, counts 15s`,
      ytCard.iframes === 0 &&
        ytCard.vlHidden &&
        !ytCard.hasOrb &&
        ytCard.count === '' &&
        ytCard.fans === '' &&
        ytCard.singer === 'Ben' &&
        ytCard.title.includes('Midnight Ferry') &&
        ytCard.barVisible &&
        ytCard.nextText.includes('Clara') &&
        !ytCard.hitsMain &&
        ytCard.small.length === 0,
      ytCard,
    )
    await shot(tv, `tv-${vp.width}-05-unscored-video.png`)

    // Hold from host phone ("Stay here") -> TV switches to Held + Continue!
    await ana.click('#now [data-act="hold"]')
    await tv.waitForFunction(
      () =>
        document.getElementById('score-act-label')?.textContent === 'Continue',
      null,
      { timeout: 5000 },
    )
    await tv.waitForTimeout(250)
    const heldPhone = await inspectScore(tv)
    check(
      `${tag} 6: Stay here on host phone holds TV card`,
      heldPhone.nextText.includes('Held') && heldPhone.actText === 'Continue',
      heldPhone,
    )
    await shot(tv, `tv-${vp.width}-06-held-phone.png`)

    // Continue from host phone -> Clara's YouTube video starts.
    await ana.click('#now [data-act="continue"]')
    await waitScreen(tv, 'intro', 8000)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing', 8000)

    // Skip on TV (ArrowRight twice) -> straight to Ana's next song (NO end card)!
    await tv.keyboard.press('ArrowRight')
    await tv.waitForTimeout(150)
    await tv.keyboard.press('ArrowRight')
    await waitScreen(tv, 'intro', 8000)
    const introAfterSkip = await tv.evaluate(
      () => document.getElementById('intro-title')?.textContent?.trim() ?? '',
    )
    check(
      `${tag} 7: Skip goes straight to next song without an end card`,
      introAfterSkip.includes('Goodbye to Spring'),
      { introAfterSkip },
    )

    // Turn "Next song by itself" OFF on host phone while Ana's song plays, and sing too few notes -> "Not scored" + Held!
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing', 8000)
    await tv.waitForFunction(
      () => document.getElementById('song-audio').currentTime > 0.1,
      null,
      { timeout: 8000 },
    )
    await ana.click('[data-act="auto-advance"]')
    await ana.waitForFunction(
      () =>
        document
          .querySelector('[data-act="auto-advance"]')
          ?.getAttribute('aria-checked') === 'false',
    )
    // Add one more song so queue is non-empty when switch-off song ends -> lands in Held (not Waiting)!
    await ben.evaluate(() => {})
    await addVideo(ben, 'vid33333333')

    // Connect mic and sing only 2 notes (too few notes to count) -> "Not scored" + Held (switch off)!
    await ana.click('[data-act="mic"]')
    await micOn(ana)
    const briefData = await tv.evaluate(async () => {
      const res = await fetch('/party/build/songs/goodbye-to-spring.json')
      const { notes } = await res.json()
      const startAt = Math.max(0, notes[0].t0 - 0.5)
      const picked = notes.slice(0, 2)
      const singMs = Math.max(
        2500,
        Math.round((picked[picked.length - 1].t1 - startAt + 1.2) * 1000),
      )
      document.getElementById('song-audio').currentTime = startAt
      return { notes: picked, singMs }
    })
    await tv.waitForTimeout(200)
    const posBrief = await tv.evaluate(() => ({
      position: document.getElementById('song-audio').currentTime,
      at: Date.now(),
    }))
    await ana.evaluate((d) => window.sing({ ...d, behind: 0.25, off: 0 }), {
      notes: briefData.notes,
      ...posBrief,
    })
    await tv.waitForTimeout(briefData.singMs)
    await tv.evaluate(() => {
      const audio = document.getElementById('song-audio')
      audio.currentTime = Math.max(0, audio.duration - 0.15)
    })
    await waitScreen(tv, 'score', 12000)
    await tv.waitForFunction(
      () => document.querySelector('#score-orb .orb.is-landed') !== null,
      null,
      { timeout: 5000 },
    )
    await tv.waitForTimeout(450)
    const switchOffCard = await inspectScore(tv)
    check(
      `${tag} 8: switch off ends song in Held with "Not scored" + reason`,
      switchOffCard.hasOrb &&
        switchOffCard.orbVal === 'Not scored' &&
        switchOffCard.orbUnit === 'Too few notes to count' &&
        switchOffCard.barVisible &&
        switchOffCard.nextText.includes('Held') &&
        switchOffCard.actText === 'Continue',
      switchOffCard,
    )
    await shot(tv, `tv-${vp.width}-07-switch-off-not-scored.png`)

    // Continue -> Ben's Silver Train Home plays (now queue is EMPTY) -> ends -> Waiting with party code!
    await ana.click('#now [data-act="continue"]')
    await waitScreen(tv, 'intro', 8000)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing', 8000)
    // Turn switch back ON before ending with empty queue so adding a song starts 15s countdown!
    await ana.click('[data-act="auto-advance"]')
    await ana.waitForFunction(
      () =>
        document
          .querySelector('[data-act="auto-advance"]')
          ?.getAttribute('aria-checked') === 'true',
    )
    await clara.click('#cheer')
    await clara.click('#cheer')
    await tv.waitForTimeout(700)
    await tv.evaluate(() => window.__end())
    await waitScreen(tv, 'score', 8000)
    await tv.waitForTimeout(450)
    const waitingCard = await inspectScore(tv)
    check(
      `${tag} 9a: empty queue stays on end card with party code and Add the next song`,
      waitingCard.barVisible &&
        waitingCard.nextText.includes('Add the next song') &&
        waitingCard.nextText.includes('ABCD-2345') &&
        waitingCard.count.includes('2') &&
        !waitingCard.hitsMain &&
        waitingCard.small.length === 0,
      waitingCard,
    )
    await shot(tv, `tv-${vp.width}-08-waiting.png`)

    // Reload TV during waiting -> restores party code + Add the next song + cheers!
    await tv.reload()
    await waitScreen(tv, 'score', 10000)
    await tv.waitForTimeout(450)
    const reloadWaiting = await inspectScore(tv)
    check(
      `${tag} 9b: TV reload during waiting restores card with party code and Add the next song`,
      reloadWaiting.barVisible &&
        reloadWaiting.nextText.includes('Add the next song') &&
        reloadWaiting.nextText.includes('ABCD-2345'),
      reloadWaiting,
    )
    await shot(tv, `tv-${vp.width}-09-reload-waiting.png`)

    // Clara adds a song while waiting (switch ON) -> 15s countdown starts on the same card!
    await addVideo(clara, 'vid44444444')
    await tv.waitForFunction(
      () =>
        document.getElementById('score-ring-num')?.textContent?.trim() !== '',
      null,
      { timeout: 5000 },
    )
    const addedWhileWaiting = await inspectScore(tv)
    check(
      `${tag} 9c: adding a song while waiting starts 15s countdown with who is next`,
      addedWhileWaiting.barVisible &&
        addedWhileWaiting.nextText.includes('Clara') &&
        addedWhileWaiting.nextText.includes('Paper Boats') &&
        Number(addedWhileWaiting.ringNum) >= 13 &&
        Number(addedWhileWaiting.ringNum) <= 15,
      addedWhileWaiting,
    )

    // Click on TV holds the card (verifies pointer click on TV too!), then host continues!
    await tv.mouse.click(vp.width / 2, vp.height / 2)
    await tv.waitForFunction(
      () =>
        document.getElementById('score-act-label')?.textContent === 'Continue',
    )
    await ana.click('#now [data-act="continue"]')
    await waitScreen(tv, 'intro', 8000)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing', 8000)

    // Sing Josephine once more with mic? No — let's keep Ana's first song fresh by singing a quick new scored song so TV has its voice print in memory right before Part B!
    await addExample(ana, 'nothing-in-the-dark')
    // Skip Clara's video -> Ana's Nothing in the Dark starts!
    await tv.keyboard.press('ArrowRight')
    await tv.waitForTimeout(150)
    await tv.keyboard.press('ArrowRight')
    await waitScreen(tv, 'intro', 8000)
    await tv.keyboard.press('Enter')
    await waitScreen(tv, 'playing', 8000)
    await tv.waitForFunction(
      () => document.getElementById('song-audio').currentTime > 0.1,
      null,
      { timeout: 8000 },
    )
    await ana.click('[data-act="mic"]')
    await micOn(ana)
    const singData2 = await tv.evaluate(async () => {
      const res = await fetch('/party/build/songs/nothing-in-the-dark.json')
      const { notes } = await res.json()
      const startAt = Math.max(0, notes[0].t0 - 0.5)
      const targetNotes = notes.slice(0, Math.min(16, notes.length))
      const singMs = Math.min(
        13000,
        Math.max(
          7000,
          Math.round(
            (targetNotes[targetNotes.length - 1].t1 - startAt + 1.5) * 1000,
          ),
        ),
      )
      document.getElementById('song-audio').currentTime = startAt
      return { notes: targetNotes, singMs }
    })
    await tv.waitForTimeout(250)
    const pos2 = await tv.evaluate(() => ({
      position: document.getElementById('song-audio').currentTime,
      at: Date.now(),
    }))
    await ana.evaluate((d) => window.sing({ ...d, behind: 0.25, off: 0 }), {
      notes: singData2.notes,
      ...pos2,
    })
    await ben.click('#cheer')
    await ben.click('#cheer')
    await tv.waitForTimeout(singData2.singMs)
    await tv.evaluate(() => {
      const audio = document.getElementById('song-audio')
      audio.currentTime = Math.max(0, audio.duration - 0.15)
    })
    await waitScreen(tv, 'score', 12000)
    // Dismiss its card to empty stage -> now TV still holds its voice print in memory!
    await ana.click('#now [data-act="continue"]')
    await waitScreen(tv, 'idle', 8000)

    // Part B: Host taps the newest played song ("Nothing in the Dark") -> offers "Show on TV" beside "Sing again"!
    await ana.click('#played li:first-child [data-act="open-played"]')
    const playedMenu = await ana.evaluate(() => ({
      hasShow:
        document.querySelector('.played-actions [data-act="show-played"]') !==
        null,
      hasAgain:
        document.querySelector('.played-actions [data-act="again"]') !== null,
      showText:
        document
          .querySelector('.played-actions [data-act="show-played"]')
          ?.innerText.trim() ?? '',
      againText:
        document
          .querySelector('.played-actions [data-act="again"]')
          ?.innerText.trim() ?? '',
    }))
    check(
      `${tag} 10a: host tapping Played row sees Show on TV beside Sing again`,
      playedMenu.hasShow &&
        playedMenu.hasAgain &&
        playedMenu.showText === 'Show on TV' &&
        playedMenu.againText === 'Sing again',
      playedMenu,
    )
    if (vp.width === 1920) {
      await ana.locator('#played-section').scrollIntoViewIfNeeded()
      await shot(ana, 'phone-played-actions.png')
    }

    // Tap "Show on TV" -> TV shows card WITH voice print, count-up <= 1s, always held!
    const tShow = Date.now()
    await ana.click('.played-actions [data-act="show-played"]')
    await waitScreen(tv, 'score', 5000)
    await tv.waitForFunction(
      () => document.querySelector('#score-orb .orb.is-landed') !== null,
      null,
      { timeout: 3000 },
    )
    const countUpMs = Date.now() - tShow
    await tv.waitForTimeout(1600) // Let portraits come in so we see the full replay card!
    const replayWithPrint = await inspectScore(tv)
    check(
      `${tag} 10b: Show on TV with print renders orb, voice corona, cheers, fast count-up (<=1s), always held`,
      replayWithPrint.hasOrb &&
        /\d+%/.test(replayWithPrint.orbVal) &&
        replayWithPrint.coronaLit > 0 &&
        replayWithPrint.fans.includes('2') &&
        replayWithPrint.barVisible &&
        replayWithPrint.nextText.includes('Played earlier') &&
        replayWithPrint.actText === 'Close' &&
        countUpMs <= 1600 &&
        !replayWithPrint.hitsMain &&
        !replayWithPrint.hitsFace,
      { countUpMs, ...replayWithPrint },
    )
    await shot(tv, `tv-${vp.width}-10-show-on-tv-with-print.png`)

    // Reload TV during Show on TV -> voice print is gone, bubble renders cleanly without print, zero errors!
    await tv.reload()
    await waitScreen(tv, 'score', 10000)
    await tv.waitForFunction(
      () => document.querySelector('#score-orb .orb.is-landed') !== null,
      null,
      { timeout: 4000 },
    )
    await tv.waitForTimeout(1400)
    const replayNoPrint = await inspectScore(tv)
    check(
      `${tag} 10c: Show on TV after reload renders bubble cleanly without voice print and no errors`,
      replayNoPrint.hasOrb &&
        replayNoPrint.orbVal === replayWithPrint.orbVal &&
        replayNoPrint.coronaLit === 0 &&
        replayNoPrint.fans.includes('2') &&
        replayNoPrint.nextText.includes('Played earlier') &&
        replayNoPrint.actText === 'Close',
      replayNoPrint,
    )
    await shot(tv, `tv-${vp.width}-11-show-on-tv-reloaded-no-print.png`)

    // Escape (Back) on TV closes the replayed card cleanly back to idle!
    await tv.keyboard.press('Escape')
    await waitScreen(tv, 'idle', 5000)
    check(`${tag} 10d: Back closes replayed card to empty stage`, true)
  } finally {
    clearInterval(alarmTick)
    await Promise.all([
      tvObj.context.close(),
      anaObj.context.close(),
      benObj.context.close(),
      claraObj.context.close(),
    ])
  }
}

const loadMod = await loadPartyRoom()
const browser = await launchBrowser()
try {
  for (const vp of [
    { width: 1920, height: 1080 },
    { width: 1280, height: 720 },
  ]) {
    await runViewport(browser, loadMod, vp)
  }
} finally {
  await browser.close()
}

if (fails.length > 0) {
  console.log(`FAILED tv-end-check: ${fails.join(' | ')}`)
  process.exitCode = 1
} else {
  console.log('ALL OK tv-end-check')
}
