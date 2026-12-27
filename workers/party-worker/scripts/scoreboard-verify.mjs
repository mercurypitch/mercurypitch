// Verifies out/scoreboard/b.html in headless Chromium:
//   - Layout diff vs out/scoreboard/b-v3.html (#1..#3, first & last row, scores)
//     at 1920x1080 (8 & 20 singers) and 1180x820 (8 singers), <= 8 px delta
//   - Face-box mean luminance on b.html (near + mid) vs real TV end screen
//   - 60-second simulated sweep (0..60 s every 0.2 s) across 3, 8, 15, 20 singers
//     at 1920x1080, 1180x820 and 390x844:
//       * cross-slot face & soft overlap = 0
//       * same-slot cross-fade old layer < 1/3 and exit <= 0.6 s, 0 blank corners
//       * orb-to-face = 0, text-to-eyes/nose/mouth = 0, phone "79%" overlap = 0
//       * zero duplicates, zero clips, zero stray arcs
//   - Frame times at 1920x1080 (20 singers) at 1x and 6x CPU, decoded < 60 MB
//   - Measured WCAG text contrast >= 4.5:1 at 3, 9, 11.7, 18 s
//   - Zero external requests, zero console/page errors, reduced-motion still
//   - Screenshots: 1920x1080 (3, 8, 20 singers at 3, 9, 11.7, 18 s + last page),
//     1180x820 (8), 390x844 (8 at 3, 9, 11.7, 18 s), plus side-by-side next to
//     b-v3.html and the real TV end screen.
//
// Run:
//   node workers/party-worker/scripts/scoreboard-verify.mjs [out-dir]

import { mkdirSync, readFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const repoDir = join(workerDir, '../..')
const publicDir = join(workerDir, 'public')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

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
    const runners = [...document.querySelectorAll('.runner-card')]
    const rows = [...document.querySelectorAll('.lb-row')]
    const scores = [...document.querySelectorAll('.lb-score')]
    return {
      p1Orb: boxOf(document.querySelector('#champ-orb .orb')),
      p1Plate: boxOf(document.querySelector('.champ-plate')),
      p2Orb: boxOf(runners[0]?.querySelector('.orb')),
      p2Plate: boxOf(runners[0]?.querySelector('.runner-plate')),
      p3Orb: boxOf(runners[1]?.querySelector('.orb')),
      p3Plate: boxOf(runners[1]?.querySelector('.runner-plate')),
      firstRow: boxOf(rows[0]),
      lastRow: boxOf(rows[rows.length - 1]),
      firstScore: boxOf(scores[0]),
      lastScore: boxOf(scores[scores.length - 1]),
    }
  })
}

