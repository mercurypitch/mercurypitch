// title.mjs <base> <lang> <width>: the pushed bar's title, its box and its neighbors, in Harmony.
import { dock, phone, tap } from './lang-kit.mjs'
const [base, lang = 'es', width = '390'] = process.argv.slice(2)
const out = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/walk/peek'
const kit = await phone({ base, outDir: out, lang, width: Number(width), height: 844 })
const { page } = await kit.open({ storage: { 'mp:native-onboarding': 'done', mp_harmony_demo_seen: 'true' } })
await dock(page, 1)
await tap(page, 'sing-exercise-browse')
await page.waitForTimeout(1200)
await page.locator('[data-testid="sing-exercise-card"][data-exercise="harmony-lake"]').click({ force: true })
await page.waitForTimeout(3500)
const box = await page.evaluate(() => {
  const t = document.querySelector('.mp-pushed__title'); const r = t.getBoundingClientRect(); const cs = getComputedStyle(t)
  const kids = [...t.parentElement.children].map((e) => { const b = e.getBoundingClientRect(); return `${e.className || e.tagName} ${b.left.toFixed(1)}..${b.right.toFixed(1)}` })
  const pills = [...document.querySelectorAll('.mp-pushed__bar button')].map((e) => { const b = e.getBoundingClientRect(); return `${e.textContent || e.getAttribute('aria-label')} ${b.left.toFixed(1)}..${b.right.toFixed(1)} (${b.width.toFixed(1)})` })
  return { text: t.textContent, client: t.clientWidth, scroll: t.scrollWidth, exact: r.width, overflow: cs.overflow, to: cs.textOverflow, kids, pills }
})
console.log(lang, width, JSON.stringify(box, null, 1))
await page.screenshot({ path: `${out}/title-${lang}-${width}.png`, clip: { x: 0, y: 0, width: Number(width), height: 60 } })
await kit.browser.close()
