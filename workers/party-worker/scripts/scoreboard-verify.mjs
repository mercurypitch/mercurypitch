// Verifies out/scoreboard/b.html in headless Chromium:
//   - Zero external requests and zero console/page errors from file://
//   - Exact 0 px layout diff against out/scoreboard/b-v9.html across 1920x1080
//     (3, 8, 20), 1280x720 (8), 1180x820 (8), and 390x844 (8)
//   - One-time face-skin luminance & constant-chroma report
//   - Samples the page 4 times/second (0.25 s step) for 60 s (0..60 s) with
//     3, 8 and 20 singers (1920x1080) and 8 singers (1180x820, 390x844):
//       * largest number of faces above 10% light at once (<= 3 / 2 / 1)
//       * shortest and longest stay duration, overlapping changes (MUST be 0)
//       * bright-pixel (>0.10) clearance from orb glass/medals/text (MUST be 0)
//       * eye-height consistency and face-size spread per slot across swaps
//       * backdrop opacity (~0.35-0.40) and backdrop glow (MUST be 0)
//       * complete-or-none arc gate (<= 10% blocked)
//   - Performance (1x & 6x CPU), decoded memory < 60 MB, contrast >= 4.5:1,
//     prefers-reduced-motion still
//   - Screenshots at 6, 11, 16 s for 1920x1080 (3, 8, 20), 1180x820 (8),
//     and 390x844 (8), plus compare-v9.png
//
// Run:
//   node workers/party-worker/scripts/scoreboard-verify.mjs [out-dir]

import { mkdirSync, readFileSync } from 'node:fs'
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

