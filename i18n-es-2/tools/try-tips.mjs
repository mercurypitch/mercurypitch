// try-tips.mjs <base> <outDir> <width> <room> <old words> <new words>...: one demo tooltip with
// each wording, in Spanish, in the served build with its widths rounded up. Prints where each stood.
import { byId, dock, phone, tap } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const args = process.argv.slice(2)
// --id <test id>: another text than the tooltip, matched by its words.
const at1 = args.indexOf('--id'), other = at1 < 0 ? null : args.splice(at1, 2)[1]
const [base, outDir, width, room, old, ...tries] = args
const ROOMS = { 'long-note': ['long-note-lantern', 'long-note'], echo: ['echo-stars', 'echo'], lip: ['lip-roll-bay', 'lip'], ng: ['ng-slides-bridge', 'ng'], 'home-note': ['home-note-lighthouse', 'home-note'], leap: ['leap-cliffs', 'leap'], harmony: ['harmony-lake', 'harmony'] }
const [id, ids] = ROOMS[room]
const init = () => Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { get() { return Math.ceil(this.getBoundingClientRect().width) } })
await Promise.all([old, ...tries].map(async (words, i) => {
  const kit = await phone({ base, outDir, lang: 'es', width: Number(width), height: Number(width) < 375 ? 568 : 844, swap: { [old]: words }, init })
  const { page } = await kit.open({ storage: { 'mp:native-onboarding': 'done' } })
  await dock(page, 1, 1500); await tap(page, 'sing-exercise-browse'); await page.waitForTimeout(1000)
  await page.locator(`[data-testid="sing-exercise-card"][data-exercise="${id}"]`).click({ force: true })
  const read = () => page.evaluate(({ ids, words, other }) => {
    if (other) {
      const el = document.querySelector(`[data-testid="${other}"]`)
      if (!el || el.textContent.trim() !== words) return null
      const range = document.createRange(); range.selectNodeContents(el)
      const r = el.getBoundingClientRect()
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), lines: new Set([...range.getClientRects()].filter((q) => q.width > 6 && q.height > 10).map((q) => Math.round(q.y / 8))).size }
    }
    const tip = document.querySelector(`[data-testid="${ids}-demo-tip"]`)
    if (!tip || tip.textContent !== words || !tip.dataset.side) return null
    const r = tip.getBoundingClientRect(), s = getComputedStyle(tip)
    const frame = parseFloat(s.paddingTop) * 2 + 2
    return { side: tip.dataset.side, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), lines: Math.round((r.height - frame) / parseFloat(s.lineHeight)) }
  }, { ids, words, other })
  let at = null
  for (const until = Date.now() + 60000; !at && Date.now() < until;) { at = await read(); await page.waitForTimeout(120) }
  if (at) { await page.waitForTimeout(300); await page.screenshot({ path: `${outDir}/${room}-${width}-${i}.png` }) }
  console.log(i, JSON.stringify(words), at ? JSON.stringify(at) : 'never shown', kit.log.join('; '))
  await kit.browser.close()
}))
