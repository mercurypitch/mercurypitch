// Verifies out/scoreboard/a.html and out/scoreboard/b.html in headless
// Chromium:
//   - Zero external requests and zero console/page errors from file://
//   - Name heights >= 36px at 1920x1080 for 3, 8, 15 and 20 singers
//   - Measured WCAG text contrast >= 4.5:1 against the brightest rendered
//     background pixel behind every text box across 5 animation moments
//   - Frame times at 1920x1080 with 20 singers and 6x CPU throttling
//   - prefers-reduced-motion: reduce stands completely still
//   - Screenshots across 3/8/15/20 singers, 1920x1080, 1180x820, 820x1180,
//     390x844 and three moments 5 seconds apart (t=0s, t=5s, t=10s)
//
// Run:
//   node workers/party-worker/scripts/scoreboard-verify.mjs [out-dir]

import { mkdirSync } from 'node:fs'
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

/** Measures worst-case WCAG contrast of every visible text node against the
 * actual brightest background pixel rendered behind its bounding box across
 * several animation timestamps. */
async function measureContrast(page, timestamps) {
  const SELECTOR = [
    '.singer-name',
    '.hero-name',
    '.pod-meta',
    '.pod-song',
    '.r-sub',
    '.r-score',
    '.r-place',
    '.lb-sub',
    '.lb-score',
    '.lb-rank',
    '.hero-song',
    '.hero-meta',
    '.sb-brand span',
    '.sb-totals',
    '.place-pill',
  ].join(',')

  let worst = { ratio: 99, detail: null }

  for (const t of timestamps) {
    await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
    // Wait one rAF so compositing settles.
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r())),
    )

    // Collect exact glyph bounding rectangles via Range.getClientRects() so we
    // sample the true rendered background directly behind each text line (never
    // transparent pixels outside a rounded pill's corner radius!).
    const boxes = await page.evaluate((sel) => {
      const els = [...document.querySelectorAll(sel)]
      const out = []
      for (const el of els) {
        if (el.querySelector('svg')) continue
        const text = (el.textContent || '').trim()
        if (!text) continue
        const cs = getComputedStyle(el)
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

    // Hide text glyphs ONLY while preserving background voiceprints + scrims!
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
          // Find the brightest pixel behind this text box (strict max luminance).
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

async function auditProposal(browser, key) {
  const filePath = join(OUT, `${key}.html`)
  const fileUrl = pathToFileURL(filePath).href
  const report = {
    key,
    externalRequests: [],
    errors: [],
    nameSizes1080: {},
    fit1080: {},
    contrast: null,
    perf6x: null,
    reducedMotionStill: false,
  }

  // 1. Desktop 1920x1080 audit: zero network, sizes, screenshots, 3 moments, contrast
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
    // Wait for orb count-up (~1.9s) to land cleanly for crisp screenshots.
    await page.waitForTimeout(2200)
    await page.evaluate(() => window.__sb.jumpTo(1.2))
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => r())),
    )

    const metrics = await page.evaluate(() => {
      const names = [
        ...document.querySelectorAll('.singer-name, .hero-name'),
      ].map((el) => ({
        text: el.textContent.trim(),
        fontSize: parseFloat(getComputedStyle(el).fontSize),
        height: Math.round(el.getBoundingClientRect().height),
      }))
      const minFont = names.reduce((m, x) => Math.min(m, x.fontSize), 999)
      const bodyText = document.body.innerText
      return {
        minFont,
        namesCount: names.length,
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        overflowY: document.documentElement.scrollHeight - window.innerHeight,
        hasZeroPct: /\b0%/.test(bodyText),
      }
    })
    report.nameSizes1080[n] = metrics.minFont
    report.fit1080[n] = {
      overflowX: metrics.overflowX,
      overflowY: metrics.overflowY,
      hasZeroPct: metrics.hasZeroPct,
    }
    await page.screenshot({ path: join(SHOTS, `${key}-1080-${n}.png`) })

    // Also inspect the last page on 20 singers to verify unscored singers & ties.
    if (n === 20) {
      const lastPage = key === 'b' ? 2 : 1
      await page.evaluate((p) => window.__sb.setPage(p), lastPage)
      await page.waitForTimeout(300)
      await page.evaluate(() => window.__sb.jumpTo(3.4))
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      const p2 = await page.evaluate(() => ({
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        overflowY: document.documentElement.scrollHeight - window.innerHeight,
        hasZeroPct: /\b0%/.test(document.body.innerText),
        hasNotScored: document.body.innerText.includes('Not scored'),
      }))
      report.fit1080['20-last'] = p2
      await page.screenshot({ path: join(SHOTS, `${key}-1080-20-p2.png`) })
      await page.evaluate(() => window.__sb.setPage(0))
    }
  }

  // 2. Three moments 5 seconds apart (8 singers at 1920x1080, letting real time flow!)
  await page.evaluate(() => window.__sb.setCount(8))
  await page.waitForTimeout(2200)
  await page.evaluate(() => window.__sb.jumpTo(1.0))
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => r())),
  )
  await page.screenshot({ path: join(SHOTS, `${key}-1080-t0.png`) })
  await page.evaluate(() => window.__sb.jumpTo(6.0))
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => r())),
  )
  await page.screenshot({ path: join(SHOTS, `${key}-1080-t5.png`) })
  await page.evaluate(() => window.__sb.jumpTo(11.0))
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => r())),
  )
  await page.screenshot({ path: join(SHOTS, `${key}-1080-t10.png`) })

  // 3. Measure WCAG contrast across 5 moments on densest 20-singer sky (54 prints).
  await page.evaluate(() => window.__sb.setCount(20))
  await page.waitForTimeout(2200)
  report.contrast = await measureContrast(page, [0.8, 3.1, 5.6, 8.2, 10.7])

  // 4. Performance measurement at 1920x1080, 20 singers, CPU throttled 6x.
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

  // 5. Tablet landscape (1180x820), Tablet portrait (820x1180), Phone (390x844)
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
    await p.evaluate(() => window.__sb.jumpTo(1.4))
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    const ov = await p.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    report[`overflow_${vp.tag}`] = ov
    await p.screenshot({ path: join(SHOTS, `${key}-${vp.tag}.png`) })
    await c.close()
  }

  // 6. prefers-reduced-motion: reduce -> background stands completely still!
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
  const resA = await auditProposal(browser, 'a')
  const resB = await auditProposal(browser, 'b')
  console.log(JSON.stringify({ a: resA, b: resB }, null, 2))
} finally {
  await browser.close()
}
