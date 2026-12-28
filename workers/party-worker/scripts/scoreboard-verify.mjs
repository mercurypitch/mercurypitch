// Verifies out/scoreboard/b.html in headless Chromium:
//   - Zero external requests and zero console/page errors from file://
//   - Exact 0 px layout diff against out/scoreboard/b-v10.html across 1920x1080
//     (3, 8, 20), 1180x820 (8), and 390x844 (8)
//   - 60-second check at 4 Hz (0..60 s) printing:
//       * shortest standing time after a complete change (MUST be >= 5.0 s)
//       * longest time without any change beginning (~3..4 s on 3 slots)
//       * time until all three have changed (~9..10 s)
//       * most changes at once (<= 2 on 3 slots, <= 1 on 1-2 slots)
//       * swap order (verifying changing order on 3 slots)
//       * sharp third portrait light (~0.55..0.60), no dupes, no early repeats,
//         zero face-on-UI overlap, zero bright-pixel overlap on orb glass/medals/text
//   - Frame times at 1x and 6x CPU (during live morphs + Canvas 2D vs WebGL microbench)
//   - Text contrast >= 4.5:1 across 3, 8 and 20 singers over sharp 0.57 backdrop
//   - Phone & narrow view tests: 390x844, 360x800, 844x390 with touch,
//     prefers-reduced-motion (plain slow blend, no drift, still changes),
//     inside an iframe, after page hidden for 60 s, and after turning the phone
//   - 9-frame morph strips (Canvas 2D vs WebGL + live mode) for 3+ diverse pairs
//   - Screenshots across viewports plus compare-v10.png
//
// Run:
//   node workers/party-worker/scripts/scoreboard-verify.mjs [out-dir]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const repoDir = join(workerDir, '../..')
const require = createRequire(import.meta.url)

const OUT = process.argv[2] || join(repoDir, 'out/scoreboard')
const SHOTS = join(OUT, 'shots')
mkdirSync(SHOTS, { recursive: true })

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

