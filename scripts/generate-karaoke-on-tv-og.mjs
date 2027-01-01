// Generate the social-share card of /karaoke-on-tv
// (public/karaoke-on-tv-og.png).
//
// 1200x630, in the page's own look: the headline, the address, and the party
// as the page's pictures show it. Run it after page-films.mjs has taken new
// ones (workers/party-worker/scripts).
//
//   node scripts/generate-karaoke-on-tv-og.mjs
//   pnpm run og:versions         # then put the new stamp into the page's head

import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = process.env.OUT || resolve(REPO, 'public/karaoke-on-tv-og.png')
const W = 1200
const H = 630

const inlined = (path, type) =>
  `data:${type};base64,${readFileSync(resolve(REPO, path)).toString('base64')}`
const face = (family, file) =>
  `@font-face { font-family: '${family}'; font-weight: 100 900; src: url("${inlined(
    `node_modules/@fontsource-variable/${file}`,
    'font/woff2',
  )}") format('woff2'); }`
const picture = (name) =>
  inlined(`src/assets/karaoke-on-tv/${name}.webp`, 'image/webp')
const mark = readFileSync(resolve(REPO, 'public/brand-mark.svg'), 'utf8')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  ${face('Outfit', 'outfit/files/outfit-latin-wght-normal.woff2')}
  * { margin: 0; box-sizing: border-box; }
  body {
    position: relative; width: ${W}px; height: ${H}px; overflow: hidden;
    color: #f4f7fb; font-family: Outfit;
    background: radial-gradient(1000px 620px at 860px 330px, #221c44, transparent 72%), #0a0c10;
  }
  .brand { position: absolute; left: 60px; top: 48px; display: flex; align-items: center; gap: 13px; font-weight: 600; font-size: 28px; letter-spacing: -0.03em; }
  .brand svg { width: 40px; height: 40px; }
  h1 { position: absolute; left: 58px; top: 142px; font-weight: 600; font-size: 72px; line-height: 1.04; letter-spacing: -0.028em; }
  .address { position: absolute; left: 60px; top: 484px; color: #ffc24d; font-weight: 600; font-size: 46px; letter-spacing: -0.02em; }
  .tv, .phone { position: absolute; padding: 8px; background: #05060a; }
  .tv { left: 560px; top: 104px; width: 800px; border-radius: 16px; box-shadow: 0 0 0 1px rgb(255 255 255 / 18%), 0 0 130px 20px rgb(120 84 255 / 28%); }
  .phone { left: 968px; top: 262px; width: 196px; border-radius: 32px; box-shadow: 0 0 0 1px rgb(255 255 255 / 30%), 0 30px 60px #000; }
  img { display: block; width: 100%; border-radius: 9px; }
  .phone img { border-radius: 25px; }
</style>
</head>
<body>
  <div class="tv"><img src="${picture('party')}" alt="" /></div>
  <div class="phone"><img src="${picture('phone-singing')}" alt="" /></div>
  <div class="brand">${mark}<span>MercuryPitch</span></div>
  <h1>Sing karaoke<br />with your<br />phone mic,<br />on TV</h1>
  <p class="address">mercurypitch.com/tv</p>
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
