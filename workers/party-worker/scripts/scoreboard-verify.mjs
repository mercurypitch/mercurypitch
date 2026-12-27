// Verifies out/scoreboard/a.html and out/scoreboard/b.html in headless
// Chromium:
//   - Zero external requests and zero console/page errors from file://
//   - Adaptive resolution governor: checks starting rung & steady rung at 1x
//     CPU and at 6x CPU throttling on 1920x1080 with 20 singers
//   - All text >= 26px and singer names >= 36px at 1920x1080
//   - Measured WCAG text contrast >= 4.5:1 against brightest background pixel
//     behind every visible text glyph box across t = 2s, 4.5s, 7s, 10.5s, 14s
//   - Visible drift & turning across 5 seconds (near and far rings)
//   - Zero vertical scroll at 1180x820 on A and B (8 singers)
//   - Phone 390x844: long names max 2 lines, 2nd/3rd subline >= 15px, zero strip overlap
//   - prefers-reduced-motion: reduce stands completely still
//   - Screenshots: 1920x1080 (8 & 20 singers at t=2s, 7s, 14s; 3 singers; last page),
//     1180x820 and 390x844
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
    '.r-place span',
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
    startGovernor: null,
    normal1x: null,
    throttled6x: null,
    minName1080: {},
    minText1080: {},
    fit1080: {},
    motion5s: null,
    contrast: null,
    tablet1180: null,
    phone390: null,
    reducedMotionStill: false,
  }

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

  // 1. Open at 1920x1080 with 20 singers on normal (1x) CPU and let governor run >= 1 full 40-frame window.
  await page.goto(`${fileUrl}?n=20`)
  await page.evaluate(() => document.fonts.ready)
  report.startGovernor = await page.evaluate(() => window.__sb.getGovernor())
  for (let i = 0; i < 18; i += 1) {
    await page.waitForTimeout(800)
    const g = await page.evaluate(() => window.__sb.getGovernor())
    if (g.evalCount >= 2 || (g.evalCount >= 1 && g.lastMedianMs <= 26)) break
  }
  await page.evaluate(() => window.__sb.resetPerf())
  await page.waitForTimeout(2000)
  const log1x = await page.evaluate(() => window.__sb.getPerf())
  const gov1x = await page.evaluate(() => window.__sb.getGovernor())
  const dts1x = log1x
    .slice(2)
    .map((f) => f.dtMs)
    .sort((a, b) => a - b)
  const draws1x = log1x
    .slice(2)
    .map((f) => f.drawMs)
    .sort((a, b) => a - b)
  report.normal1x = {
    governor: gov1x,
    frames: dts1x.length,
    drawMedianMs: Number(percentile(draws1x, 50).toFixed(2)),
    frameMedianMs: Number(percentile(dts1x, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts1x, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts1x, 50))).toFixed(1)),
  }

  // 2. Capture sharp 1920x1080 views: 8 & 20 singers at t=2, 7, 14s, plus 3 singers & 20 last page.
  // Re-open fresh on 1x for guaranteed native-resolution screenshots & contrast measurements.
  for (const n of [8, 20]) {
    await page.evaluate((cnt) => window.__sb.setCount(cnt), n)
    await page.waitForTimeout(2100)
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
      return {
        minName: names.reduce((m, v) => Math.min(m, v), 999),
        minText: allTextEls.reduce(
          (m, el) => Math.min(m, parseFloat(getComputedStyle(el).fontSize)),
          999,
        ),
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        overflowY: document.documentElement.scrollHeight - window.innerHeight,
        hasZeroPct: /\b0%/.test(document.body.innerText),
      }
    })
    report.minName1080[n] = metrics.minName
    report.minText1080[n] = metrics.minText
    report.fit1080[n] = {
      overflowX: metrics.overflowX,
      overflowY: metrics.overflowY,
      hasZeroPct: metrics.hasZeroPct,
      stripOverlap: await checkStripOverlap(page),
    }

    let m2 = null
    let m7 = null
    for (const t of [2, 7, 14]) {
      await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      if (n === 8 && t === 2)
        m2 = await page.evaluate(() => window.__sb.getRingMetrics())
      if (n === 8 && t === 7)
        m7 = await page.evaluate(() => window.__sb.getRingMetrics())
      await page.screenshot({
        path: join(SHOTS, `${key}-1080-${n}-t${t}.png`),
      })
    }
    if (n === 8 && m2 && m7) {
      const near = m2
        .map((r2, idx) => ({ r2, r7: m7[idx] }))
        .filter(({ r2 }) => r2.layer === 2)
      const far = m2
        .map((r2, idx) => ({ r2, r7: m7[idx] }))
        .filter(({ r2 }) => r2.layer === 0)
      report.motion5s = {
        nearMinMovePx: Number(
          Math.min(
            ...near.map(({ r2, r7 }) => Math.hypot(r7.x - r2.x, r7.y - r2.y)),
          ).toFixed(1),
        ),
        nearMinTurnDeg: Number(
          Math.min(
            ...near.map(({ r2, r7 }) => Math.abs(r7.rotDeg - r2.rotDeg)),
          ).toFixed(1),
        ),
        farMinTurnDeg: Number(
          Math.min(
            ...far.map(({ r2, r7 }) => Math.abs(r7.rotDeg - r2.rotDeg)),
          ).toFixed(1),
        ),
      }
    }
    if (n === 20) {
      // Measure contrast across 5 moments on densest 20-singer view.
      report.contrast = await measureContrast(page, [2.0, 4.5, 7.0, 10.5, 14.0])
      const lastP = (await page.evaluate(() => window.__sb.pageCount())) - 1
      await page.evaluate((p) => window.__sb.setPage(p), lastP)
      await page.waitForTimeout(200)
      await page.evaluate(() => window.__sb.jumpTo(7.0))
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await page.screenshot({ path: join(SHOTS, `${key}-1080-20-last.png`) })
      await page.evaluate(() => window.__sb.setPage(0))
    }
  }

  // 3. 6x CPU throttling governor run on fresh 1920x1080 with 20 singers!
  const ctx6x = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page6x = await ctx6x.newPage()
  const cdp = await ctx6x.newCDPSession(page6x)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page6x.goto(`${fileUrl}?n=20`)
  await page6x.evaluate(() => document.fonts.ready)
  // Wait until governor settles (reaches a rung with median <= 26ms or bottom rung 640).
  for (let step = 0; step < 30; step += 1) {
    await page6x.waitForTimeout(1200)
    const g = await page6x.evaluate(() => window.__sb.getGovernor())
    if (g.rung === 640) break
    if (g.evalCount >= 1 && g.lastMedianMs <= 26 && g.samples >= 10) break
  }
  await page6x.evaluate(() => window.__sb.resetPerf())
  await page6x.waitForTimeout(3000)
  const log6x = await page6x.evaluate(() => window.__sb.getPerf())
  const gov6x = await page6x.evaluate(() => window.__sb.getGovernor())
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
    governor: gov6x,
    frames: dts6x.length,
    drawMedianMs: Number(percentile(draws6x, 50).toFixed(2)),
    frameMedianMs: Number(percentile(dts6x, 50).toFixed(2)),
    frameP95Ms: Number(percentile(dts6x, 95).toFixed(2)),
    fpsApprox: Number((1000 / Math.max(1, percentile(dts6x, 50))).toFixed(1)),
  }
  await ctx6x.close()
  await ctx1080.close()

  // 4. Tablet landscape 1180x820 (check zero vertical scroll in A & B with 8 singers!)
  {
    const c = await browser.newContext({
      viewport: { width: 1180, height: 820 },
      deviceScaleFactor: 1,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`1180x820: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(2100)
    await p.evaluate(() => window.__sb.jumpTo(2.0))
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    report.tablet1180 = await p.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      overflowY: document.documentElement.scrollHeight - window.innerHeight,
    }))
    report.tablet1180.stripOverlap = await checkStripOverlap(p)
    await p.screenshot({ path: join(SHOTS, `${key}-tablet-1180x820.png`) })
    await c.close()
  }

  // 5. Phone 390x844 (check max 2 lines on names, >= 15px on 2nd/3rd subline, zero strip overlap)
  {
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`390x844: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(2100)
    await p.evaluate(() => window.__sb.jumpTo(2.0))
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    report.phone390 = await p.evaluate(() => {
      const nameLines = [...document.querySelectorAll('.singer-name')].map(
        (el) => {
          const cs = getComputedStyle(el)
          const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.15
          const lines = Math.round(el.getBoundingClientRect().height / lh)
          return { name: el.textContent.trim(), lines }
        },
      )
      const sub23 = [
        ...document.querySelectorAll(
          '.pod-slot:not(.is-first) .pod-meta, .runner-card .runner-meta',
        ),
      ].map((el) => parseFloat(getComputedStyle(el).fontSize))
      return {
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        maxNameLines: Math.max(...nameLines.map((x) => x.lines)),
        worstName: nameLines.sort((a, b) => b.lines - a.lines)[0],
        minSub23Px: Math.min(...sub23),
      }
    })
    report.phone390.stripOverlap = await checkStripOverlap(p)
    await p.screenshot({ path: join(SHOTS, `${key}-phone-390x844.png`) })
    await c.close()
  }

  // 6. prefers-reduced-motion: reduce -> byte-identical still screenshots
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
