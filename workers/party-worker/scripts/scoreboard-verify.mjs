// Verifies out/scoreboard/b.html in headless Chromium in fast split modes:
//   node workers/party-worker/scripts/scoreboard-verify.mjs --mode <mode> [out-dir]
// Modes:
//   layout         : 0 px box diff vs b-v11.html, 0 requests/errors, memory <= 45 MB
//   60s            : 60-second check at 4 Hz (fixed round 2,1,0..., standing 5..7.5 s)
//   contrast       : WCAG text contrast >= 4.5:1 across 3, 8, 20 singers
//   perf           : 1x and 6x CPU throttle live FPS while two changes overlap
//   phone          : 390x844, 360x800, 844x390 touch, hidden 60 s, phone rotation
//   phone-extra    : iframe (390x844) + prefers-reduced-motion (desktop & phone)
//   strips-wet     : 4 single-row 9-frame wet-paint strips + brightness metrics
//   strips-patches : 4 single-row 9-frame travelling-patches strips + slice/brightness
//   shots          : 1080p full-page mid-change screenshot (+ backdrop mid-change)

import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const repoDir = join(workerDir, '../..')
const require = createRequire(import.meta.url)

function parseArgs() {
  const args = process.argv.slice(2)
  let mode = 'all'
  let outDir = join(repoDir, 'out/scoreboard')
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--mode' && args[i + 1]) {
      mode = args[i + 1]
      i += 1
    } else if (!args[i].startsWith('--')) {
      outDir = args[i]
    }
  }
  return { mode, outDir }
}

const { mode: MODE, outDir: OUT } = parseArgs()
const SHOTS = join(OUT, 'shots')
mkdirSync(SHOTS, { recursive: true })
const FILE_URL = pathToFileURL(join(OUT, 'b.html')).href
const V11_URL = pathToFileURL(join(OUT, 'b-v11.html')).href

const STRIP_PAIRS = [
  { id: 'adele-barry-white', a: 'adele', b: 'barry-white', seed: 1.7 },
  { id: 'sinatra-elvis', a: 'sinatra', b: 'elvis', seed: 4.8 },
  { id: 'adele-freddie', a: 'adele', b: 'freddie', seed: 7.9 },
  {
    id: 'whitney-houston-dolly-parton',
    a: 'whitney-houston',
    b: 'dolly-parton',
    seed: 11.0,
  },
]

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

function percentile(sorted, p) {
  if (sorted.length === 0) return 0
  const idx = Math.min(
    sorted.length - 1,
    Math.floor((p / 100) * (sorted.length - 1)),
  )
  return sorted[idx]
}

async function openPrepared(ctx, url, count, waitPrep = true) {
  const page = await ctx.newPage()
  await page.goto(`${url}?n=${count}`)
  await page.evaluate(() => document.fonts.ready)
  if (waitPrep) {
    await page.evaluate(() => window.__sb.whenPrepared())
  }
  return page
}

async function readLayoutBoxes(page) {
  return page.evaluate(() => {
    const boxOf = (el) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.left),
        y: Math.round(r.top),
        w: Math.round(r.width),
        h: Math.round(r.height),
      }
    }
    const runners = [...document.querySelectorAll('.runner-card, .trio-card')]
    const rows = [...document.querySelectorAll('.lb-row')]
    const scores = [...document.querySelectorAll('.lb-score')]
    const medals = [...document.querySelectorAll('.medal-svg')]
    return {
      p1Orb: boxOf(document.querySelector('#champ-orb .orb')),
      p1Plate: boxOf(document.querySelector('.champ-plate')),
      p1Medal: boxOf(medals[0]),
      p2Orb: boxOf(runners[0]?.querySelector('.orb')),
      p2Plate: boxOf(runners[0]?.querySelector('.runner-plate, .trio-info')),
      p2Medal: boxOf(medals[1]),
      p3Orb: boxOf(runners[1]?.querySelector('.orb')),
      p3Plate: boxOf(runners[1]?.querySelector('.runner-plate, .trio-info')),
      p3Medal: boxOf(medals[2]),
      firstRow: boxOf(rows[0]),
      lastRow: boxOf(rows[rows.length - 1]),
      firstScore: boxOf(scores[0]),
      lastScore: boxOf(scores[scores.length - 1]),
    }
  })
}

