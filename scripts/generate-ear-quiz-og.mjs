// Generate the Ear Quiz social-share card (public/ear-quiz-og.png).
//
// 1200x630, in the quiz's own dress (src/features/ear-quiz/ear-quiz.module.css):
// its dark stage, the question it asks, Merc listening, and what each of the
// three rounds asks, as the first screen lists them. No readings: every link a
// friend sends shows this one picture, and a number on it would be taken for
// the friend's own.
//
// Self-contained: Merc and both faces are inlined from this checkout, so the
// render asks the network for nothing.
//
//   node scripts/generate-ear-quiz-og.mjs           # -> public/ear-quiz-og.png
//   OUT=/tmp/preview.png node scripts/generate-ear-quiz-og.mjs
//   pnpm run og:versions                            # after every new picture

import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = process.env.OUT || resolve(REPO, 'public/ear-quiz-og.png')
const W = 1200
const H = 630

const inlined = (path, type) =>
  `data:${type};base64,${readFileSync(resolve(REPO, path)).toString('base64')}`
const face = (family, file) =>
  `@font-face { font-family: '${family}'; font-weight: 100 900; src: url("${inlined(
    `node_modules/@fontsource-variable/${file}`,
    'font/woff2',
  )}") format('woff2'); }`
const merc = inlined('public/onboarding/coach/merc-listen.webp', 'image/webp')
const mark = readFileSync(resolve(REPO, 'public/brand-mark.svg'), 'utf8')

/** The three rounds: what each is and asks, its color, and its icon from
 *  src/features/ear-quiz/icons.tsx. */
const ROUNDS = [
  {
    name: 'Two tones',
    asks: 'Which is higher?',
    color: '#9a87f0',
    icon: '<path d="M3.5 14.5h7M13.5 9.5h7" />',
  },
  {
    name: 'Six clicks',
    asks: 'Which is off the beat?',
    color: '#7fdcf5',
    icon: '<path d="M2.6 7v10M6.4 7v10M10.2 7v10M15.4 7v10M17.8 7v10M21.6 7v10" />',
  },
  {
    name: 'A tune, twice',
    asks: 'Which note moved?',
    color: '#6f9bff',
    icon: [
      [4.6, 15.6],
      [10, 11.4],
      [15, 6.4],
      [19.6, 13.6],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" />`)
      .join(''),
  },
]

const round = ({ name, asks, color, icon }) => `<li style="--color: ${color}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>
    <span>${name}</span>
    <b>${asks}</b>
  </li>`

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  ${face('Outfit', 'outfit/files/outfit-latin-wght-normal.woff2')}
  ${face('Inter', 'inter/files/inter-latin-wght-normal.woff2')}
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    position: relative; width: ${W}px; height: ${H}px; overflow: hidden;
    color: #f4f1ff; font-family: Inter;
    background:
      radial-gradient(520px 420px at 200px 540px, rgb(124 77 255 / 42%), transparent 70%),
      radial-gradient(760px 520px at 900px 250px, rgb(93 140 255 / 20%), transparent 70%),
      linear-gradient(180deg, #050816 0%, #0a1030 52%, #05081a 100%);
  }
  .brand { position: absolute; left: 72px; top: 54px; display: flex; align-items: center; gap: 14px; font: 600 30px Outfit; }
  .brand svg { width: 42px; height: 42px; }
  h1 { position: absolute; left: 69px; top: 142px; font: 600 86px/1.02 Outfit; letter-spacing: -0.028em; }
  .lede { position: absolute; left: 72px; top: 344px; font: 500 30px/1.35 Inter; color: #b6bdd1; }
  .merc { position: absolute; left: 60px; bottom: 14px; width: 214px; height: 214px; }
  ol { position: absolute; left: 640px; top: 118px; display: grid; gap: 38px; list-style: none; }
  li { display: grid; grid-template-columns: 112px auto; align-items: center; column-gap: 26px; }
  li svg { grid-row: span 2; width: 112px; height: 112px; padding: 15px; border-radius: 30px; background: color-mix(in srgb, var(--color) 20%, transparent); color: var(--color); }
  li span { align-self: end; font: 500 28px/1.3 Inter; color: #b6bdd1; }
  li b { align-self: start; font: 600 38px/1.2 Outfit; white-space: nowrap; }
</style>
</head>
<body>
  <div class="brand">${mark}<span>MercuryPitch Ear Quiz</span></div>
  <h1>How sharp<br />is your ear?</h1>
  <p class="lede">Three rounds, about 3 minutes</p>
  <img class="merc" src="${merc}" alt="" />
  <ol>${ROUNDS.map(round).join('')}</ol>
</body>
</html>`

const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
  })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: OUT, type: 'png' })
  console.log(`wrote ${OUT}`)
} finally {
  await browser.close()
}