async function compareLayoutVsV9(browser) {
  const v9Url = pathToFileURL(join(OUT, 'b-v9.html')).href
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
    const pV9 = await ctx.newPage()
    await pV9.goto(`${v9Url}?n=${tc.n}`)
    await pV9.evaluate(() => document.fonts.ready)
    await pV9.evaluate((cnt) => window.__sb.setCount(cnt), tc.n)
    await pV9.evaluate(() => window.__sb.whenPrepared())
    await pV9.waitForTimeout(300)
    const v9Boxes = await readLayoutBoxes(pV9)
    if (tc.name === '1080-n8') {
      await pV9.evaluate(() => window.__sb.jumpTo(11))
      await pV9.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await pV9.screenshot({ path: join(SHOTS, 'b-v9-1080-8-t11.png') })
    }

    const pNow = await ctx.newPage()
    await pNow.goto(`${nowUrl}?n=${tc.n}`)
    await pNow.evaluate(() => document.fonts.ready)
    await pNow.evaluate((cnt) => window.__sb.setCount(cnt), tc.n)
    await pNow.evaluate(() => window.__sb.whenPrepared())
    await pNow.waitForTimeout(300)
    const nowBoxes = await readLayoutBoxes(pNow)

    let maxDeltaPx = 0
    let worstKey = null
    const diff = {}
    for (const key of Object.keys(v9Boxes)) {
      const a = v9Boxes[key]
      const b = nowBoxes[key]
      if (!a || !b) continue
      const dx = Math.abs(b.x - a.x)
      const dy = Math.abs(b.y - a.y)
      const dr = Math.abs(b.x + b.w - (a.x + a.w))
      const db = Math.abs(b.y + b.h - (a.y + a.h))
      const d = Math.max(dx, dy, dr, db)
      diff[key] = { v9: a, now: b, maxDeltaPx: d }
      if (d > maxDeltaPx) {
        maxDeltaPx = d
        worstKey = key
      }
    }
    results[tc.name] = { maxDeltaPx, worstKey, boxes: diff }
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

/** Samples the page 4 times per second (0.25 s step) for 60 seconds (0..60 s):
 *  - maxFacesAbove10Pct: largest number of faces above 0.10 opacity at once
 *  - shortest & longest stay (both steady completed stays and initial trio)
 *  - overlappingChanges: count of samples where >= 2 slots are changing/dark
 *  - dupes, earlyRepeats (before all evening faces appeared), face-on-UI overlap */
async function sample60sAt4Hz(page) {
  return page.evaluate(() => {
    function area(a, b) {
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      return w > 0 && h > 0 ? w * h : 0
    }
    function rectArea(r) {
      return Math.max(1, (r.right - r.left) * (r.bottom - r.top))
    }

    const slotDefs = window.__sb.getSlots()
    const roster = window.__sb.getRoster()
    const uiRects = [
      ...document.querySelectorAll(
        '.orb, .singer-ball, .unscored-orb, .medal-svg, .singer-name, .hero-name, .champ-meta, .champ-song, .runner-meta, .lb-sub, .lb-score, .lb-bar, .lb-rank, .trio-song, .trio-meta, .trio-bar, .champ-bar, .sb-head, .trial-strip',
      ),
    ]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)

    const scoreRects = [...document.querySelectorAll('.lb-score')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)

    let maxFacesAbove10Pct = 0
    let overlappingChanges = 0
    let maxDupes = 0
    let earlyRepeats = 0
    let clipped = 0
    let worstCrossFaceOverlapPx2 = 0
    let worstCrossSoftOverlapRatio = 0
    let worstFaceOnUiPx2 = 0
    let phoneScoreOverlapPx2 = 0
    let fgMinStandingOpacity = 99
    let backdropStandingOpacities = new Set()
    let backdropMaxGlow = 0
    let maxGlowOpacity = 0
    let arcSeen = false
    let arcRuleViolations = 0
    let worstBrightUiOverlapPx2 = 0
    const arcsShownSlots = new Set()
    const eyeYBySlot = {}
    const faceHBySlot = {}

    // Track per-slot continuous appearances (> 0.10 opacity) & full-evening order
    const activeRun = {}
    const completedRuns = []
    const seenThisRound = new Set()
    let initialFaces = null
    const swapOrderObserved = []
    const prevChanging = new Set()

    for (let step = 0; step <= 240; step += 1) {
      const t = step * 0.25
      window.__sb.evalAt(t)
      const ps = window.__sb.getPortraits()

      if (t === 2.0) {
        initialFaces = ps.map((p) => ({
          slot: p.slotIdx,
          id: p.id,
          mode: p.mode,
          h: Math.round(p.h),
          w: Math.round(p.w),
          eyeY: p.eyeY,
          faceH: p.faceH,
          face: p.face,
          op: p.opacity,
          glowOp: p.glowOpacity,
          hasArc: p.hasArc,
          arcBlockedFrac: p.arcBlockedFrac,
          brightUiOverlapPx2: p.brightUiOverlapPx2,
        }))
      }

      const above10 = ps.filter((p) => p.opacity > 0.1)
      maxFacesAbove10Pct = Math.max(maxFacesAbove10Pct, above10.length)

      // Count how many slots are currently changing (changing-out, changing-in, or dark)
      const bySlot = {}
      for (const p of ps) bySlot[p.slotIdx] = p
      let changingNow = 0
      for (let si = 0; si < slotDefs.length; si += 1) {
        const p = bySlot[si]
        const isChanging =
          !p || p.phase === 'changing-out' || p.phase === 'changing-in'
        // Exclude t < 1.5 s initial opening fade-in
        if (t >= 1.5 && isChanging) {
          changingNow += 1
          if (!prevChanging.has(si)) {
            swapOrderObserved.push({ t, slot: si })
            prevChanging.add(si)
          }
        } else if (t >= 1.5 && p && p.phase === 'standing') {
          prevChanging.delete(si)
        }
      }
      if (changingNow >= 2) overlappingChanges += 1

      const names = new Set()
      let dupes = 0
      for (let i = 0; i < above10.length; i += 1) {
        const a = above10[i]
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
        maxGlowOpacity = Math.max(maxGlowOpacity, a.glowOpacity)
        if (a.hasArc) {
          arcsShownSlots.add(a.id)
          if (a.arcOpacity > 0.5 && a.arcReveal > 0.5) arcSeen = true
          if (a.arcBlockedFrac > 0.1) arcRuleViolations += 1
        }

        if (!eyeYBySlot[a.id]) eyeYBySlot[a.id] = []
        if (!faceHBySlot[a.id]) faceHBySlot[a.id] = []
        if (a.phase === 'standing') {
          eyeYBySlot[a.id].push(a.eyeY)
          faceHBySlot[a.id].push(a.faceH)
        }

        if (names.has(a.face)) dupes += 1
        names.add(a.face)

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
        if (a.vw <= 640) {
          for (const sr of scoreRects) {
            phoneScoreOverlapPx2 = Math.max(
              phoneScoreOverlapPx2,
              area(a.imgBox, sr),
            )
          }
        }
        for (let j = i + 1; j < above10.length; j += 1) {
          const b = above10[j]
          worstCrossFaceOverlapPx2 = Math.max(
            worstCrossFaceOverlapPx2,
            area(a.coreFaceBox || a.faceBox, b.coreFaceBox || b.faceBox),
          )
          const sa = area(a.softBox, b.softBox)
          if (sa > 0) {
            worstCrossSoftOverlapRatio = Math.max(
              worstCrossSoftOverlapRatio,
              sa / Math.min(rectArea(a.softBox), rectArea(b.softBox)),
            )
          }
        }
      }
      maxDupes = Math.max(maxDupes, dupes)

      // Update continuous run tracking for stay duration & early-repeat checks
      for (let si = 0; si < slotDefs.length; si += 1) {
        const p = bySlot[si]
        const vis = p && p.opacity > 0.1
        const cur = activeRun[si]
        if (vis) {
          if (!cur || cur.face !== p.face) {
            if (cur) {
              completedRuns.push({
                slot: si,
                face: cur.face,
                startT: cur.startT,
                endT: t,
                durSec: Number((t - cur.startT).toFixed(2)),
                isInitial: cur.startT < 1.0,
              })
            }
            // Check if this face returned before all evening faces appeared
            if (seenThisRound.has(p.face)) {
              if (seenThisRound.size < roster.length) earlyRepeats += 1
              else seenThisRound.clear()
            }
            seenThisRound.add(p.face)
            activeRun[si] = { face: p.face, startT: t }
          }
        } else if (cur) {
          completedRuns.push({
            slot: si,
            face: cur.face,
            startT: cur.startT,
            endT: t,
            durSec: Number((t - cur.startT).toFixed(2)),
            isInitial: cur.startT < 1.0,
          })
          delete activeRun[si]
        }
      }
    }

    const steadyRuns = completedRuns.filter((r) => !r.isInitial)
    const initialRuns = completedRuns.filter((r) => r.isInitial)
    const allDurs = completedRuns.map((r) => r.durSec)
    const steadyDurs = steadyRuns.map((r) => r.durSec)

    const eyeYSpreadBySlot = {}
    const faceHSpreadBySlot = {}
    for (const id of Object.keys(eyeYBySlot)) {
      const ys = eyeYBySlot[id]
      const fs = faceHBySlot[id]
      eyeYSpreadBySlot[id] =
        ys.length > 0
          ? Number((Math.max(...ys) - Math.min(...ys)).toFixed(1))
          : 0
      faceHSpreadBySlot[id] =
        fs.length > 0
          ? [Math.round(Math.min(...fs)), Math.round(Math.max(...fs))]
          : [0, 0]
    }

    return {
      slots: slotDefs.length,
      heightsPx: slotDefs.map((s) => s.h),
      centers: slotDefs.map((s) => [s.cx, s.cy]),
      initialFaces,
      maxFacesAbove10Pct,
      overlappingChanges,
      shortestSteadyStaySec:
        steadyDurs.length > 0 ? Math.min(...steadyDurs) : null,
      longestSteadyStaySec:
        steadyDurs.length > 0 ? Math.max(...steadyDurs) : null,
      initialStaysSec: initialRuns.map((r) => r.durSec),
      allCompletedStaysCount: allDurs.length,
      swapOrderSlots: swapOrderObserved.map((x) => x.slot),
      fgMinStandingOpacity: Number(fgMinStandingOpacity.toFixed(2)),
      backdropStandingOpacities: [...backdropStandingOpacities],
      backdropMaxGlow: Number(backdropMaxGlow.toFixed(2)),
      maxGlowOpacity: Number(maxGlowOpacity.toFixed(2)),
      arcSeen,
      arcsShownSlots: [...arcsShownSlots],
      arcRuleViolations,
      worstBrightUiOverlapPx2,
      eyeYSpreadBySlot,
      faceHSpreadBySlot,
      dupes: maxDupes,
      earlyRepeats,
      clipped,
      worstCrossFaceOverlapPx2: Math.round(worstCrossFaceOverlapPx2),
      worstCrossSoftOverlapRatio: Number(worstCrossSoftOverlapRatio.toFixed(4)),
      worstFaceOnUiPx2: Math.round(worstFaceOnUiPx2),
      phoneScoreOverlapPx2: Math.round(phoneScoreOverlapPx2),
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
  await p.waitForTimeout(200)
  await p.screenshot({ path: outPath })
  await ctx.close()
}

async function auditB(browser) {
  const filePath = join(OUT, 'b.html')
  const fileUrl = pathToFileURL(filePath).href
  const SHOT_TIMES = [6, 11, 16]

  const report = {
    externalRequests: [],
    errors: [],
    layoutVsV9: null,
    luminanceSummary: null,
    memory20: null,
    ownOnlyCheck: {},
    portraitNamesHidden: true,
    normal1x: null,
    throttled6x: null,
    sample1080: {},
    sample1180_n8: null,
    sample390_n8: null,
    contrast8: null,
    contrast20: null,
    reducedMotionStill: false,
    reducedMotionVisiblePortraits: 0,
  }

  // 0. Exact 0 px box diff vs b-v9.html
  report.layoutVsV9 = await compareLayoutVsV9(browser)

  // 1. 1920x1080 audit: requests, errors, 1x perf, memory, luminance, 4 Hz 60 s sampling, shots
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
  await page.waitForTimeout(1600)
  await page.evaluate(() => window.__sb.resetPerf())
  await page.waitForTimeout(2400)
  const log1x = await page.evaluate(() => window.__sb.getPerf())
  const dts1x = log1x
    .slice(2)
    .map((f) => f.dtMs)
    .sort((a, b) => a - b)
  const draws1x = log1x
    .slice(2)
    .map((f) => f.drawMs)
    .sort((a, b) => a - b)
  report.normal1x = {
    frames: dts1x.length,
    drawMedianMs: Number(percentile(draws1x, 50).toFixed(2)),
    frameMedianMs: Number(percentile(dts1x, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts1x, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts1x, 50))).toFixed(1)),
  }
  report.memory20 = await page.evaluate(() => window.__sb.getMemory())
  const lumAll = await page.evaluate(() => window.__sb.getLuminanceReport())
  const lumVals = Object.values(lumAll)
  report.luminanceSummary = {
    totalPrepared: lumVals.length,
    liftedCount: lumVals.filter((x) => x.lifted).length,
    minBeforeMean: Math.min(...lumVals.map((x) => x.beforeMean)),
    maxBeforeMean: Math.max(...lumVals.map((x) => x.beforeMean)),
    minAfterMean: Math.min(...lumVals.map((x) => x.afterMean)),
    maxAfterMean: Math.max(...lumVals.map((x) => x.afterMean)),
    maxPeakChannelAfter: Math.max(...lumVals.map((x) => x.peakChannel)),
    samples: {
      'amy-winehouse': lumAll['amy-winehouse'] || null,
      'lady-gaga': lumAll['lady-gaga'] || null,
      'david-bowie': lumAll['david-bowie'] || null,
      'nina-simone': lumAll['nina-simone'] || null,
      adele: lumAll.adele || null,
      freddie: lumAll.freddie || null,
      'whitney-houston': lumAll['whitney-houston'] || null,
      'aretha-franklin': lumAll['aretha-franklin'] || null,
      'johnny-cash': lumAll['johnny-cash'] || null,
    },
  }

  report.portraitNamesHidden = await page.evaluate(() => {
    const body = document.body.innerText.toLowerCase()
    return [
      'adele',
      'freddie',
      'whitney',
      'aretha',
      'elvis',
      'johnny cash',
    ].every((name) => !body.includes(name))
  })

  const OWN_ONLY = ['bruce-dickinson', 'johnny-cash', 'michael-jackson']
  for (const n of [3, 8, 20]) {
    await page.evaluate((cnt) => window.__sb.setCount(cnt), n)
    await page.evaluate(() => window.__sb.whenPrepared())
    await page.waitForTimeout(1800)

    const roster = await page.evaluate(() => window.__sb.getRoster())
    report.ownOnlyCheck[n] = {
      poolSize: roster.length,
      ownOnlyViolations: roster.filter(
        (r) => OWN_ONLY.includes(r.face) && !r.isOwn,
      ).length,
    }

    report.sample1080[n] = await sample60sAt4Hz(page)

    for (const t of SHOT_TIMES) {
      await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await page.screenshot({ path: join(SHOTS, `b-1080-${n}-t${t}.png`) })
    }
    if (n === 8) report.contrast8 = await measureContrast(page, SHOT_TIMES)
    if (n === 20) report.contrast20 = await measureContrast(page, SHOT_TIMES)
  }

  // 2. 6x CPU throttling at 1920x1080 with 20 singers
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
  await page6x.waitForTimeout(2200)
  await page6x.evaluate(() => window.__sb.resetPerf())
  await page6x.waitForTimeout(2800)
  const log6x = await page6x.evaluate(() => window.__sb.getPerf())
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  const dts6x = log6x
    .slice(2)
    .map((f) => f.dtMs)
    .sort((a, b) => a - b)
  const draws6x = log6x
    .slice(2)
    .map((f) => f.drawMs)
    .sort((a, b) => a - b)
  report.throttled6x = {
    frames: dts6x.length,
    drawMedianMs: Number(percentile(draws6x, 50).toFixed(2)),
    frameMedianMs: Number(percentile(dts6x, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts6x, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts6x, 50))).toFixed(1)),
  }
  await ctx6x.close()
  await ctx1080.close()

  // 3. 1180x820 (8 singers): 4 Hz 60 s sampling + shots at 6, 11, 16 s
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
    await p.waitForTimeout(1400)
    report.sample1180_n8 = await sample60sAt4Hz(p)
    for (const t of SHOT_TIMES) {
      await p.evaluate((sec) => window.__sb.jumpTo(sec), t)
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await p.screenshot({ path: join(SHOTS, `b-1180-8-t${t}.png`) })
    }
    await c.close()
  }

  // 4. 390x844 phone (8 singers): 4 Hz 60 s sampling + shots at 6, 11, 16 s
  {
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`390x844: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => window.__sb.whenPrepared())
    await p.waitForTimeout(1400)
    report.sample390_n8 = await sample60sAt4Hz(p)
    for (const t of SHOT_TIMES) {
      await p.evaluate((sec) => window.__sb.jumpTo(sec), t)
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await p.screenshot({ path: join(SHOTS, `b-phone-8-t${t}.png`) })
    }
    await c.close()
  }

  // 5. prefers-reduced-motion: reduce
  const ctxRed = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  const pRed = await ctxRed.newPage()
  await pRed.goto(`${fileUrl}?n=8`)
  await pRed.evaluate(() => document.fonts.ready)
  await pRed.evaluate(() => window.__sb.whenPrepared())
  await pRed.waitForTimeout(600)
  report.reducedMotionVisiblePortraits = await pRed.evaluate(
    () => window.__sb.getPortraits().filter((p) => p.opacity > 0.1).length,
  )
  const buf1 = await pRed.screenshot({ type: 'png' })
  await pRed.waitForTimeout(1600)
  const buf2 = await pRed.screenshot({ type: 'png' })
  report.reducedMotionStill = Buffer.compare(buf1, buf2) === 0
  await ctxRed.close()

  await makeSideBySide(
    browser,
    join(SHOTS, 'b-v9-1080-8-t11.png'),
    'b-v9.html (Previous, t=11s: stuffed behind orb + bright pasted 3rd)',
    join(SHOTS, 'b-1080-8-t11.png'),
    'New b.html (Clear of orb glass, uniform eyes, soft dim backdrop, constant-chroma lift)',
    join(SHOTS, 'compare-v9.png'),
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