function maxBoxDelta(boxesA, boxesB) {
  let maxDeltaPx = 0
  let worstKey = null
  for (const key of Object.keys(boxesA)) {
    const a = boxesA[key]
    const b = boxesB[key]
    if (!a || !b) continue
    const d = Math.max(
      Math.abs(b.x - a.x),
      Math.abs(b.y - a.y),
      Math.abs(b.x + b.w - (a.x + a.w)),
      Math.abs(b.y + b.h - (a.y + a.h)),
    )
    if (d > maxDeltaPx) {
      maxDeltaPx = d
      worstKey = key
    }
  }
  return { maxDeltaPx, worstKey }
}

async function runLayoutAudit(browser) {
  const cases = [
    { name: '1080-n3', w: 1920, h: 1080, n: 3 },
    { name: '1080-n8', w: 1920, h: 1080, n: 8 },
    { name: '1180-n8', w: 1180, h: 820, n: 8 },
    { name: '390-n8', w: 390, h: 844, n: 8 },
    { name: '1080-n20', w: 1920, h: 1080, n: 20 },
  ]
  const layoutVsV11 = {}
  const externalRequests = []
  const errors = []
  let memory20 = null

  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const pRef = await ctx.newPage()
  const pNow = await ctx.newPage()
  pNow.on('request', (req) => {
    const u = req.url()
    if (u.split('?')[0] !== FILE_URL && !u.startsWith('data:')) {
      externalRequests.push(u)
    }
  })
  pNow.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  pNow.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console.error: ${m.text()}`)
  })
  await Promise.all([pRef.goto(`${V11_URL}?n=3`), pNow.goto(`${FILE_URL}?n=3`)])
  await Promise.all([
    pRef.evaluate(() => document.fonts.ready),
    pNow.evaluate(() => document.fonts.ready),
  ])

  for (const tc of cases) {
    await pRef.setViewportSize({ width: tc.w, height: tc.h })
    await pNow.setViewportSize({ width: tc.w, height: tc.h })
    await pRef.evaluate((n) => window.__sb.setCount(n), tc.n)
    await pNow.evaluate((n) => window.__sb.setCount(n), tc.n)
    if (tc.name === '1080-n20') {
      await pNow.evaluate(() => window.__sb.whenPrepared())
      memory20 = await pNow.evaluate(() => window.__sb.getMemory())
    }
    layoutVsV11[tc.name] = maxBoxDelta(
      await readLayoutBoxes(pRef),
      await readLayoutBoxes(pNow),
    )
  }
  await ctx.close()
  return { layoutVsV11, externalRequests, errors, memory20 }
}

function summarizeScheduleTiming(schedEvents, slotCount) {
  const bySlot = {}
  for (const ev of schedEvents) {
    if (!bySlot[ev.slot]) bySlot[ev.slot] = []
    bySlot[ev.slot].push(ev)
  }
  const stands = []
  for (const list of Object.values(bySlot)) {
    for (let i = 1; i < list.length; i += 1) {
      stands.push(Number((list[i].startT - list[i - 1].endT).toFixed(2)))
    }
  }
  const starts = schedEvents.map((e) => e.startT).sort((a, b) => a - b)
  const gaps = starts.slice(1).map((v, idx) => Number((v - starts[idx]).toFixed(2)))
  const firstBySlot = {}
  for (const ev of schedEvents) {
    if (!(ev.slot in firstBySlot)) firstBySlot[ev.slot] = ev
  }
  const coveredAll = Object.keys(firstBySlot).length === slotCount
  const firstStartAll = coveredAll
    ? Math.max(...Object.values(firstBySlot).map((e) => e.startT))
    : null
  const firstEndAll = coveredAll
    ? Math.max(...Object.values(firstBySlot).map((e) => e.endT))
    : null
  const order = schedEvents.map((e) => e.slot)
  const fixed3 =
    slotCount === 3 && order.every((sl, idx) => sl === [2, 1, 0][idx % 3])
  return {
    totalChangesIn60s: schedEvents.length,
    shortestStandingAfterCompleteSec: stands.length ? Math.min(...stands) : null,
    longestStandingAfterCompleteSec: stands.length ? Math.max(...stands) : null,
    longestGapWithoutChangeStartSec: gaps.length ? Math.max(...gaps) : null,
    avgGapBetweenChangeStartsSec: gaps.length
      ? Number((gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(2))
      : null,
    timeUntilAllChangedStartSec:
      firstStartAll !== null ? Number(firstStartAll.toFixed(2)) : null,
    timeUntilAllChangedCompleteSec:
      firstEndAll !== null ? Number(firstEndAll.toFixed(2)) : null,
    fixedRoundOrderVerified: slotCount === 3 ? fixed3 : null,
    swapOrderSlots: order,
  }
}

async function sample60sAt4Hz(page) {
  const raw = await page.evaluate(() => {
    const area = (a, b) => {
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      return w > 0 && h > 0 ? w * h : 0
    }
    const slotDefs = window.__sb.getSlots()
    const roster = window.__sb.getRoster()
    const schedEvents = window.__sb
      .getScheduleEvents()
      .filter((e) => e.startT <= 60)
    const uiRects = [
      ...document.querySelectorAll(
        '.orb, .singer-ball, .unscored-orb, .medal-svg, .singer-name, .hero-name, .champ-meta, .champ-song, .runner-meta, .lb-sub, .lb-score, .lb-bar, .lb-rank, .trio-song, .trio-meta, .trio-bar, .champ-bar, .sb-head, .trial-strip',
      ),
    ]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)

    const frames = []
    for (let step = 0; step <= 240; step += 1) {
      window.__sb.evalAt(step * 0.25)
      frames.push(window.__sb.getPortraits())
    }
    const maxUiArea = (box) => {
      let best = 0
      for (const ui of uiRects) best = Math.max(best, area(box, ui))
      return best
    }
    return {
      slotDefs,
      rosterSize: roster.length,
      schedEvents,
      frames: frames.map((ps) =>
        ps.map((p) => {
          const chk = p.mode === 'backdrop' ? p.eyesBox : p.coreFaceBox
          const outOfBounds =
            chk.left < 0 || chk.right > p.vw || chk.top < 0 || chk.bottom > p.vh
          return {
            slotIdx: p.slotIdx,
            mode: p.mode,
            face: p.face,
            toFace: p.toFace,
            phase: p.phase,
            morphKind: p.morphKind,
            morphProgress: p.morphProgress,
            opacity: p.opacity,
            glowOpacity: p.glowOpacity,
            brightUiOverlapPx2: p.brightUiOverlapPx2 || 0,
            uiArea: maxUiArea(chk),
            outOfBounds,
          }
        }),
      ),
    }
  })

  const stats = analyzeFrames(raw.frames, raw.rosterSize)
  const timing = summarizeScheduleTiming(raw.schedEvents, raw.slotDefs.length)
  return {
    slots: raw.slotDefs.length,
    renderer: raw.slotDefs[0]?.renderer || 'none',
    changeDurationSec: raw.slotDefs[0]?.morphDurationSec || null,
    heightsPx: raw.slotDefs.map((s) => s.h),
    rosterSize: raw.rosterSize,
    ...timing,
    ...stats,
  }
}

function analyzeFrames(frames, rosterSize) {
  let maxChangesAtOnce = 0
  let maxDupes = 0
  let earlyRepeats = 0
  let clipped = 0
  let worstFaceOnUiPx2 = 0
  let worstBrightUiOverlapPx2 = 0
  let backdropMaxGlow = 0
  const backdropStandingOpacities = new Set()
  const morphKindsSeen = {}
  const uniqueFacesShown = new Set()
  const seenRound = new Set()
  const prevPhase = {}
  const prevFace = {}

  for (const ps of frames) {
    const visible = ps.filter((p) => p.opacity > 0.1)
    const morphing = visible.filter((p) => p.phase === 'morphing')
    maxChangesAtOnce = Math.max(maxChangesAtOnce, morphing.length)
    const active = new Set()
    let dupes = 0

    for (const a of visible) {
      uniqueFacesShown.add(a.face)
      if (a.toFace) uniqueFacesShown.add(a.toFace)
      if (a.morphKind) {
        morphKindsSeen[a.morphKind] = (morphKindsSeen[a.morphKind] || 0) + 1
      }
      if (a.mode === 'backdrop') {
        if (a.phase === 'standing') backdropStandingOpacities.add(a.opacity)
        backdropMaxGlow = Math.max(backdropMaxGlow, a.glowOpacity)
      } else {
        worstBrightUiOverlapPx2 = Math.max(
          worstBrightUiOverlapPx2,
          a.brightUiOverlapPx2,
        )
      }
      const shown =
        a.phase === 'morphing' && a.morphProgress >= 0.5 && a.toFace
          ? a.toFace
          : a.face
      if (active.has(shown)) dupes += 1
      active.add(shown)
      if (a.outOfBounds) clipped += 1
      worstFaceOnUiPx2 = Math.max(worstFaceOnUiPx2, a.uiArea)

      const arrival = trackArrival(a, prevFace, prevPhase)
      if (arrival) {
        if (seenRound.has(arrival)) {
          if (seenRound.size < rosterSize) earlyRepeats += 1
          else seenRound.clear()
        }
        seenRound.add(arrival)
        prevFace[a.slotIdx] = arrival
      }
      prevPhase[a.slotIdx] = a.phase
    }
    maxDupes = Math.max(maxDupes, dupes)
  }

  return {
    maxChangesAtOnce,
    uniqueFacesShownIn60s: uniqueFacesShown.size,
    morphKindsSeen,
    backdropStandingOpacities: [...backdropStandingOpacities],
    backdropMaxGlow: Number(backdropMaxGlow.toFixed(2)),
    worstBrightUiOverlapPx2,
    dupes: maxDupes,
    earlyRepeats,
    clipped,
    worstFaceOnUiPx2: Math.round(worstFaceOnUiPx2),
  }
}

function trackArrival(a, prevFace, prevPhase) {
  const arrival = !(a.slotIdx in prevFace)
    ? a.face
    : a.phase === 'morphing' && prevPhase[a.slotIdx] !== 'morphing'
      ? a.toFace
      : null
  return arrival && arrival !== prevFace[a.slotIdx] ? arrival : null
}

async function run60sSingle(browser, w, h, n) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
  })
  const page = await openPrepared(ctx, FILE_URL, n)
  const res = await sample60sAt4Hz(page)
  await ctx.close()
  return res
}

async function run60sAudit(browser) {
  return {
    sample1080: {
      3: await run60sSingle(browser, 1920, 1080, 3),
      8: await run60sSingle(browser, 1920, 1080, 8),
      20: await run60sSingle(browser, 1920, 1080, 20),
    },
    sample1180_n8: await run60sSingle(browser, 1180, 820, 8),
  }
}

async function measureContrastAt(page, timestamps) {
  const selector = [
    '.singer-name',
    '.hero-name',
    '.champ-meta',
    '.champ-song',
    '.runner-meta',
    '.lb-sub',
    '.lb-score',
    '.lb-rank span',
    '.trio-song',
    '.trio-meta',
    '.sb-brand span',
    '.sb-totals',
    '.corner-btn',
  ].join(',')
  let worst = { ratio: 99, detail: null }

  await page.addStyleTag({
    content:
      'body.measure-bg * { color: transparent !important; text-shadow: none !important; } body.measure-bg svg text { fill: transparent !important; }',
  })

  for (const t of timestamps) {
    await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r())),
    )
    const boxes = await collectTextBoxes(page, selector)
    await page.evaluate(() => document.body.classList.add('measure-bg'))
    const shotBuf = await page.screenshot({ type: 'png' })
    await page.evaluate(() => document.body.classList.remove('measure-bg'))
    const sample = await evaluateBoxContrast(
      page,
      `data:image/png;base64,${shotBuf.toString('base64')}`,
      boxes,
    )
    if (sample.minRatio < worst.ratio) {
      worst = { ratio: sample.minRatio, detail: { ...sample.minDetail, t } }
    }
  }
  return worst
}

async function collectTextBoxes(page, selector) {
  return page.evaluate((sel) => {
    const out = []
    for (const el of document.querySelectorAll(sel)) {
      if (el.querySelector('svg')) continue
      const text = (el.textContent || '').trim()
      if (!text) continue
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cs.color)
      if (!m) continue
      const range = document.createRange()
      range.selectNodeContents(el)
      for (const r of range.getClientRects()) {
        if (r.width < 3 || r.height < 3) continue
        out.push({
          cls: el.className || el.tagName,
          text: text.slice(0, 28),
          left: Math.max(0, Math.floor(r.left)),
          top: Math.max(0, Math.floor(r.top)),
          width: Math.max(1, Math.ceil(r.width)),
          height: Math.max(1, Math.ceil(r.height)),
          fg: [Number(m[1]), Number(m[2]), Number(m[3])],
        })
      }
    }
    return out
  }, selector)
}

async function evaluateBoxContrast(page, dataUrl, targets) {
  return page.evaluate(
    async ({ src, boxes }) => {
      const relLum = (rgb) => {
        const lin = rgb.map((v) => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
        })
        return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
      }
      const img = new Image()
      img.src = src
      await img.decode()
      const cv = document.createElement('canvas')
      cv.width = img.width
      cv.height = img.height
      const ctx = cv.getContext('2d')
      ctx.drawImage(img, 0, 0)

      let minRatio = 99
      let minDetail = null
      for (const box of boxes) {
        const x = Math.min(cv.width - 1, box.left)
        const y = Math.min(cv.height - 1, box.top)
        const w = Math.min(cv.width - x, box.width)
        const h = Math.min(cv.height - y, box.height)
        if (w <= 0 || h <= 0) continue
        const data = ctx.getImageData(x, y, w, h).data
        let maxLum = -1
        let brightest = [0, 0, 0]
        for (let p = 0; p < data.length; p += 16) {
          const rgb = [data[p], data[p + 1], data[p + 2]]
          const lum = relLum(rgb)
          if (lum > maxLum) {
            maxLum = lum
            brightest = rgb
          }
        }
        const la = relLum(box.fg)
        const cr = (Math.max(la, maxLum) + 0.05) / (Math.min(la, maxLum) + 0.05)
        if (cr < minRatio) {
          minRatio = cr
          minDetail = {
            cls: box.cls,
            text: box.text,
            fg: box.fg,
            bg: brightest,
            ratio: Number(cr.toFixed(2)),
          }
        }
      }
      return { minRatio, minDetail }
    },
    { src: dataUrl, boxes: targets },
  )
}

async function runContrastAudit(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page = await openPrepared(ctx, FILE_URL, 3)
  const contrast3 = await measureContrastAt(page, [2.2, 11.0])
  await page.evaluate(() => window.__sb.setCount(8))
  await page.evaluate(() => window.__sb.whenPrepared())
  const contrast8 = await measureContrastAt(page, [2.2, 5.3, 11.0])
  await page.evaluate(() => window.__sb.setCount(20))
  await page.evaluate(() => window.__sb.whenPrepared())
  const contrast20 = await measureContrastAt(page, [2.2, 5.3, 11.0])
  await ctx.close()
  return { contrast3, contrast8, contrast20 }
}

function summarizePerfLog(log, extra) {
  const dts = log.slice(2).map((f) => f.dtMs).sort((a, b) => a - b)
  const draws = log.slice(2).map((f) => f.drawMs).sort((a, b) => a - b)
  const medDt = percentile(dts, 50)
  return {
    ...extra,
    frames: dts.length,
    drawMedianMs: Number(percentile(draws, 50).toFixed(2)),
    drawP95Ms: Number(percentile(draws, 95).toFixed(2)),
    frameMedianMs: Number(medDt.toFixed(2)),
    frameP95Ms: Number(percentile(dts, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, medDt)).toFixed(1)),
  }
}

async function runPerfAudit(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page = await openPrepared(ctx, FILE_URL, 20)
  // Force 2 simultaneous live Wet Paint transitions overlapping on screen
  await page.evaluate(() => {
    window.__sb.setForceOverlap(true)
    window.__sb.jumpTo(0.8)
    window.__sb.resetPerf()
  })
  await page.waitForTimeout(1200)
  const active1x = await page.evaluate(
    () => window.__sb.getPortraits().filter((p) => p.phase === 'morphing').length,
  )
  const log1x = await page.evaluate(() => window.__sb.getPerf())
  const normal1xTwoOverlap = summarizePerfLog(log1x, {
    activeChangesAtOnce: active1x,
  })

  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page.evaluate(() => {
    window.__sb.jumpTo(0.8)
    window.__sb.resetPerf()
  })
  await page.waitForTimeout(1800)
  const active6x = await page.evaluate(
    () => window.__sb.getPortraits().filter((p) => p.phase === 'morphing').length,
  )
  const log6x = await page.evaluate(() => window.__sb.getPerf())
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await ctx.close()

  return {
    normal1xTwoOverlap,
    throttled6xTwoOverlap: summarizePerfLog(log6x, {
      activeChangesAtOnce: active6x,
    }),
  }
}

async function auditOnePhone(browser, label, w, h, withExtra) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  })
  const page = await openPrepared(ctx, FILE_URL, 8)
  const sample = await sample60sAt4Hz(page)

  await page.evaluate(() => window.__sb.jumpTo(4.9))
  const before = await page.evaluate(() => window.__sb.getSimTime())
  await page.waitForTimeout(1100)
  const after = await page.evaluate(() => ({
    t: window.__sb.getSimTime(),
    p: window.__sb.getPortraits()[0] || null,
  }))

  let extra = {}
  if (withExtra) {
    extra = await checkPhoneHiddenAndRotate(page)
  }
  await ctx.close()
  return {
    ...sample,
    realTimeCheck: {
      advancedSec: Number((after.t - before).toFixed(2)),
      phase: after.p?.phase || null,
      morphKind: after.p?.morphKind || null,
    },
    ...extra,
  }
}

async function checkPhoneHiddenAndRotate(page) {
  await page.evaluate(() => window.__sb.jumpTo(10.0))
  await page.evaluate(() => window.__sb.simulateHidden(60))
  const tHidden = await page.evaluate(() => window.__sb.getSimTime())
  await page.waitForTimeout(550)
  const tResume = await page.evaluate(() => window.__sb.getSimTime())

  await page.evaluate(() => window.__sb.jumpTo(10.0))
  const preFace = await page.evaluate(() => window.__sb.getPortraits()[0]?.face)
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(250)
  const midFace = await page.evaluate(() => window.__sb.getPortraits()[0]?.face)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(250)
  const postFace = await page.evaluate(() => window.__sb.getPortraits()[0]?.face)

  return {
    hidden60sResumed: tResume > tHidden + 0.25,
    rotatePreservedFace: midFace === preFace && postFace === preFace,
  }
}

async function runPhoneAudit(browser) {
  return {
    '390x844': await auditOnePhone(browser, '390x844', 390, 844, true),
    '360x800': await auditOnePhone(browser, '360x800', 360, 800, false),
    '844x390': await auditOnePhone(browser, '844x390', 844, 390, false),
  }
}

async function runIframeAudit(browser) {
  const iframeHost = join(OUT, 'iframe-host.html')
  writeFileSync(
    iframeHost,
    '<!doctype html><html><body style="margin:0;background:#000"><iframe src="b.html?n=8" style="width:390px;height:844px;border:0;display:block"></iframe></body></html>',
    'utf8',
  )
  const cIf = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  const pIf = await cIf.newPage()
  await pIf.goto(pathToFileURL(iframeHost).href)
  await pIf.waitForTimeout(500)
  const child = pIf.frames().find((f) => f !== pIf.mainFrame())
  let iframe390 = { loaded: false }
  if (child) {
    await child.evaluate(() => window.__sb.whenPrepared())
    await child.evaluate(() => window.__sb.jumpTo(4.9))
    const t0 = await child.evaluate(() => window.__sb.getSimTime())
    await pIf.waitForTimeout(900)
    const t1 = await child.evaluate(() => ({
      t: window.__sb.getSimTime(),
      p: window.__sb.getPortraits()[0] || null,
    }))
    iframe390 = {
      loaded: true,
      advancedSec: Number((t1.t - t0).toFixed(2)),
      morphingWet: t1.p?.phase === 'morphing' && t1.p?.morphKind === 'wet',
    }
  }
  await cIf.close()
  return { iframe390 }
}

async function runReducedMotionAudit(browser) {
  const reducedMotion = {}
  for (const tc of [
    { name: 'desktop1080', w: 1920, h: 1080, standT: 0.2, changeT: 1.5 },
    { name: 'phone390', w: 390, h: 844, standT: 1.0, changeT: 5.8 },
  ]) {
    const c = await browser.newContext({
      viewport: { width: tc.w, height: tc.h },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    const p = await openPrepared(c, FILE_URL, 8)
    await p.evaluate((t) => window.__sb.jumpTo(t), tc.standT)
    const shot1 = await p.screenshot({ type: 'png' })
    await p.evaluate((t) => window.__sb.jumpTo(t), tc.standT + 0.5)
    const shot2 = await p.screenshot({ type: 'png' })
    await p.evaluate((t) => window.__sb.jumpTo(t - 0.35), tc.changeT)
    await p.waitForTimeout(700)
    const ps = await p.evaluate(() => window.__sb.getPortraits())
    reducedMotion[tc.name] = {
      zeroDriftStanding: Buffer.compare(shot1, shot2) === 0,
      plainSlowBlendActive: ps.some(
        (x) => x.phase === 'morphing' && x.morphKind === 'blend',
      ),
    }
    await c.close()
  }
  return { reducedMotion }
}

async function runPhoneExtraAudit(browser) {
  return {
    ...(await runIframeAudit(browser)),
    ...(await runReducedMotionAudit(browser)),
  }
}

async function runStrips(browser, way) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
  })
  const page = await openPrepared(ctx, FILE_URL, 8)
  const results = []
  for (const pair of STRIP_PAIRS) {
    const res = await page.evaluate(
      ({ w, a, b, seed }) => window.__sb.renderV12Strip(w, a, b, seed),
      { w: way, a: pair.a, b: pair.b, seed: pair.seed },
    )
    const outPath = join(SHOTS, `v12-${way}-${pair.id}.png`)
    writeFileSync(outPath, Buffer.from(res.dataUrl.split(',')[1], 'base64'))
    results.push({
      file: `out/scoreboard/shots/v12-${way}-${pair.id}.png`,
      renderer: res.renderer,
      prepInfo: res.prepInfo,
      drawMs: res.drawMs,
      metrics: res.metrics,
      lums: res.lums,
    })
  }
  await ctx.close()
  return results
}

async function runShots(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page = await openPrepared(ctx, FILE_URL, 8)
  const captures = [
    { name: 'v12-1080-mid-change.png', t: 5.3 },
    { name: 'v12-1080-mid-change-backdrop.png', t: 2.2 },
    { name: 'v12-1080-standing.png', t: 10.2 },
  ]
  const out = []
  for (const cap of captures) {
    await page.evaluate((sec) => window.__sb.jumpTo(sec), cap.t)
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r())),
    )
    const path = join(SHOTS, cap.name)
    await page.screenshot({ path })
    const ps = await page.evaluate(() =>
      window.__sb.getPortraits().map((p) => ({
        id: p.id,
        face: p.face,
        toFace: p.toFace,
        phase: p.phase,
        morphKind: p.morphKind,
        progress: p.morphProgress,
      })),
    )
    out.push({ file: `out/scoreboard/shots/${cap.name}`, t: cap.t, portraits: ps })
  }
  await ctx.close()
  return out
}

const MODE_HANDLERS = {
  layout: (b) => runLayoutAudit(b),
  '60s': (b) => run60sAudit(b),
  '60s-3': (b) => run60sSingle(b, 1920, 1080, 3),
  '60s-8': (b) => run60sSingle(b, 1920, 1080, 8),
  '60s-20': (b) => run60sSingle(b, 1920, 1080, 20),
  '60s-1180': (b) => run60sSingle(b, 1180, 820, 8),
  contrast: (b) => runContrastAudit(b),
  perf: (b) => runPerfAudit(b),
  phone: (b) => runPhoneAudit(b),
  'phone-390': (b) => auditOnePhone(b, '390x844', 390, 844, true),
  'phone-360': (b) => auditOnePhone(b, '360x800', 360, 800, false),
  'phone-844': (b) => auditOnePhone(b, '844x390', 844, 390, false),
  'phone-extra': (b) => runPhoneExtraAudit(b),
  iframe: (b) => runIframeAudit(b),
  reduced: (b) => runReducedMotionAudit(b),
  'strips-wet': (b) => runStrips(b, 'wet'),
  'strips-patches': (b) => runStrips(b, 'patches'),
  shots: (b) => runShots(b),
}

async function dispatch(browser) {
  if (MODE_HANDLERS[MODE]) return MODE_HANDLERS[MODE](browser)
  return {
    layout: await runLayoutAudit(browser),
    s60: await run60sAudit(browser),
    contrast: await runContrastAudit(browser),
    perf: await runPerfAudit(browser),
    phone: await runPhoneAudit(browser),
    phoneExtra: await runPhoneExtraAudit(browser),
    stripsWet: await runStrips(browser, 'wet'),
    stripsPatches: await runStrips(browser, 'patches'),
    shots: await runShots(browser),
  }
}

const browser = await launchBrowser()
try {
  const res = await dispatch(browser)
  console.log(JSON.stringify(res, null, 2))
} finally {
  await browser.close()
}