async function readLayoutBoxes(page) {
  return page.evaluate(() => {
    function boxOf(el) {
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

async function compareLayoutVsV10(browser) {
  const v10Url = pathToFileURL(join(OUT, 'b-v10.html')).href
  const nowUrl = pathToFileURL(join(OUT, 'b.html')).href
  const cases = [
    { name: '1080-n3', w: 1920, h: 1080, n: 3 },
    { name: '1080-n8', w: 1920, h: 1080, n: 8 },
    { name: '1080-n20', w: 1920, h: 1080, n: 20 },
    { name: '1180-n8', w: 1180, h: 820, n: 8 },
    { name: '390-n8', w: 390, h: 844, n: 8 },
  ]
  const results = {}

  for (const tc of cases) {
    const ctx = await browser.newContext({
      viewport: { width: tc.w, height: tc.h },
      deviceScaleFactor: 1,
    })
    const pV10 = await ctx.newPage()
    await pV10.goto(`${v10Url}?n=${tc.n}`)
    await pV10.evaluate(() => document.fonts.ready)
    await pV10.evaluate((cnt) => window.__sb.setCount(cnt), tc.n)
    await pV10.evaluate(() => window.__sb.whenPrepared())
    await pV10.waitForTimeout(250)
    const v10Boxes = await readLayoutBoxes(pV10)
    if (tc.name === '1080-n8') {
      await pV10.evaluate(() => window.__sb.jumpTo(11))
      await pV10.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await pV10.screenshot({ path: join(SHOTS, 'b-v10-1080-8-t11.png') })
    }

    const pNow = await ctx.newPage()
    await pNow.goto(`${nowUrl}?n=${tc.n}`)
    await pNow.evaluate(() => document.fonts.ready)
    await pNow.evaluate((cnt) => window.__sb.setCount(cnt), tc.n)
    await pNow.evaluate(() => window.__sb.whenPrepared())
    await pNow.waitForTimeout(250)
    const nowBoxes = await readLayoutBoxes(pNow)

    let maxDeltaPx = 0
    let worstKey = null
    const diff = {}
    for (const key of Object.keys(v10Boxes)) {
      const a = v10Boxes[key]
      const b = nowBoxes[key]
      if (!a || !b) continue
      const dx = Math.abs(b.x - a.x)
      const dy = Math.abs(b.y - a.y)
      const dr = Math.abs(b.x + b.w - (a.x + a.w))
      const db = Math.abs(b.y + b.h - (a.y + a.h))
      const d = Math.max(dx, dy, dr, db)
      diff[key] = { v10: a, now: b, maxDeltaPx: d }
      if (d > maxDeltaPx) {
        maxDeltaPx = d
        worstKey = key
      }
    }
    results[tc.name] = { maxDeltaPx, worstKey }
    await ctx.close()
  }
  return results
}

async function measureContrast(page, timestamps) {
  const SELECTOR = [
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

  for (const t of timestamps) {
    await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r())),
    )

    const boxes = await page.evaluate((sel) => {
      const els = [...document.querySelectorAll(sel)]
      const out = []
      for (const el of els) {
        if (el.querySelector('svg')) continue
        const text = (el.textContent || '').trim()
        if (!text) continue
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden') continue
        const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cs.color)
        if (!m) continue
        const range = document.createRange()
        range.selectNodeContents(el)
        const rects = [...range.getClientRects()]
        for (const r of rects) {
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
    }, SELECTOR)

    await page.addStyleTag({
      content:
        'body.measure-bg * { color: transparent !important; text-shadow: none !important; } body.measure-bg svg text { fill: transparent !important; }',
    })
    await page.evaluate(() => document.body.classList.add('measure-bg'))
    const shotBuf = await page.screenshot({ type: 'png' })
    await page.evaluate(() => document.body.classList.remove('measure-bg'))

    const b64 = shotBuf.toString('base64')
    const sample = await page.evaluate(
      async ({ dataUrl, targets }) => {
        function relLum(rgb) {
          const lin = rgb.map((v) => {
            const s = v / 255
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
          })
          return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
        }
        function contrast(a, b) {
          const la = relLum(a)
          const lb = relLum(b)
          return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
        }
        const img = new Image()
        img.src = dataUrl
        await img.decode()
        const cv = document.createElement('canvas')
        cv.width = img.width
        cv.height = img.height
        const ctx = cv.getContext('2d')
        ctx.drawImage(img, 0, 0)

        let minRatio = 99
        let minDetail = null
        for (const box of targets) {
          const x = Math.min(cv.width - 1, box.left)
          const y = Math.min(cv.height - 1, box.top)
          const w = Math.min(cv.width - x, box.width)
          const h = Math.min(cv.height - y, box.height)
          if (w <= 0 || h <= 0) continue
          const data = ctx.getImageData(x, y, w, h).data
          let maxLum = -1
          let brightestRgb = [0, 0, 0]
          for (let p = 0; p < data.length; p += 16) {
            const rgb = [data[p], data[p + 1], data[p + 2]]
            const lum = relLum(rgb)
            if (lum > maxLum) {
              maxLum = lum
              brightestRgb = rgb
            }
          }
          const cr = contrast(box.fg, brightestRgb)
          if (cr < minRatio) {
            minRatio = cr
            minDetail = {
              cls: box.cls,
              text: box.text,
              fg: box.fg,
              bg: brightestRgb,
              ratio: Number(cr.toFixed(2)),
            }
          }
        }
        return { minRatio, minDetail }
      },
      { dataUrl: `data:image/png;base64,${b64}`, targets: boxes },
    )

    if (sample.minRatio < worst.ratio) {
      worst = { ratio: sample.minRatio, detail: { ...sample.minDetail, t } }
    }
  }
  return worst
}

/** 60-second check at 4 Hz (0..60 s) measuring all new independent-clock rules:
 *  - shortestStandingAfterCompleteSec (>= 5.0 s)
 *  - longestGapWithoutChangeStartSec
 *  - timeUntilAllChangedSec (first round & worst rolling round across 60 s)
 *  - maxChangesAtOnce
 *  - swapOrderSlots & orderChangesCount
 *  - backdropStandingOpacities (0.55..0.60)
 *  - dupes, earlyRepeats, face-on-UI overlap, bright-pixel overlap */
async function sample60sAt4Hz(page) {
  return page.evaluate(() => {
    function area(a, b) {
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

    let maxFacesAbove10Pct = 0
    let maxChangesAtOnce = 0
    let maxDupes = 0
    let earlyRepeats = 0
    let clipped = 0
    let worstCrossFaceOverlapPx2 = 0
    let worstFaceOnUiPx2 = 0
    let fgMinStandingOpacity = 99
    let backdropStandingOpacities = new Set()
    let backdropMaxGlow = 0
    let worstBrightUiOverlapPx2 = 0
    const morphKindsSeen = {}
    const uniqueFacesShown = new Set()
    const seenThisRound = new Set()
    const prevPhase = {}
    const prevFace = {}

    for (let step = 0; step <= 240; step += 1) {
      const t = step * 0.25
      window.__sb.evalAt(t)
      const ps = window.__sb.getPortraits()

      const above10 = ps.filter((p) => p.opacity > 0.1)
      maxFacesAbove10Pct = Math.max(maxFacesAbove10Pct, above10.length)

      const morphingNow = ps.filter((p) => p.phase === 'morphing')
      maxChangesAtOnce = Math.max(maxChangesAtOnce, morphingNow.length)

      const activeFaceSet = new Set()
      let dupes = 0
      for (let i = 0; i < above10.length; i += 1) {
        const a = above10[i]
        uniqueFacesShown.add(a.face)
        if (a.toFace) uniqueFacesShown.add(a.toFace)
        if (a.morphKind) {
          morphKindsSeen[a.morphKind] = (morphKindsSeen[a.morphKind] || 0) + 1
        }
        if (a.mode === 'backdrop') {
          if (a.phase === 'standing') backdropStandingOpacities.add(a.opacity)
          backdropMaxGlow = Math.max(backdropMaxGlow, a.glowOpacity)
        } else {
          if (a.phase === 'standing') {
            fgMinStandingOpacity = Math.min(fgMinStandingOpacity, a.opacity)
          }
          worstBrightUiOverlapPx2 = Math.max(
            worstBrightUiOverlapPx2,
            a.brightUiOverlapPx2 || 0,
          )
        }

        // Duplicate check across standing slots (and active incoming faces)
        const shownFace =
          a.phase === 'morphing' && a.morphProgress >= 0.5 && a.toFace
            ? a.toFace
            : a.face
        if (activeFaceSet.has(shownFace)) dupes += 1
        activeFaceSet.add(shownFace)

        const checkBox = a.mode === 'backdrop' ? a.eyesBox : a.coreFaceBox
        if (
          checkBox.left < 0 ||
          checkBox.right > a.vw ||
          checkBox.top < 0 ||
          checkBox.bottom > a.vh
        ) {
          clipped += 1
        }
        for (const ui of uiRects) {
          worstFaceOnUiPx2 = Math.max(worstFaceOnUiPx2, area(checkBox, ui))
        }
        for (let j = i + 1; j < above10.length; j += 1) {
          const b = above10[j]
          worstCrossFaceOverlapPx2 = Math.max(
            worstCrossFaceOverlapPx2,
            area(a.coreFaceBox || a.faceBox, b.coreFaceBox || b.faceBox),
          )
        }

        // Track new arrivals for full-evening bag check (including initial faces on first visible sample!)
        const arrivalFace =
          !(a.slotIdx in prevFace)
            ? a.face
            : a.phase === 'morphing' && prevPhase[a.slotIdx] !== 'morphing'
              ? a.toFace
              : null
        if (arrivalFace && arrivalFace !== prevFace[a.slotIdx]) {
          if (seenThisRound.has(arrivalFace)) {
            if (seenThisRound.size < roster.length) earlyRepeats += 1
            else seenThisRound.clear()
          }
          seenThisRound.add(arrivalFace)
          prevFace[a.slotIdx] = arrivalFace
        }
        prevPhase[a.slotIdx] = a.phase
      }
      maxDupes = Math.max(maxDupes, dupes)
    }

    // Exact timing metrics computed from the slot schedule over 0..60 s
    const bySlot = {}
    for (const ev of schedEvents) {
      if (!bySlot[ev.slot]) bySlot[ev.slot] = []
      bySlot[ev.slot].push(ev)
    }
    const standingAfterComplete = []
    for (const sKey of Object.keys(bySlot)) {
      const list = bySlot[sKey]
      for (let i = 1; i < list.length; i += 1) {
        standingAfterComplete.push(
          Number((list[i].startT - list[i - 1].endT).toFixed(2)),
        )
      }
    }

    const sortedStarts = schedEvents.map((e) => e.startT).sort((a, b) => a - b)
    let longestGapWithoutStart = sortedStarts.length > 0 ? sortedStarts[0] : 60
    const gaps = []
    for (let i = 1; i < sortedStarts.length; i += 1) {
      const g = Number((sortedStarts[i] - sortedStarts[i - 1]).toFixed(2))
      gaps.push(g)
      if (g > longestGapWithoutStart) longestGapWithoutStart = g
    }

    // Time until all N slots have changed (from t=0: start & complete, plus rolling windows)
    const firstBySlot = {}
    for (const ev of schedEvents) {
      if (!(ev.slot in firstBySlot)) firstBySlot[ev.slot] = ev
    }
    const allSlotsCount = slotDefs.length
    const firstStartAll =
      Object.keys(firstBySlot).length === allSlotsCount
        ? Math.max(...Object.values(firstBySlot).map((e) => e.startT))
        : null
    const firstCompleteAll =
      Object.keys(firstBySlot).length === allSlotsCount
        ? Math.max(...Object.values(firstBySlot).map((e) => e.endT))
        : null

    let worstRollingAllStartsSpan = 0
    if (allSlotsCount >= 2) {
      for (let i = 0; i < schedEvents.length; i += 1) {
        const covered = new Set()
        for (let j = i; j < schedEvents.length; j += 1) {
          covered.add(schedEvents[j].slot)
          if (covered.size === allSlotsCount) {
            const span = Number(
              (schedEvents[j].startT - schedEvents[i].startT).toFixed(2),
            )
            if (span > worstRollingAllStartsSpan)
              worstRollingAllStartsSpan = span
            break
          }
        }
      }
    }

    // Check whether firing order varies on 3 slots
    const swapOrderSlots = schedEvents.map((e) => e.slot)
    const distinctTriples = new Set()
    for (let i = 0; i + 2 < swapOrderSlots.length; i += 3) {
      distinctTriples.add(
        `${swapOrderSlots[i]},${swapOrderSlots[i + 1]},${swapOrderSlots[i + 2]}`,
      )
    }

    return {
      slots: slotDefs.length,
      renderer: slotDefs[0]?.renderer || 'none',
      heightsPx: slotDefs.map((s) => s.h),
      maxFacesAbove10Pct,
      maxChangesAtOnce,
      totalChangesIn60s: schedEvents.length,
      shortestStandingAfterCompleteSec:
        standingAfterComplete.length > 0
          ? Math.min(...standingAfterComplete)
          : null,
      longestStandingAfterCompleteSec:
        standingAfterComplete.length > 0
          ? Math.max(...standingAfterComplete)
          : null,
      longestGapWithoutChangeStartSec: Number(
        longestGapWithoutStart.toFixed(2),
      ),
      avgGapBetweenChangeStartsSec:
        gaps.length > 0
          ? Number(
              (gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(2),
            )
          : null,
      timeUntilAllChangedStartSec:
        firstStartAll !== null ? Number(firstStartAll.toFixed(2)) : null,
      timeUntilAllChangedCompleteSec:
        firstCompleteAll !== null ? Number(firstCompleteAll.toFixed(2)) : null,
      worstRollingAllChangedSpanSec: worstRollingAllStartsSpan || null,
      swapOrderSlots,
      distinctThreeSlotOrders: [...distinctTriples],
      uniqueFacesShownIn60s: uniqueFacesShown.size,
      rosterSize: roster.length,
      morphKindsSeen,
      fgMinStandingOpacity: Number(fgMinStandingOpacity.toFixed(2)),
      backdropStandingOpacities: [...backdropStandingOpacities],
      backdropMaxGlow: Number(backdropMaxGlow.toFixed(2)),
      worstBrightUiOverlapPx2,
      dupes: maxDupes,
      earlyRepeats,
      clipped,
      worstCrossFaceOverlapPx2: Math.round(worstCrossFaceOverlapPx2),
      worstFaceOnUiPx2: Math.round(worstFaceOnUiPx2),
    }
  })
}

async function makeSideBySide(
  browser,
  leftPath,
  leftLabel,
  rightPath,
  rightLabel,
  outPath,
) {
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 590 },
    deviceScaleFactor: 1,
  })
  const lB64 = readFileSync(leftPath).toString('base64')
  const rB64 = readFileSync(rightPath).toString('base64')
  const p = await ctx.newPage()
  await p.setContent(`<!doctype html><html><body style="margin:0;background:#080312;color:#f4ecff;font-family:sans-serif;display:flex;padding:12px;box-sizing:border-box;">
    <div style="width:50%;padding-right:6px;text-align:center;">
      <div style="font-size:18px;font-weight:700;margin-bottom:8px;">${leftLabel}</div>
      <img src="data:image/png;base64,${lB64}" style="width:100%;display:block;border:1px solid rgba(255,255,255,0.16);" />
    </div>
    <div style="width:50%;padding-left:6px;text-align:center;">
      <div style="font-size:18px;font-weight:700;margin-bottom:8px;">${rightLabel}</div>
      <img src="data:image/png;base64,${rB64}" style="width:100%;display:block;border:1px solid rgba(255,255,255,0.16);" />
    </div>
  </body></html>`)
  await p.waitForTimeout(150)
  await p.screenshot({ path: outPath })
  await ctx.close()
}

async function makePairComparisonStrip(
  browser,
  topDataUrl,
  bottomDataUrl,
  title,
  outPath,
) {
  const ctx = await browser.newContext({
    viewport: { width: 2610, height: 840 },
    deviceScaleFactor: 1,
  })
  const p = await ctx.newPage()
  await p.setContent(`<!doctype html><html><body style="margin:0;background:#0e051b;color:#f4ecff;font-family:sans-serif;padding:8px 0;">
    <div style="font-size:20px;font-weight:700;padding:4px 14px 8px;">${title}</div>
    <div style="font-size:15px;color:#b8d4ff;padding:0 14px 4px;">Top: Canvas 2D (12x16 mesh)</div>
    <img src="${topDataUrl}" style="display:block;width:2610px;height:394px;" />
    <div style="font-size:15px;color:#9ff2c8;padding:6px 14px 4px;">Bottom: WebGL Shader (12x16 mesh / live mode)</div>
    <img src="${bottomDataUrl}" style="display:block;width:2610px;height:394px;" />
  </body></html>`)
  await p.waitForTimeout(150)
  await p.screenshot({ path: outPath })
  await ctx.close()
}

async function auditB(browser) {
  const filePath = join(OUT, 'b.html')
  const fileUrl = pathToFileURL(filePath).href

  const report = {
    externalRequests: [],
    errors: [],
    layoutVsV10: null,
    memory20: null,
    morphMicrobench1x: null,
    morphMicrobench6x: null,
    normal1xLiveMorph: null,
    throttled6xLiveMorph: null,
    sample1080: {},
    sample1180_n8: null,
    contrast3: null,
    contrast8: null,
    contrast20: null,
    phoneChecks: {},
    reducedMotion: {},
    morphStrips: [],
  }

  // 0. Exact 0 px box diff vs b-v10.html
  report.layoutVsV10 = await compareLayoutVsV10(browser)

  // 1. 1920x1080 audit: requests, errors, 1x perf during active morphs, 60 s check, strips, shots
  const ctx1080 = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page = await ctx1080.newPage()
  page.on('request', (req) => {
    const u = req.url()
    if (u.split('?')[0] !== fileUrl && !u.startsWith('data:')) {
      report.externalRequests.push(u)
    }
  })
  page.on('pageerror', (err) => report.errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error')
      report.errors.push(`console.error: ${msg.text()}`)
  })

  await page.goto(`${fileUrl}?n=20`)
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => window.__sb.whenPrepared())
  // Jump right into a busy morph window (where 1-2 morphs run live!) and measure 1x frame times
  await page.evaluate(() => {
    window.__sb.jumpTo(1.7)
    window.__sb.resetPerf()
  })
  await page.waitForTimeout(2600)
  const log1x = await page.evaluate(() => window.__sb.getPerf())
  const dts1x = log1x
    .slice(2)
    .map((f) => f.dtMs)
    .sort((a, b) => a - b)
  const draws1x = log1x
    .slice(2)
    .map((f) => f.drawMs)
    .sort((a, b) => a - b)
  report.normal1xLiveMorph = {
    frames: dts1x.length,
    drawMedianMs: Number(percentile(draws1x, 50).toFixed(2)),
    drawP95Ms: Number(percentile(draws1x, 95).toFixed(2)),
    frameMedianMs: Number(percentile(dts1x, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts1x, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts1x, 50))).toFixed(1)),
  }
  report.memory20 = await page.evaluate(() => window.__sb.getMemory())
  report.morphMicrobench1x = await page.evaluate(() =>
    window.__sb.benchMorphMethods('adele', 'barry-white', 30),
  )

  // Generate 9-frame comparison strips (Canvas 2D vs WebGL) for diverse pairs
  const STRIP_PAIRS = [
    {
      id: 'man-woman',
      a: 'adele',
      b: 'barry-white',
      title: 'Man & Woman (Adele -> Barry White)',
    },
    {
      id: 'dark-fair',
      a: 'whitney-houston',
      b: 'dolly-parton',
      title: 'Dark-Haired & Fair (Whitney Houston -> Dolly Parton)',
    },
    {
      id: 'hat-nohat',
      a: 'sinatra',
      b: 'elvis',
      title: 'With & Without Hat (Sinatra -> Elvis)',
    },
    {
      id: 'beard-clean',
      a: 'pavarotti',
      b: 'david-bowie',
      title: 'With & Without Beard (Pavarotti -> David Bowie)',
    },
    {
      id: 'opposite-yaw-fallback',
      a: 'adele',
      b: 'freddie',
      title: 'Opposite 3/4 Yaw Fallback (Adele -> Freddie, auto aligned soft-edge wipe)',
      bottomMode: 'auto',
    },
  ]

  for (const sp of STRIP_PAIRS) {
    const res2d = await page.evaluate(
      ({ a, b }) => window.__sb.renderMorphStrip(a, b, 'canvas2d'),
      sp,
    )
    const resGl = await page.evaluate(
      ({ a, b, bm }) => window.__sb.renderMorphStrip(a, b, bm || 'webgl'),
      { a: sp.a, b: sp.b, bm: sp.bottomMode },
    )
    const stripPath = join(SHOTS, `morph-strip-${sp.id}.png`)
    await makePairComparisonStrip(
      browser,
      res2d.dataUrl,
      resGl.dataUrl,
      `${sp.title} | yawDiff=${resGl.yawDiff} folded=${resGl.folded} liveMode=${resGl.mode}`,
      stripPath,
    )
    report.morphStrips.push({
      id: sp.id,
      pair: `${sp.a} -> ${sp.b}`,
      path: stripPath,
      liveMode: resGl.mode,
      autoUseWipe: resGl.autoUseWipe,
      yawDiff: resGl.yawDiff,
      folded: resGl.folded,
      midLumWebGL: resGl.midLum,
    })
  }

  for (const n of [3, 8, 20]) {
    await page.evaluate((cnt) => window.__sb.setCount(cnt), n)
    await page.evaluate(() => window.__sb.whenPrepared())
    await page.waitForTimeout(300)
    report.sample1080[n] = await sample60sAt4Hz(page)

    // Capture standing (t=11s) and active mid-morph (t=3.0s & t=8.7s) shots
    for (const t of [3.0, 8.7, 11.0]) {
      await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await page.screenshot({
        path: join(SHOTS, `b-1080-${n}-t${String(t).replace('.', '_')}.png`),
      })
    }
    if (n === 3) report.contrast3 = await measureContrast(page, [3.0, 11.0])
    if (n === 8) report.contrast8 = await measureContrast(page, [3.0, 8.7, 11.0])
    if (n === 20) report.contrast20 = await measureContrast(page, [3.0, 8.7, 11.0])
  }

  // 2. 6x CPU throttling at 1920x1080 with 20 singers during active morphs
  const ctx6x = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page6x = await ctx6x.newPage()
  const cdp = await ctx6x.newCDPSession(page6x)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page6x.goto(`${fileUrl}?n=20`)
  await page6x.evaluate(() => document.fonts.ready)
  await page6x.evaluate(() => window.__sb.whenPrepared())
  // Measure live performance during a 2-morph overlap window (find first overlap or t=1.8s)
  const overlapT = await page6x.evaluate(() => {
    const evs = window.__sb.getScheduleEvents().filter((e) => e.startT <= 60)
    for (let i = 1; i < evs.length; i += 1) {
      if (evs[i].startT < evs[i - 1].endT - 0.3) return evs[i].startT - 0.1
    }
    return 1.7
  })
  await page6x.evaluate((t) => {
    window.__sb.jumpTo(t)
    window.__sb.resetPerf()
  }, overlapT)
  await page6x.waitForTimeout(2600)
  const log6x = await page6x.evaluate(() => window.__sb.getPerf())
  report.morphMicrobench6x = await page6x.evaluate(() =>
    window.__sb.benchMorphMethods('adele', 'barry-white', 20),
  )
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  const dts6x = log6x
    .slice(2)
    .map((f) => f.dtMs)
    .sort((a, b) => a - b)
  const draws6x = log6x
    .slice(2)
    .map((f) => f.drawMs)
    .sort((a, b) => a - b)
  report.throttled6xLiveMorph = {
    sampledAtSec: Number(overlapT.toFixed(2)),
    frames: dts6x.length,
    drawMedianMs: Number(percentile(draws6x, 50).toFixed(2)),
    drawP95Ms: Number(percentile(draws6x, 95).toFixed(2)),
    frameMedianMs: Number(percentile(dts6x, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts6x, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts6x, 50))).toFixed(1)),
  }
  await ctx6x.close()
  await ctx1080.close()

  // 3. 1180x820 (8 singers): 60 s sampling + shot
  {
    const c = await browser.newContext({
      viewport: { width: 1180, height: 820 },
      deviceScaleFactor: 1,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`1180x820: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => window.__sb.whenPrepared())
    await p.waitForTimeout(250)
    report.sample1180_n8 = await sample60sAt4Hz(p)
    await p.evaluate(() => window.__sb.jumpTo(11))
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    await p.screenshot({ path: join(SHOTS, 'b-1180-8-t11.png') })
    await c.close()
  }

  // 4. Phone & narrow view tests (touch, 390x844, 360x800, 844x390, rotate, hidden 60s, iframe)
  async function auditPhoneViewport(label, w, h) {
    const c = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`${label}: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => window.__sb.whenPrepared())
    await p.waitForTimeout(250)
    const sample = await sample60sAt4Hz(p)
    // Verify real-time clock actually advances without evalAt
    await p.evaluate(() => window.__sb.jumpTo(5.0))
    const beforeReal = await p.evaluate(() => ({
      t: window.__sb.getSimTime(),
      faces: window.__sb.getPortraits().map((x) => ({
        face: x.face,
        toFace: x.toFace,
        phase: x.phase,
      })),
    }))
    await p.waitForTimeout(1600)
    const afterReal = await p.evaluate(() => ({
      t: window.__sb.getSimTime(),
      faces: window.__sb.getPortraits().map((x) => ({
        face: x.face,
        toFace: x.toFace,
        phase: x.phase,
      })),
    }))

    // Shot at t=2s (standing #1), t=6.6s (mid-morph), t=10s (standing #2)
    for (const st of [2.0, 6.6, 10.0]) {
      await p.evaluate((sec) => window.__sb.jumpTo(sec), st)
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
      await p.screenshot({
        path: join(SHOTS, `b-${label}-t${String(st).replace('.', '_')}.png`),
      })
    }

    let extra = {}
    if (label === 'phone-390x844') {
      // Test hidden for 60 s -> resumes advancing and keeps morphing
      await p.evaluate(() => window.__sb.jumpTo(10.0))
      await p.evaluate(() => window.__sb.simulateHidden(60))
      const afterHiddenT = await p.evaluate(() => window.__sb.getSimTime())
      await p.waitForTimeout(800)
      const afterResumeT = await p.evaluate(() => window.__sb.getSimTime())
      extra.hidden60s = {
        afterHiddenSec: Number(afterHiddenT.toFixed(2)),
        afterResumeSec: Number(afterResumeT.toFixed(2)),
        resumedTicking: afterResumeT > afterHiddenT + 0.3,
      }

      // Test turning the phone (390x844 -> 844x390 -> 390x844): simTime & face preserved!
      await p.evaluate(() => window.__sb.jumpTo(10.0))
      const preRot = await p.evaluate(() => ({
        t: window.__sb.getSimTime(),
        face: window.__sb.getPortraits()[0]?.face || null,
      }))
      await p.setViewportSize({ width: 844, height: 390 })
      await p.waitForTimeout(350)
      const midRot = await p.evaluate(() => ({
        t: window.__sb.getSimTime(),
        slots: window.__sb.getSlots().length,
        face: window.__sb.getPortraits()[0]?.face || null,
      }))
      await p.setViewportSize({ width: 390, height: 844 })
      await p.waitForTimeout(350)
      const postRot = await p.evaluate(() => ({
        t: window.__sb.getSimTime(),
        slots: window.__sb.getSlots().length,
        face: window.__sb.getPortraits()[0]?.face || null,
      }))
      extra.rotatePhone = {
        preRot,
        midRot,
        postRot,
        preservedClockAndFace:
          midRot.t >= preRot.t &&
          postRot.t >= midRot.t &&
          midRot.face === preRot.face &&
          postRot.face === preRot.face,
      }
    }

    await c.close()
    return {
      ...sample,
      realTimeMorphCheck: {
        before: beforeReal,
        after: afterReal,
        advancedSec: Number((afterReal.t - beforeReal.t).toFixed(2)),
        enteredMorphInRealTime: afterReal.faces[0]?.phase === 'morphing',
      },
      ...extra,
    }
  }

  report.phoneChecks['390x844'] = await auditPhoneViewport('phone-390x844', 390, 844)
  report.phoneChecks['360x800'] = await auditPhoneViewport('phone-360x800', 360, 800)
  report.phoneChecks['844x390'] = await auditPhoneViewport('phone-844x390', 844, 390)

  // 5. Inside an iframe (390x844 touch host file loading b.html via file://)
  {
    const iframeHost = join(OUT, 'iframe-host.html')
    writeFileSync(
      iframeHost,
      `<!doctype html><html><body style="margin:0;background:#000"><iframe id="f" src="b.html?n=8" style="width:390px;height:844px;border:0;display:block"></iframe></body></html>`,
      'utf8',
    )
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    })
    const p = await c.newPage()
    await p.goto(pathToFileURL(iframeHost).href)
    await p.waitForTimeout(1000)
    const child = p.frames().find((f) => f !== p.mainFrame())
    if (child) {
      await child.evaluate(() => window.__sb.whenPrepared())
      await child.evaluate(() => window.__sb.jumpTo(5.0))
      const t0 = await child.evaluate(() => ({
        t: window.__sb.getSimTime(),
        slots: window.__sb.getSlots().length,
        face: window.__sb.getPortraits()[0]?.face || null,
      }))
      await p.waitForTimeout(1500)
      const t1 = await child.evaluate(() => ({
        t: window.__sb.getSimTime(),
        phase: window.__sb.getPortraits()[0]?.phase || null,
        face: window.__sb.getPortraits()[0]?.face || null,
        toFace: window.__sb.getPortraits()[0]?.toFace || null,
      }))
      report.phoneChecks.iframe390 = {
        loaded: true,
        before: t0,
        after: t1,
        advancedAndMorphing: t1.t > t0.t + 0.8 && t1.phase === 'morphing',
      }
    } else {
      report.phoneChecks.iframe390 = { loaded: false }
    }
    await c.close()
  }

  // 6. prefers-reduced-motion: reduce (1920x1080 AND 390x844 phone)
  //    Must: NO drift while standing, plain slow aligned blend ('blend') instead
  //    of mesh morph, and STILL change automatically over time!
  for (const rmCase of [
    { name: 'desktop1080', w: 1920, h: 1080, standT: 1.0, changeT: 2.8 },
    { name: 'phone390', w: 390, h: 844, standT: 1.0, changeT: 6.4 },
  ]) {
    const c = await browser.newContext({
      viewport: { width: rmCase.w, height: rmCase.h },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    const p = await c.newPage()
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => window.__sb.whenPrepared())
    await p.evaluate((t) => window.__sb.jumpTo(t), rmCase.standT)
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    const posA = await p.evaluate(() =>
      window.__sb.getPortraits().map((x) => ({ cx: x.cx, cy: x.cy, face: x.face })),
    )
    const shot1 = await p.screenshot({ type: 'png' })
    // Advance slightly while still standing -> must have ZERO drift!
    await p.evaluate((t) => window.__sb.jumpTo(t), rmCase.standT + 0.6)
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    const posB = await p.evaluate(() =>
      window.__sb.getPortraits().map((x) => ({ cx: x.cx, cy: x.cy, face: x.face })),
    )
    const shot2 = await p.screenshot({ type: 'png' })
    // Now check real-time progression into a change: must use plain 'blend', not 'mesh'!
    await p.evaluate((t) => window.__sb.jumpTo(t - 0.8), rmCase.changeT)
    const beforeT = await p.evaluate(() => window.__sb.getSimTime())
    await p.waitForTimeout(1200)
    const midChange = await p.evaluate(() => ({
      t: window.__sb.getSimTime(),
      portraits: window.__sb.getPortraits().map((x) => ({
        id: x.id,
        phase: x.phase,
        morphKind: x.morphKind,
        face: x.face,
        toFace: x.toFace,
      })),
    }))
    report.reducedMotion[rmCase.name] = {
      zeroDriftStanding:
        JSON.stringify(posA) === JSON.stringify(posB) &&
        Buffer.compare(shot1, shot2) === 0,
      advancedRealTimeSec: Number((midChange.t - beforeT).toFixed(2)),
      plainSlowBlendActive: midChange.portraits.some(
        (x) => x.phase === 'morphing' && x.morphKind === 'blend',
      ),
      midPortraits: midChange.portraits,
    }
    await c.close()
  }

  await makeSideBySide(
    browser,
    join(SHOTS, 'b-v10-1080-8-t11.png'),
    'b-v10.html (Blurred 0.37 3rd portrait, fade-through-dark)',
    join(SHOTS, 'b-1080-8-t11.png'),
    'New b.html (Sharp 0.57 3rd portrait, independent clocks, WebGL morph)',
    join(SHOTS, 'compare-v10.png'),
  )

  writeFileSync(
    join(OUT, 'verify-report.json'),
    JSON.stringify(report, null, 2),
    'utf8',
  )
  return report
}

const browser = await launchBrowser()
try {
  const bReport = await auditB(browser)
  console.log(JSON.stringify(bReport, null, 2))
} finally {
  await browser.close()
}
