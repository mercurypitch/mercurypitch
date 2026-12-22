// probe-es.mjs <baseUrl> <out.json>: the glossary's Spanish put into the slots
// where it counts over the budget as written, at 390 x 844 in a served
// store-contents bundle. Each candidate replaces the slot's text node, and
// the same checks as measure.mjs say whether the slot breaks (it wraps, is
// clipped, leaves its boxes or the screen, or squeezes a neighbour).
import { writeFileSync } from 'node:fs'
import { launch, context, settle, blocked, log } from './harness.mjs'
const [base, outFile] = process.argv.slice(2)
const browser = await launch()
const NOW = Date.UTC(2026, 11, 18, 12, 0, 0)
const TODAY = '2026-12-18'
const out = {}

const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()
const dock = async (page, index) => {
  await page.locator('[data-testid="shell-dock"] .mp-rail__item').nth(index).click()
  await page.waitForTimeout(2500)
}
async function open(storage = {}) {
  const { ctx, page } = await context(browser, { now: NOW, storage: { 'mp:native-onboarding': 'done', ...storage } })
  await page.goto(base)
  await page.waitForTimeout(2500)
  await settle(page, 200)
  return { ctx, page }
}

async function probe(page, slots) {
  const result = await page.evaluate((slots) => {
    const found = {}
    for (const [name, { selector, words, tries, depth = 4 }] of Object.entries(slots)) {
      const el = document.querySelector(selector)
      if (!el) { found[name] = { missing: selector }; continue }
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let node = null
      let at
      while ((at = walker.nextNode())) if (at.nodeValue.trim() === words) { node = at; break }
      if (!node) { found[name] = { missing: `text "${words}"`, has: el.textContent }; continue }
      const holder = node.parentElement
      const cs = getComputedStyle(holder)
      const ancestors = []
      for (let a = holder, i = 0; i < depth && a; i += 1, a = a.parentElement) ancestors.push(a)
      const neighbours = new Set()
      for (const a of ancestors) {
        const parent = a.parentElement
        if (!parent) continue
        for (const child of parent.children) if (!ancestors.includes(child)) neighbours.add(child)
      }
      const overflows = (n) => n.scrollWidth > n.clientWidth + 1
      const range = document.createRange()
      const lines = () => {
        range.selectNodeContents(node)
        return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size
      }
      const extent = () => { range.selectNodeContents(node); return range.getBoundingClientRect() }
      const inner = (a) => {
        const r = a.getBoundingClientRect()
        const st = getComputedStyle(a)
        return { left: r.left + parseFloat(st.paddingLeft) + parseFloat(st.borderLeftWidth), right: r.right - parseFloat(st.paddingRight) - parseFloat(st.borderRightWidth) }
      }
      const boxes = ancestors.filter((a) => getComputedStyle(a).display !== 'contents')
      const before = {
        lines: lines(),
        scroll: document.documentElement.scrollWidth,
        neighbours: new Map([...neighbours].map((n) => [n, { height: n.getBoundingClientRect().height, over: overflows(n) }])),
      }
      const breaks = (text) => {
        node.nodeValue = text
        if (lines() > before.lines) return 'wraps'
        const t = extent()
        if (t.left < -0.5 || t.right > window.innerWidth + 0.5) return 'off screen'
        for (const a of boxes) {
          const box = inner(a)
          if (t.left < box.left - 0.5 || t.right > box.right + 0.5) return `leaves ${a.tagName.toLowerCase()}.${String(a.className).slice(0, 24)}`
          if (overflows(a) && getComputedStyle(a).overflowX !== 'visible') return 'clipped'
        }
        for (const [n, was] of before.neighbours) {
          const nr = n.getBoundingClientRect()
          if (nr.height > was.height + 0.5 || (!was.over && overflows(n))) return `squeezes ${n.tagName.toLowerCase()}.${String(n.className).slice(0, 24)}`
        }
        if (document.documentElement.scrollWidth > before.scroll) return 'page scrolls'
        return null
      }
      const original = node.nodeValue
      const width = () => { range.selectNodeContents(node); return +range.getBoundingClientRect().width.toFixed(1) }
      const englishWidth = width()
      const rows = tries.map((text) => {
        const broke = breaks(text)
        return { text, chars: text.length, width: width(), breaks: broke ?? 'fits' }
      })
      node.nodeValue = original
      found[name] = { font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily.split(',')[0]}`, english: { text: words, width: englishWidth }, rows }
    }
    return found
  }, slots)
  Object.assign(out, result)
}

const BESTS = {
  mp_long_note_demo_seen: 'true',
  mp_echo_demo_seen: 'true',
  mp_ng_demo_seen: 'true',
  mp_lip_demo_seen: 'true',
  mp_last_exercise: 'warm-up-path',
  pitchperfect_long_note_lantern_note: '57',
  pitchperfect_long_note_lantern_bests: JSON.stringify({ 57: { inBandSeconds: 9.46, steadiness: 80, at: NOW - 86400000 } }),
  pitchperfect_echo_stars_bests: JSON.stringify({ singer: { landed: 18, notes: 20, accuracy: 80, at: NOW - 86400000 } }),
  pitchperfect_home_note_bests: JSON.stringify({ singer: { found: 5, rounds: 6, seconds: 2, at: NOW - 86400000 } }),
  pitchperfect_warm_up_days: JSON.stringify([TODAY]),
}
const WARMED = ['Hoy ya has calentado']
async function step(label, run) {
  try { await run() } catch (error) { log.push(`FAILED ${label}: ${String(error.message).slice(0, 300)}`) }
}

await step('warm row', async () => {
  const { ctx, page } = await open(BESTS)
  await dock(page, 1)
  await probe(page, { 'warmedUpToday (row, with dots)': { selector: '[data-testid="sing-exercise-best"]', words: 'Warmed up today', tries: WARMED } })
  await byId(page, 'sing-exercise-door').click({ force: true })
  await page.waitForTimeout(1500)
  await probe(page, {
    'warmedUpToday (card meta, with dots)': { selector: '[data-exercise="warm-up-path"] [data-testid="sing-exercise-meta"]', words: 'Warmed up today', tries: WARMED },
    'bestOf (card meta)': { selector: '[data-exercise="echo-stars"] [data-testid="sing-exercise-meta"]', words: 'Best 18 of 20', tries: ['Mejor marca 18 de 20', 'Mejor marca: 18 de 20'] },
  })
  await ctx.close()
})

await step('echo row', async () => {
  const { ctx, page } = await open({ ...BESTS, mp_last_exercise: 'echo-stars' })
  await dock(page, 1)
  await probe(page, { 'bestOf (row)': { selector: '[data-testid="sing-exercise-best"]', words: 'Best 18 of 20', tries: ['Mejor marca 18 de 20', 'Mejor marca: 18 de 20'] } })
  await ctx.close()
})

await step('ear lab', async () => {
  const { ctx, page } = await open(BESTS)
  await dock(page, 2)
  const row = byId(page, 'ear-rooms-row')
  await row.scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  await probe(page, {
    'bestOf (ear card)': { selector: '[data-testid="ear-rooms-card"][data-exercise="home-note-lighthouse"]', words: 'Best 5 of 6', tries: ['Mejor marca 5 de 6', 'Mejor marca: 5 de 6'] },
  })
  await ctx.close()
})

writeFileSync(outFile, JSON.stringify({ ...out, blocked: [...blocked], log }, null, 1))
console.log(JSON.stringify(out, null, 1))
console.log('blocked', [...blocked], log)
await browser.close()
