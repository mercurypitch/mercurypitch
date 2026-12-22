// tip-rounding.mjs <base> <worktree>: which demo tooltips lose a line to rounding.
// Every demo message is set in the tooltip's own style and font, at the width offsetWidth
// gives (rounded) and at the width rounded up, and the two heights are compared.
import { createRequire } from 'node:module'
import { readdirSync, readFileSync, statSync } from 'node:fs'
const [base, tree] = process.argv.slice(2)
const req = createRequire(`${tree}/`)
const { chromium } = req('playwright')
const ts = req('typescript')
const files = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? files(p) : [p] })
const texts = {}
for (const file of files(`${tree}/src/features`).filter((f) => /demo-cues\.messages(\.es)?\.ts$/.test(f))) {
  const lang = file.endsWith('.es.ts') ? 'es' : 'en', room = file.match(/features\/([^/]+)\//)[1]
  const js = ts.transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { target: 'esnext', module: 'esnext', removeComments: true } }).outputText
    .replace(/^import .*?;$/gmsu, '').replace(/export const (\w+) = /gu, 'globalThis.OUT = ').replace(/export \{[^}]*\};?/gu, '')
  const select = (cases) => cases, plural = (cases) => cases
  const registerCatalog = (_id, x) => x, defineCopy = (_id, x) => x
  new Function('registerCatalog', 'defineCopy', 'select', 'plural', js)(registerCatalog, defineCopy, select, plural)
  const flat = (key, v) => typeof v === 'string' ? [[key, v]] : Object.entries(v).flatMap(([k, x]) => flat(`${key}.${k}`, x))
  for (const [key, text] of Object.entries(globalThis.OUT).flatMap(([k, v]) => flat(k, v)))
    for (const note of text.includes('{') ? ['C4', 'A3', 'F#4', 'G#3'] : [''])
      (texts[lang] ??= []).push({ room, key: note ? `${key} (${note})` : key, text: text.replace(/\{[a-z]+\}/giu, note) })
}
const browser = await chromium.launch({ args: ['--no-sandbox'] })
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage()
await page.goto(base); await page.waitForTimeout(3000)
for (const lang of ['en', 'es']) for (const [name, font, pad] of [['14 px (over 380)', 14, '9px 12px'], ['13 px (to 380)', 13, '8px 10px']]) {
  const lost = await page.evaluate(async ({ list, font, pad }) => {
    await document.fonts.load(`600 ${font}px Inter`); await document.fonts.ready
    const box = document.createElement('div'); document.body.append(box)
    const out = []
    for (const t of list) {
      box.textContent = t.text
      box.style.cssText = `position:absolute;top:0;left:0;box-sizing:border-box;padding:${pad};border:1px solid;font:600 ${font}px/1.35 var(--font-body, sans-serif);text-wrap:balance;width:max-content;max-width:240px`
      const exact = box.getBoundingClientRect().width, rounded = box.offsetWidth
      const at = (w) => { box.style.maxWidth = 'none'; box.style.width = `${w}px`; return box.getBoundingClientRect().height }
      const before = at(rounded), after = at(Math.min(240, Math.ceil(exact)))
      if (before > after + 2) out.push(`${t.room} ${t.key}: ${exact.toFixed(2)} px, given ${rounded}: "${t.text}"`)
    }
    const used = getComputedStyle(box).fontFamily
    box.remove(); return { out, used, n: list.length }
  }, { list: texts[lang], font, pad })
  console.log(`${lang}, ${name}: ${lost.out.length} of ${lost.n} (${lost.used})`); for (const l of lost.out) console.log('  ', l)
}
await browser.close()
