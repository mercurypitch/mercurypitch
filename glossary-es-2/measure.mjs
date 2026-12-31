import { existsSync, readdirSync } from 'node:fs'
// measure.mjs: widths of Spanish candidates in each slot's font, in the
// Inter Variable the native app bundles.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
// The font comes from whichever worktree is there: worktrees go when their part is merged.
const FONT = 'apps/mercurypitch/node_modules/@fontsource-variable/inter/files/'
const tree = readdirSync('/home/user/wt').map((name) => `/home/user/wt/${name}/`).find((root) => existsSync(root + FONT))
if (tree === undefined) throw new Error('no worktree has the Inter font')
const require = createRequire(tree)
const { chromium } = require('playwright')
const dir = tree + FONT
const b64 = (f) => readFileSync(dir + f).toString('base64')
const slots = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
await page.setContent(`<style>
@font-face{font-family:'Inter Variable';font-weight:100 900;src:url(data:font/woff2;base64,${b64('inter-latin-wght-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Inter Variable';font-weight:100 900;src:url(data:font/woff2;base64,${b64('inter-latin-ext-wght-normal.woff2')}) format('woff2');unicode-range:U+0100-02BA,U+2C60-2C7F}
</style><body style="font-family:'Inter Variable'">x`)
await page.evaluate(() => document.fonts.ready)
const rows = await page.evaluate(async (slots) => {
  for (const s of slots) await document.fonts.load(`${s.font} 'Inter Variable'`, 'áéñ…čćđšžČĆĐŠŽ')
  const probe = document.createElement('span')
  probe.style.cssText = 'position:absolute;white-space:pre'
  document.body.appendChild(probe)
  const out = []
  for (const s of slots) {
    probe.style.font = `${s.font} 'Inter Variable'`
    probe.style.letterSpacing = s.spacing ?? 'normal'
    probe.style.textTransform = s.caps ? 'uppercase' : 'none'
    for (const t of s.texts) {
      probe.textContent = t
      const w = +probe.getBoundingClientRect().width.toFixed(1)
      out.push({ slot: s.slot, font: s.font, room: s.room, text: t, chars: [...t].length, w })
    }
  }
  return out
}, slots)
let last = ''
for (const r of rows) {
  if (r.slot !== last) { console.log(`\n## ${r.slot}  (${r.font}, ${r.room} px)`); last = r.slot }
  console.log(`${r.w <= r.room ? 'fits' : 'OVER'} ${String(r.w).padStart(6)}  ${String(r.chars).padStart(3)}  ${r.text}`)
}
await browser.close()