async function compareLayoutVsV3(browser) {
  const v3Url = pathToFileURL(join(OUT, 'b-v3.html')).href
  const nowUrl = pathToFileURL(join(OUT, 'b.html')).href
  const cases = [
    { name: '1080-n8', w: 1920, h: 1080, n: 8 },
    { name: '1080-n20', w: 1920, h: 1080, n: 20 },
    { name: '1180-n8', w: 1180, h: 820, n: 8 },
  ]
  const results = {}

  for (const tc of cases) {
    const ctx = await browser.newContext({
      viewport: { width: tc.w, height: tc.h },
      deviceScaleFactor: 1,
    })
    const pV3 = await ctx.newPage()
    await pV3.goto(`${v3Url}?n=${tc.n}`)
    await pV3.evaluate(() => document.fonts.ready)
    await pV3.evaluate((cnt) => window.__sb.setCount(cnt), tc.n)
    await pV3.waitForTimeout(400)
    const v3Boxes = await readLayoutBoxes(pV3)
    if (tc.name === '1080-n8') {
      await pV3.evaluate(() => window.__sb.jumpTo(9))
      await pV3.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      await pV3.screenshot({ path: join(SHOTS, 'b-v3-1080-8-t9.png') })
    }

    const pNow = await ctx.newPage()
    await pNow.goto(`${nowUrl}?n=${tc.n}`)
    await pNow.evaluate(() => document.fonts.ready)
    await pNow.evaluate((cnt) => window.__sb.setCount(cnt), tc.n)
    await pNow.waitForTimeout(400)
    const nowBoxes = await readLayoutBoxes(pNow)

    let maxDeltaPx = 0
    let worstKey = null
    const diff = {}
    for (const key of Object.keys(v3Boxes)) {
      const a = v3Boxes[key]
      const b = nowBoxes[key]
      if (!a || !b) continue
      const dx = Math.abs(b.x - a.x)
      const dy = Math.abs(b.y - a.y)
      const dr = Math.abs(b.x + b.w - (a.x + a.w))
      const db = Math.abs(b.y + b.h - (a.y + a.h))
      const d = Math.max(dx, dy, dr, db)
      diff[key] = { v3: a, now: b, maxDeltaPx: d }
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

async function measureMeanLuminanceForBoxes(page, pngBuffer, boxes) {
  const b64 = pngBuffer.toString('base64')
  return page.evaluate(
    async ({ dataUrl, targets }) => {
      const img = new Image()
      img.src = dataUrl
      await img.decode()
      const cv = document.createElement('canvas')
      cv.width = img.width
      cv.height = img.height
      const ctx = cv.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const out = []
      for (const b of targets) {
        const x = Math.max(0, Math.floor(b.left))
        const y = Math.max(0, Math.floor(b.top))
        const w = Math.min(cv.width - x, Math.ceil(b.right - b.left))
        const h = Math.min(cv.height - y, Math.ceil(b.bottom - b.top))
        if (w <= 0 || h <= 0) continue
        const data = ctx.getImageData(x, y, w, h).data
        let sumLum = 0
        let sumMax = 0
        let cnt = 0
        for (let p = 0; p < data.length; p += 4) {
          const r = data[p]
          const g = data[p + 1]
          const bl = data[p + 2]
          sumLum += 0.2126 * r + 0.7152 * g + 0.0722 * bl
          sumMax += Math.max(r, g, bl)
          cnt += 1
        }
        out.push({
          label: b.label,
          tier: b.tier || 'near',
          opacity: b.opacity ?? null,
          meanLum: Number((sumLum / Math.max(1, cnt)).toFixed(1)),
          meanPeakRgb: Number((sumMax / Math.max(1, cnt)).toFixed(1)),
        })
      }
      return out
    },
    { dataUrl: `data:image/png;base64,${b64}`, targets: boxes },
  )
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

async function checkStripOverlap(page) {
  return page.evaluate(() => {
    const strip = document.querySelector('.trial-strip')
    if (!strip) return 0
    const sr = strip.getBoundingClientRect()
    const targets = document.querySelectorAll(
      '.lb-row, .champ-plate, .runner-plate, .trio-card',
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

/** Sweeps 60 simulated seconds (0.0 .. 60.0 s in 0.2 s steps = 301 moments)
 * checking cross-slot zero overlap, same-slot cross-fade (< 1/3 exiting,
 * <= 0.6 s exit, zero blank corners), orb & eyes clearance, phone "79%"
 * clearance, duplicates, clips, arcs, and unique portraits in 20 s. */
async function sweep60Seconds(page) {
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
    const orbRects = [...document.querySelectorAll('.orb')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
    const textRects = [
      ...document.querySelectorAll(
        '.singer-name, .hero-name, .champ-meta, .champ-song, .runner-meta, .lb-sub, .lb-score, .lb-rank, .trio-song, .trio-meta',
      ),
    ]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
    const scoreRects = [...document.querySelectorAll('.lb-score')]
      .map((el) => ({
        text: (el.textContent || '').trim(),
        rect: el.getBoundingClientRect(),
      }))
      .filter((x) => x.rect.width > 0 && x.rect.height > 0)
    const arcBlockers = [
      ...orbRects,
      ...[
        ...document.querySelectorAll(
          '.lb-row, .trio-card, .sb-head, .trial-strip',
        ),
      ]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0),
    ]

    let worstCrossFaceOverlapPx2 = 0
    let worstCrossSoftOverlapRatio = 0
    let worstSameSlotOldRatio = 0
    let worstOrbFaceOverlapPx2 = 0
    let worstTextEyesOverlapPx2 = 0
    let phoneScoreOverlapPx2 = 0
    let maxDupes = 0
    let maxClipped = 0
    let maxArcIssues = 0
    let blankCornerMoments = 0
    let minVisibleSlots = 99
    let maxVisibleSlots = 0
    let peakNearObserved = 0
    let peakGlowObserved = 0
    const seenIn20s = new Set()

    for (let step = 0; step <= 600; step += 1) {
      const t = step * 0.1
      window.__sb.evalAt(t)
      const ps = window.__sb.getPortraits()

      const slotMaxOp = {}
      const bySlot = {}
      const names = new Set()
      let dupes = 0

      for (let i = 0; i < ps.length; i += 1) {
        const a = ps[i]
        slotMaxOp[a.slotIdx] = Math.max(slotMaxOp[a.slotIdx] || 0, a.opacity)
        if (!bySlot[a.slotIdx]) bySlot[a.slotIdx] = []
        bySlot[a.slotIdx].push(a)
        if (a.tier === 'near')
          peakNearObserved = Math.max(peakNearObserved, a.opacity)
        peakGlowObserved = Math.max(peakGlowObserved, a.glowOpacity)
        if (t <= 20 && a.opacity >= 0.35 && a.face) seenIn20s.add(a.face)

        if (a.opacity > 0.05 && a.face) {
          if (names.has(a.face)) dupes += 1
          names.add(a.face)
        }

        if (a.opacity > 0.12) {
          if (
            a.faceBox.left < 0 ||
            a.faceBox.right > a.vw ||
            a.faceBox.top < 0 ||
            a.faceBox.bottom > a.vh
          ) {
            maxClipped += 1
          }
          for (const ob of orbRects) {
            worstOrbFaceOverlapPx2 = Math.max(
              worstOrbFaceOverlapPx2,
              area(a.faceBox, ob),
            )
          }
          for (const tb of textRects) {
            worstTextEyesOverlapPx2 = Math.max(
              worstTextEyesOverlapPx2,
              area(a.eyesBox, tb),
            )
          }
          if (a.vw <= 640) {
            for (const sr of scoreRects) {
              phoneScoreOverlapPx2 = Math.max(
                phoneScoreOverlapPx2,
                area(a.imgBox, sr.rect),
              )
            }
          }
          if (a.hasArc && a.arcBox) {
            if (
              a.arcBox.left < 0 ||
              a.arcBox.right > a.vw ||
              a.arcBox.top < 0 ||
              a.arcBox.bottom > a.vh
            ) {
              maxArcIssues += 1
            }
            for (const ab of arcBlockers) {
              if (area(a.arcBox, ab) > 0) maxArcIssues += 1
            }
          }
        }

        for (let j = i + 1; j < ps.length; j += 1) {
          const b = ps[j]
          if (a.slotIdx === b.slotIdx) continue
          if (a.opacity <= 0.05 || b.opacity <= 0.05) continue
          worstCrossFaceOverlapPx2 = Math.max(
            worstCrossFaceOverlapPx2,
            area(a.faceBox, b.faceBox),
          )
          const softArea = area(a.softBox, b.softBox)
          if (softArea > 0) {
            const ratio =
              softArea / Math.min(rectArea(a.softBox), rectArea(b.softBox))
            worstCrossSoftOverlapRatio = Math.max(
              worstCrossSoftOverlapRatio,
              ratio,
            )
          }
        }
      }

      // Check same-slot cross-fade old layer ratio (< 1/3) & blank corners
      let visSlots = 0
      for (let si = 0; si < slotDefs.length; si += 1) {
        const mx = slotMaxOp[si] || 0
        if (mx > 0.08) visSlots += 1
        else blankCornerMoments += 1
        const arr = bySlot[si]
        if (arr && arr.length === 2) {
          const older = arr[0].age > arr[1].age ? arr[0] : arr[1]
          worstSameSlotOldRatio = Math.max(
            worstSameSlotOldRatio,
            older.opacity / Math.max(0.01, older.hold),
          )
        }
      }
      minVisibleSlots = Math.min(minVisibleSlots, visSlots)
      maxVisibleSlots = Math.max(maxVisibleSlots, visSlots)
      maxDupes = Math.max(maxDupes, dupes)
    }

    return {
      slots: slotDefs.length,
      behindListSlots: slotDefs.filter((s) => s.behindList).length,
      heightsPx: slotDefs.map((s) => s.h),
      minVisibleSlots,
      maxVisibleSlots,
      blankCornerMoments,
      uniqueIn20s: seenIn20s.size,
      peakNearObserved: Number(peakNearObserved.toFixed(2)),
      peakGlowObserved: Number(peakGlowObserved.toFixed(2)),
      worstCrossFaceOverlapPx2: Math.round(worstCrossFaceOverlapPx2),
      worstCrossSoftOverlapRatio: Number(worstCrossSoftOverlapRatio.toFixed(4)),
      worstSameSlotOldRatio: Number(worstSameSlotOldRatio.toFixed(3)),
      worstOrbFaceOverlapPx2: Math.round(worstOrbFaceOverlapPx2),
      worstTextEyesOverlapPx2: Math.round(worstTextEyesOverlapPx2),
      phoneScoreOverlapPx2: Math.round(phoneScoreOverlapPx2),
      dupes: maxDupes,
      clipped: maxClipped,
      arcIssues: maxArcIssues,
    }
  })
}

async function captureComparisonsAndBrightness(browser) {
  const realBundle = (
    await esbuild.build({
      absWorkingDir: workerDir,
      stdin: {
        contents: `
          import { createScoreOrb } from './client/score-orb'
          import { createScoreSky } from './client/score-sky'
          window.__REAL = { createScoreOrb, createScoreSky }
        `,
        resolveDir: workerDir,
        loader: 'ts',
      },
      bundle: true,
      minify: true,
      format: 'iife',
      target: ['chrome68'],
      write: false,
    })
  ).outputFiles[0].text

  const realHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="/party/brand.css" />
  <link rel="stylesheet" href="/party/tv.css" />
  <style>
    body { margin: 0; overflow: hidden; }
    #score { display: flex !important; flex-direction: column; align-items: center; justify-content: center; height: 100%; }
  </style>
</head>
<body class="screen-score">
  <div id="sky" class="sky"></div>
  <div id="app">
    <div class="body"><div class="columns"><main class="stage"><div class="scene">
      <section id="score" class="intro score">
        <div id="score-orb" class="score-orb"></div>
        <div id="score-singer" class="intro-singer" style="color:#ff9ad5">Marta</div>
        <div id="score-title" class="intro-title">Lanterns on the Quay</div>
        <div id="score-fans" class="score-fans">24 cheers from Tomáš, Nora, Luka and 4 more</div>
      </section>
    </div></main></div></div>
  </div>
  <script>${realBundle}</script>
  <script>
    (function () {
      var orbHost = document.getElementById('score-orb');
      var orb = window.__REAL.createScoreOrb(orbHost);
      orb.show('real-1', 94);
      var pts = [];
      for (var i = 0; i < 180; i += 1) {
        if (i % 38 >= 33) continue;
        var at = (i + 0.5) / 180;
        var midi = 62 + Math.round(Math.sin(i * 0.14) * 5 + Math.cos(i * 0.05) * 3);
        pts.push([at, midi, i % 14 === 0 ? 0 : 1]);
      }
      var sky = window.__REAL.createScoreSky(document.getElementById('sky'));
      sky.play('real-1', {
        scene: 'score',
        orb: orbHost.firstElementChild,
        score: 94,
        print: { points: pts, faces: ['adele', 'freddie', 'aretha-franklin', 'whitney-houston'] },
        quiet: [
          document.getElementById('score-singer'),
          document.getElementById('score-title'),
          document.getElementById('score-fans')
        ]
      });
    })();
  </script>
</body>
</html>`

  const MIME = {
    '.css': 'text/css; charset=utf-8',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
  }

  const server = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0]
    if (clean === '/real.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      res.end(realHtml)
      return
    }
    try {
      const full = join(publicDir, clean)
      const data = readFileSync(full)
      res.writeHead(200, {
        'content-type': MIME[extname(full)] || 'application/octet-stream',
      })
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end('not found')
    }
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const port = server.address().port
  let endScreenFaceBrightness = []
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    })
    const p = await ctx.newPage()
    await p.goto(`http://127.0.0.1:${port}/real.html`)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(3700)
    const realShotPath = join(SHOTS, 'real-endscreen-1080.png')
    const realBuf = await p.screenshot({ path: realShotPath })

    const realFaceBoxes = await p.evaluate(() => {
      const imgs = [...document.querySelectorAll('img.sky-face')]
      return imgs
        .map((im) => {
          const r = im.getBoundingClientRect()
          const op = parseFloat(getComputedStyle(im).opacity || '0')
          if (r.width <= 0 || op < 0.15) return null
          return {
            label: (im.src.split('/').pop() || 'face').replace('.webp', ''),
            tier: 'end-screen',
            opacity: Number(op.toFixed(2)),
            left: r.left + 0.2 * r.width,
            right: r.right - 0.2 * r.width,
            top: r.top + 0.22 * r.height,
            bottom: r.top + 0.7 * r.height,
          }
        })
        .filter(Boolean)
    })
    endScreenFaceBrightness = await measureMeanLuminanceForBoxes(
      p,
      realBuf,
      realFaceBoxes,
    )

    // Side-by-side 1: real TV end screen vs b.html (8 singers, t=9s)
    const leftEndB64 = readFileSync(realShotPath).toString('base64')
    const rightNowB64 = readFileSync(join(SHOTS, 'b-1080-8-t9.png')).toString(
      'base64',
    )
    const v3B64 = readFileSync(join(SHOTS, 'b-v3-1080-8-t9.png')).toString(
      'base64',
    )

    const cmpPage = await ctx.newPage()
    await cmpPage.setViewportSize({ width: 1920, height: 590 })
    await cmpPage.setContent(`<!doctype html><html><body style="margin:0;background:#080312;color:#f4ecff;font-family:sans-serif;display:flex;padding:12px;box-sizing:border-box;">
      <div style="width:50%;padding-right:6px;text-align:center;">
        <div style="font-size:18px;font-weight:700;margin-bottom:8px;">Real TV End Screen (score-sky + sky-faces)</div>
        <img src="data:image/png;base64,${leftEndB64}" style="width:100%;display:block;border:1px solid rgba(255,255,255,0.16);" />
      </div>
      <div style="width:50%;padding-left:6px;text-align:center;">
        <div style="font-size:18px;font-weight:700;margin-bottom:8px;">Scoreboard B (b-v3 layout + bright portraits, 8 singers, t=9s)</div>
        <img src="data:image/png;base64,${rightNowB64}" style="width:100%;display:block;border:1px solid rgba(255,255,255,0.16);" />
      </div>
    </body></html>`)
    await cmpPage.waitForTimeout(200)
    await cmpPage.screenshot({ path: join(SHOTS, 'compare-endscreen.png') })

    // Side-by-side 2: b-v3.html vs new b.html (8 singers, t=9s)
    await cmpPage.setContent(`<!doctype html><html><body style="margin:0;background:#080312;color:#f4ecff;font-family:sans-serif;display:flex;padding:12px;box-sizing:border-box;">
      <div style="width:50%;padding-right:6px;text-align:center;">
        <div style="font-size:18px;font-weight:700;margin-bottom:8px;">b-v3.html (Reference layout)</div>
        <img src="data:image/png;base64,${v3B64}" style="width:100%;display:block;border:1px solid rgba(255,255,255,0.16);" />
      </div>
      <div style="width:50%;padding-left:6px;text-align:center;">
        <div style="font-size:18px;font-weight:700;margin-bottom:8px;">New b.html (Restored layout + portraits, 8 singers, t=9s)</div>
        <img src="data:image/png;base64,${rightNowB64}" style="width:100%;display:block;border:1px solid rgba(255,255,255,0.16);" />
      </div>
    </body></html>`)
    await cmpPage.waitForTimeout(200)
    await cmpPage.screenshot({ path: join(SHOTS, 'compare-v3.png') })
    await ctx.close()
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
  return endScreenFaceBrightness
}

async function auditB(browser) {
  const filePath = join(OUT, 'b.html')
  const fileUrl = pathToFileURL(filePath).href
  const report = {
    externalRequests: [],
    errors: [],
    layoutVsV3: null,
    faceBrightness: { endScreen: [], bNear: [], bMid: [] },
    memory20: null,
    ownOnlyCheck: {},
    portraitNamesHidden: true,
    normal1x: null,
    throttled6x: null,
    sweep1080: {},
    sweep1180: {},
    sweep390: {},
    minName1080: {},
    minText1080: {},
    fit1080: {},
    contrast8: null,
    contrast20: null,
    tablet1180: null,
    phone390: null,
    reducedMotionStill: false,
    reducedMotionVisiblePortraits: 0,
  }

  // 0. Exact layout comparison against b-v3.html
  report.layoutVsV3 = await compareLayoutVsV3(browser)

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

  // 1. Performance at 1920x1080 with 20 singers on normal (1x) CPU
  await page.goto(`${fileUrl}?n=20`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(2200)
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

  report.portraitNamesHidden = await page.evaluate(() => {
    const body = document.body.innerText.toLowerCase()
    const legends = [
      'adele',
      'freddie',
      'whitney',
      'aretha',
      'bowie',
      'winehouse',
      'ariana',
      'elvis',
      'sinatra',
      'michael jackson',
      'johnny cash',
      'bruce dickinson',
      'dolly parton',
    ]
    return legends.every((name) => !body.includes(name))
  })

  // 2. 60s sweeps on 1920x1080 for 3, 8, 15, 20 + shots at 3, 9, 11.7, 18 s
  const OWN_ONLY = ['bruce-dickinson', 'johnny-cash', 'michael-jackson']
  const SHOT_TIMES = [3, 9, 11.7, 18]
  for (const n of [3, 8, 15, 20]) {
    await page.evaluate((cnt) => window.__sb.setCount(cnt), n)
    await page.waitForTimeout(1800)

    const roster = await page.evaluate(() => window.__sb.getRoster())
    report.ownOnlyCheck[n] = {
      poolSize: roster.length,
      ownOnlyViolations: roster.filter(
        (r) => OWN_ONLY.includes(r.face) && !r.isOwn,
      ).length,
    }

    report.sweep1080[n] = await sweep60Seconds(page)

    if (n !== 15) {
      const metrics = await page.evaluate(() => {
        const names = [
          ...document.querySelectorAll('.singer-name, .hero-name'),
        ].map((el) => parseFloat(getComputedStyle(el).fontSize))
        const allTextEls = [
          ...document.querySelectorAll(
            '.singer-name, .hero-name, .champ-meta, .champ-song, .runner-meta, .lb-sub, .lb-score, .lb-rank, .trio-song, .trio-meta, .sb-brand span, .sb-totals, .corner-btn',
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
          songTitlesShown: document.querySelectorAll('.lb-sub').length
            ? [...document.querySelectorAll('.lb-sub')].every((el) =>
                (el.textContent || '').includes('·'),
              )
            : true,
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

      for (const t of SHOT_TIMES) {
        await page.evaluate((sec) => window.__sb.jumpTo(sec), t)
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => r())),
        )
        const tag = String(t).replace('.', '_')
        const shotBuf = await page.screenshot({
          path: join(SHOTS, `b-1080-${n}-t${tag}.png`),
        })
        if (n === 8 && t === 9) {
          // Measure face-box brightness on b.html at t=9s (clean settled hold + fresh flash)
          const pBoxes = await page.evaluate(() =>
            window.__sb
              .getPortraits()
              .filter((p) => p.opacity >= 0.4)
              .map((p) => ({
                label: `${p.id}:${p.face}`,
                tier: p.tier,
                opacity: p.opacity,
                left: p.faceBox.left,
                right: p.faceBox.right,
                top: p.faceBox.top,
                bottom: p.faceBox.bottom,
              })),
          )
          const lumRows = await measureMeanLuminanceForBoxes(
            page,
            shotBuf,
            pBoxes,
          )
          report.faceBrightness.bNear = lumRows.filter((r) => r.tier === 'near')
          report.faceBrightness.bMid = lumRows.filter((r) => r.tier === 'mid')
        }
      }
      if (n === 8) {
        report.contrast8 = await measureContrast(page, SHOT_TIMES)
      }
      if (n === 20) {
        report.contrast20 = await measureContrast(page, SHOT_TIMES)
        const lastP = (await page.evaluate(() => window.__sb.pageCount())) - 1
        await page.evaluate((p) => window.__sb.setPage(p), lastP)
        await page.waitForTimeout(200)
        await page.evaluate(() => window.__sb.jumpTo(9))
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => r())),
        )
        await page.screenshot({ path: join(SHOTS, 'b-1080-20-last.png') })
        await page.evaluate(() => window.__sb.setPage(0))
      }
    }
  }

  // 3. 6x CPU throttling at 1920x1080 with 20 singers
  const ctx6x = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const page6x = await ctx6x.newPage()
  const cdp = await ctx6x.newCDPSession(page6x)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  await page6x.goto(`${fileUrl}?n=20`)
  await page6x.evaluate(() => document.fonts.ready)
  await page6x.waitForTimeout(2600)
  await page6x.evaluate(() => window.__sb.resetPerf())
  await page6x.waitForTimeout(3000)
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

  // 4. Tablet landscape 1180x820
  {
    const c = await browser.newContext({
      viewport: { width: 1180, height: 820 },
      deviceScaleFactor: 1,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`1180x820: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    for (const n of [3, 8, 15, 20]) {
      await p.evaluate((cnt) => window.__sb.setCount(cnt), n)
      await p.waitForTimeout(600)
      report.sweep1180[n] = await sweep60Seconds(p)
    }
    await p.evaluate(() => window.__sb.setCount(8))
    await p.waitForTimeout(1800)
    await p.evaluate(() => window.__sb.jumpTo(9))
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
    report.tablet1180 = await p.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      overflowY: document.documentElement.scrollHeight - window.innerHeight,
    }))
    report.tablet1180.stripOverlap = await checkStripOverlap(p)
    await p.screenshot({ path: join(SHOTS, 'b-tablet-1180x820.png') })
    await c.close()
  }

  // 5. Phone 390x844
  {
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    })
    const p = await c.newPage()
    p.on('pageerror', (err) => report.errors.push(`390x844: ${err.message}`))
    await p.goto(`${fileUrl}?n=8`)
    await p.evaluate(() => document.fonts.ready)
    for (const n of [3, 8, 15, 20]) {
      await p.evaluate((cnt) => window.__sb.setCount(cnt), n)
      await p.waitForTimeout(600)
      report.sweep390[n] = await sweep60Seconds(p)
    }
    await p.evaluate(() => window.__sb.setCount(8))
    await p.waitForTimeout(1800)
    for (const t of [3, 9, 11.7, 18]) {
      await p.evaluate((sec) => window.__sb.jumpTo(sec), t)
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r())),
      )
      const tag = String(t).replace('.', '_')
      await p.screenshot({ path: join(SHOTS, `b-phone-390x844-t${tag}.png`) })
    }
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
        ...document.querySelectorAll('.runner-card .runner-meta'),
      ].map((el) => parseFloat(getComputedStyle(el).fontSize))
      const rows = [...document.querySelectorAll('.lb-row')]
      const lastBottom =
        rows.length > 0
          ? Math.round(rows[rows.length - 1].getBoundingClientRect().bottom)
          : 0
      const stripRect = document
        .querySelector('.trial-strip')
        .getBoundingClientRect()
      return {
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        overflowY: document.documentElement.scrollHeight - window.innerHeight,
        lastRowBottomPx: lastBottom,
        stripBottomPx: Math.round(stripRect.bottom),
        maxNameLines: Math.max(...nameLines.map((x) => x.lines)),
        minSub23Px: Math.min(...sub23),
      }
    })
    report.phone390.stripOverlap = await checkStripOverlap(p)
    await c.close()
  }

  // 6. prefers-reduced-motion: reduce
  const ctxRed = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  const pRed = await ctxRed.newPage()
  await pRed.goto(`${fileUrl}?n=8`)
  await pRed.evaluate(() => document.fonts.ready)
  await pRed.waitForTimeout(700)
  report.reducedMotionVisiblePortraits = await pRed.evaluate(
    () => window.__sb.getPortraits().filter((p) => p.opacity > 0.1).length,
  )
  const buf1 = await pRed.screenshot({ type: 'png' })
  await pRed.waitForTimeout(1800)
  const buf2 = await pRed.screenshot({ type: 'png' })
  report.reducedMotionStill = Buffer.compare(buf1, buf2) === 0
  await ctxRed.close()

  // 7. Side-by-side comparisons & real end screen brightness
  report.faceBrightness.endScreen =
    await captureComparisonsAndBrightness(browser)

  return report
}

const browser = await launchBrowser()
try {
  const bReport = await auditB(browser)
  console.log(JSON.stringify(bReport, null, 2))
} finally {
  await browser.close()
}
