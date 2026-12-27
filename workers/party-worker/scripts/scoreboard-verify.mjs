// Verifies out/scoreboard/a.html, out/scoreboard/b.html and the side-by-side
// real end-screen voiceprint comparison in headless Chromium:
//   - Side-by-side screenshot of real TV end screen vs baked scoreboard ring
//   - Zero external requests and zero console/page errors from file://
//   - All text >= 26px and singer names >= 36px at 1920x1080 (3, 8, 15, 20)
//   - Measured WCAG text contrast >= 4.5:1 against brightest background pixel
//     behind every visible text box across t = 2s, 7s, 14s and peak swells
//   - Visible movement check over 5s: near rings move >= 60px or turn >= 12deg
//   - Zero overlap between the bottom trial switch strip and any row/podium
//   - Frame times at 1920x1080 with 20 singers and 6x CPU throttling (>= 30 fps)
//   - prefers-reduced-motion: reduce stands completely still
//   - Screenshots at 1920x1080 (3, 8, 15, 20 singers; t=2s, 7s, 14s; last page),
//     1180x820, 820x1180 and 390x844
//
// Run:
//   node workers/party-worker/scripts/scoreboard-verify.mjs [out-dir]

import { existsSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoDir = join(here, '../../..')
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

async function captureComparison(browser) {
  const cmpPath = join(OUT, 'compare-voiceprint.html')
  if (!existsSync(cmpPath)) return
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page = await ctx.newPage()
  await page.goto(pathToFileURL(cmpPath).href)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(2400)
  await page.screenshot({ path: join(SHOTS, 'compare-voiceprint.png') })
  await ctx.close()
}

/** Measures worst-case WCAG contrast of every visible leaf text box against
 * the actual brightest rendered background pixel behind its exact glyph rects
 * across multiple timestamps. */
async function measureContrast(page, timestamps) {
  const SELECTOR = [
    '.singer-name',
    '.hero-name',
    '.pod-meta',
    '.pod-song',
    '.champ-meta',
    '.champ-song',
    '.runner-meta',
    '.r-sub',
    '.r-score',
    '.r-place',
    '.lb-sub',
    '.lb-score',
    '.lb-rank',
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

async function checkStripOverlap(page) {
  return page.evaluate(() => {
    const strip = document.querySelector('.trial-strip')
    if (!strip) return 0
    const sr = strip.getBoundingClientRect()
    const targets = document.querySelectorAll(
      '.pod-plate, .roster-row, .lb-row, .champ-plate, .runner-plate, .trio-card',
    )
    let hits = 0
    for (const el of targets) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const hit =
        r.left < sr.right &&
        r.right > sr.left &&
        r.top < sr.bottom - 1 &&
        r.bottom > sr.top + 1
      if (hit) hits += 1
    }
    return hits
  })
}

async function auditProposal(browser, key) {
  const filePath = join(OUT, `${key}.html`)
  const fileUrl = pathToFileURL(filePath).href
  const report = {
    key,
    externalRequests: [],
    errors: [],
    minName1080: {},
    minText1080: {},
    fit1080: {},
    nearMotion5s: null,
    contrast: null,
    perf6x: null,
    reducedMotionStill: false,
    stripOverlaps: {},
  }

  const ctx1080 = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page = await ctx1080.newPage()
  page.on('request', (req) => {
    const u = req.url()
    if (u !== fileUrl && !u.startsWith('data:')) {
      report.externalRequests.push(u)
    }
  })
  page.on('pageerror', (err) => report.errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error')
      report.errors.push(`console.error: ${msg.text()}`)
  })

  await page.goto(fileUrl)
  await page.evaluate(() => document.fonts.ready)

  for (const n of [3, 8, 15, 20]) {
    await page.evaluate((cnt) => window.__sb.setCount(cnt), n)
    await page.waitForTimeout(2200)
    await page.evaluate(() => window.__sb.jumpTo(2.0))
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r())),
    )

    const metrics = await page.evaluate(() => {
      const names = [
        ...document.querySelectorAll('.singer-name, .hero-name'),
      ].map((el) => parseFloat(getComputedStyle(el).fontSize))
      const allTextEls = [
        ...document.querySelectorAll(
          '.singer-name, .hero-name, .pod-meta, .pod-song, .champ-meta, .champ-song, .runner-meta, .r-sub, .r-score, .r-place, .lb-sub, .lb-score, .lb-rank, .trio-song, .trio-meta, .sb-brand span, .sb-totals, .corner-btn',
        ),
      ].filter((el) => {
        const cs = getComputedStyle(el)
        return (
          cs.display !== 'none' &&
          cs.visibility !== 'hidden' &&
          (el.textContent || '').trim().length > 0 &&
          el.getBoundingClientRect().width > 0
        )
      })
      const minText = allTextEls.reduce(
        (m, el) => Math.min(m, parseFloat(getComputedStyle(el).fontSize)),
        999,
      )
      const minName = names.reduce((m, v) => Math.min(m, v), 999)
      const rowOrbText = [
        ...document.querySelectorAll('.mini-orb-wrap .orb-value'),
      ].length
      const bodyText = document.body.innerText
      return {
        minName,
        minText,
        rowOrbText,
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        overflowY: document.documentElement.scrollHeight - window.innerHeight,
        hasZeroPct: /\b0%/.test(bodyText),
      }
    })
    report.minName1080[n] = metrics.minName
    report.minText1080[n] = metrics.minText
    report.fit1080[n] = {
      overflowX: metrics.overflowX,
      overflowY: metrics.overflowY,
      hasZeroPct: metrics.hasZeroPct,
      rowOrbNumbers: metrics.rowOrbText,
    }
    report.stripOverlaps[`1080-${n}`] = await checkStripOverlap(page)
    await page.screenshot({ path: join(SHOTS, `${key}-1080-${n}.png`) })

    // Inspect last page on 20 singers to verify balanced paging & unscored rows.
    if (n === 20) {
      const lastP = (await page.evaluate(() => window.__sb.pageCount())) - 1
      await page.evaluate((p) => window.__sb.setPage(p), lastP)
      await page.waitForTimeout(250)
      await page.evaluate(() => window.__sb.jumpTo(7.0))
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      const pLast = await page.evaluate(() => ({
        rowsOnLastPage: document.querySelectorAll('.roster-row, .lb-row')
          .length,
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        overflowY: document.documentElement.scrollHeight - window.innerHeight,
        hasZeroPct: /\b0%/.test(document.body.innerText),
        hasNotScored: document.body.innerText.includes('Not scored'),
      }))
      report.fit1080['20-last'] = pLast
      await page.screenshot({ path: join(SHOTS, `${key}-1080-20-last.png`) })
      await page.evaluate(() => window.__sb.setPage(0))
    }
  }

  // Three moments at 2, 7 and 14 seconds (8 singers on 1920x1080) + measure near-ring motion!
  await page.evaluate(() => window.__sb.setCount(8))
  await page.waitForTimeout(2200)
  await page.evaluate(() => window.__sb.jumpTo(2.0))
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => r())),
  )
  const m2 = await page.evaluate(() => window.__sb.getRingMetrics())
  await page.screenshot({ path: join(SHOTS, `${key}-1080-t2.png`) })

  await page.evaluate(() => window.__sb.jumpTo(7.0))
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => r())),
  )
  const m7 = await page.evaluate(() => window.__sb.getRingMetrics())
  await page.screenshot({ path: join(SHOTS, `${key}-1080-t7.png`) })

  await page.evaluate(() => window.__sb.jumpTo(14.0))
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => r())),
  )
  await page.screenshot({ path: join(SHOTS, `${key}-1080-t14.png`) })

  const nearDeltas = m2
    .map((r2, idx) => ({ r2, r7: m7[idx] }))
    .filter(({ r2 }) => r2.layer === 2)
    .map(({ r2, r7 }) => ({
      movePx: Number(Math.hypot(r7.x - r2.x, r7.y - r2.y).toFixed(1)),
      turnDeg: Number(Math.abs(r7.rotDeg - r2.rotDeg).toFixed(1)),
      diamPx: r2.diamPx,
    }))
  report.nearMotion5s = {
    ringCount: m2.length,
    minDiamPx: Math.min(...m2.map((r) => r.diamPx)),
    maxDiamPx: Math.max(...m2.map((r) => r.diamPx)),
    minNearMovePx: Math.min(...nearDeltas.map((d) => d.movePx)),
    minNearTurnDeg: Math.min(...nearDeltas.map((d) => d.turnDeg)),
  }

  // Contrast measurement on densest 20-singer view across t = 2s, 7s, 14s + intermediate peaks.
  await page.evaluate(() => window.__sb.setCount(20))
  await page.waitForTimeout(2200)
  report.contrast = await measureContrast(page, [2.0, 4.5, 7.0, 10.5, 14.0])

  // 6x CPU throttle at 1920x1080 with 20 singers.
  const cdp = await ctx1080.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.__sb.resetPerf())
  await page.waitForTimeout(3200)
  const perfLog = await page.evaluate(() => window.__sb.getPerf())
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  const dts = perfLog
    .slice(2)
    .map((f) => f.dtMs)
    .sort((a, b) => a - b)
  const draws = perfLog
    .slice(2)
    .map((f) => f.drawMs)
    .sort((a, b) => a - b)
  report.perf6x = {
    frames: dts.length,
    frameMedianMs: Number(percentile(dts, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts, 95).toFixed(2)),
    frameMaxMs: Number((dts[dts.length - 1] || 0).toFixed(2)),
    drawMedianMs: Number(percentile(draws, 50).toFixed(2)),
    drawP95Ms: Number(percentile(draws, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts, 50))).toFixed(1)),
  }
  await ctx1080.close()

  // Responsive check: 1180x820, 820x1180, 390x844
  for (const vp of [
    { tag: 'tablet-1180x820', width: 1180, height: 820, n: 8 },
    { tag: 'tablet-820x1180', width: 820, height: 1180, n: 8 },
    { tag: 'phone-390x844', width: 390, height: 844, n: 8 },
  ]) {
    const c = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.width <= 450 ? 2 : 1,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) =>
      report.errors.push(`${vp.tag} pageerror: ${err.message}`),
    )
    await p.goto(`${fileUrl}?n=${vp.n}`)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(2200)
    await p.evaluate(() => window.__sb.jumpTo(2.0))
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    report[`overflow_${vp.tag}`] = await p.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    report.stripOverlaps[vp.tag] = await checkStripOverlap(p)
    await p.screenshot({ path: join(SHOTS, `${key}-${vp.tag}.png`) })
    await c.close()
  }

  // prefers-reduced-motion: reduce -> byte-identical screenshots!
  const ctxRed = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  const pRed = await ctxRed.newPage()
  await pRed.goto(`${fileUrl}?n=20`)
  await pRed.evaluate(() => document.fonts.ready)
  await pRed.waitForTimeout(500)
  const buf1 = await pRed.screenshot({ type: 'png' })
  await pRed.waitForTimeout(1800)
  const buf2 = await pRed.screenshot({ type: 'png' })
  report.reducedMotionStill = Buffer.compare(buf1, buf2) === 0
  await ctxRed.close()

  return report
}

const browser = await launchBrowser()
try {
  await captureComparison(browser)
  const resA = await auditProposal(browser, 'a')
  const resB = await auditProposal(browser, 'b')
  console.log(JSON.stringify({ a: resA, b: resB }, null, 2))
} finally {
  await browser.close()
}
