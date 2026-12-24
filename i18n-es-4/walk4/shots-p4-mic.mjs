// shots-p4.mjs <baseUrl> <outDir> <native|pseudo>: the Leagues screen, the
// Legend room, More's two rows and the Legend's card at 390 x 844 from a
// served native bundle, state by state, with every word each state shows or
// says logged beside its shot. The app's API is answered inside the browser
// (api-p4.mjs) and every other host refused, so both bundles are given the
// same answers, the same clock and the same microphone. "pseudo" opens the app in
// the pseudo-language, its choice kept as the Developer screen keeps it (the
// all-contents build).
// ONLY=a,b runs the steps whose names start with one of these.
import { mkdirSync, writeFileSync } from 'node:fs'
import { answerApi, board, LADDER, league, LEGEND, NOW, SESSION } from './api-p4.mjs'
import { blocked, context, launch, log, settle } from './harness.mjs'

const [baseUrl, outDir, mode] = process.argv.slice(2)
const PSEUDO = mode === 'pseudo'
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
mkdirSync(outDir, { recursive: true })
const browser = await launch()
const said = []
const DAY = 86_400_000
const MORE_TAB = '[data-testid="shell-dock"] [data-rail-item="more"], [aria-label="More"]'
const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()

async function until(page, what, test, ms = 30000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    if (await test()) return true
    await page.waitForTimeout(30)
  }
  log.push(`waited in vain for ${what}`)
  return false
}
const phase = (page) => byId(page, 'shell-legend').getAttribute('data-phase')
const untilPhase = (page, want, ms) => until(page, `phase ${want}`, async () => (await phase(page)) === want, ms)

/** Every word of the first of `roots` on the page, and what it says to a
 *  screen reader: its names, titles, spoken values and the words drawn in its pictures. */
async function words(page, roots) {
  return page.evaluate((roots) => {
    const root = roots.map((r) => document.querySelector(r)).find((e) => e !== null) ?? document.body
    const flat = (t) => (t ?? '').replace(/\s+/gu, ' ').trim()
    const attrs = (name) => [root, ...root.querySelectorAll(`[${name}]`)].map((el) => flat(el.getAttribute(name))).filter(Boolean)
    // One entry a run of text, so words of two elements never read as one.
    const texts = []
    const walk = (el) => {
      for (const node of el.childNodes) {
        if (node.nodeType === 3) { if (flat(node.nodeValue)) texts.push(flat(node.nodeValue)) }
        else if (node.nodeType === 1 && !['STYLE', 'SCRIPT', 'DEFS'].includes(node.tagName.toUpperCase())) walk(node)
      }
    }
    walk(root)
    return JSON.stringify({ texts, names: attrs('aria-label'), titles: attrs('title'), alts: attrs('alt').concat(attrs('placeholder')), values: attrs('aria-valuetext') })
  }, roots)
}
const LEGEND_ROOT = ['[data-testid="legend-consent"]', '[data-testid="shell-legend"]']
const LEAGUE_ROOT = ['[data-testid="shell-leagues"]']
async function note(page, name, roots) { said.push(`${name}: ${await words(page, roots)}`) }
async function shot(page, name, roots, ms = 900) {
  await settle(page, ms)
  await page.screenshot({ path: `${outDir}/${name}.png` })
  await note(page, name, roots)
}
/** A shot at each screenful of what scrolls, the words once. */
async function through(page, name, roots, scroller) {
  await shot(page, `${name}-1`, roots)
  for (let i = 2; i < 9; i += 1) {
    const moved = await page.evaluate(({ sel, step }) => {
      let el = document.querySelector(sel)
      while (el && !(el.scrollHeight > el.clientHeight + 1 && /auto|scroll/u.test(getComputedStyle(el).overflowY))) el = el.parentElement
      if (!el) return false
      const before = el.scrollTop
      el.scrollTop = before + step
      return el.scrollTop > before
    }, { sel: scroller, step: 620 })
    if (!moved) break
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${outDir}/${name}-${i}.png` })
  }
}
const hide = (page, css) => page.addStyleTag({ content: css })
/** The lane, the pulse on the mic and the dots move with the take, and the
 *  sung line on the result has a gap where a busy machine missed a frame. */
const STILL = '.mp-legend-none{}'

let current = null
/** The app open on one of More's rows, over `state`'s answers. */
async function open(row, state, { storage = {}, mic = true, init } = {}) {
  const { ctx, page } = await context(browser, { now: NOW, mic, storage: { 'mp:native-onboarding': 'done', ...(PSEUDO ? { mp_language: 'en-XA' } : {}), ...storage } })
  current = ctx
  if (init !== undefined) await ctx.addInitScript(init)
  await answerApi(ctx, state)
  await page.goto(baseUrl)
  await page.waitForTimeout(2000)
  await settle(page, 200)
  if (row === null) return page
  await page.locator(MORE_TAB).first().click()
  await page.waitForTimeout(900)
  if (row === 'sheet') return page
  await page.locator(`[data-more-item="${row}"]`).first().click()
  await page.waitForTimeout(1400)
  return page
}
async function step(name, run) {
  if (ONLY !== null && !ONLY.some((o) => name.startsWith(o))) return
  const t = Date.now()
  try { await run(name) } catch (error) { log.push(`FAILED ${name}: ${String(error.message).slice(0, 260)}`) }
  await current?.close().catch(() => undefined)
  current = null
  console.log(name, ((Date.now() - t) / 1000).toFixed(1), 's')
}
const IN = { storage: SESSION }
const OPEN = { legend: 'open' }

// ── Leagues ──
const leagues = (name, state, options = IN, run) => step(name, async () => {
  const page = await open('leagues', { ...OPEN, ...state }, options)
  if (run) await run(page, name)
  else await shot(page, name, LEAGUE_ROOT)
})
const scrolled = (page, name) => through(page, name, LEAGUE_ROOT, '[data-testid="shell-leagues"]')
const top = league()
await leagues('leagues-out', {}, {}, scrolled)
await leagues('leagues-loading', { league: 'slow' })
await leagues('leagues-in', {}, IN, scrolled)
await leagues('leagues-up', { league: league({ rank: 2, points: 1103 }) })
await leagues('leagues-down', { league: league({ rank: 13, points: 36 }) })
await leagues('leagues-first', { league: league({ league: { ...LADDER[0], relegateCount: 0 } }) }, IN, scrolled)
await leagues('leagues-highest', { league: league({ league: LADDER[5], rank: 3, points: 640 }) }, IN, scrolled)
await leagues('leagues-no-ladder', { ladder: 'fail' }, IN, scrolled)
await leagues('leagues-no-ladder-up', { ladder: 'fail', league: league({ rank: 1, points: 1200 }) })
await leagues('leagues-no-ladder-down', { ladder: 'fail', league: league({ rank: 14, points: 5 }) })
await leagues('leagues-empty', { league: league({ rank: null, points: 0, standings: [], cohortSize: 0 }) })
await leagues('leagues-unavailable', { league: { eligible: false, reason: 'unavailable' } })
await leagues('leagues-registered', { league: { eligible: false, reason: 'anonymous' } })
await leagues('leagues-failed', { league: 'fail' }, IN, async (page, name) => {
  await until(page, 'the failure', async () => byId(page, 'league-retry').isVisible())
  await shot(page, name, LEAGUE_ROOT)
})
const { standings: _left, ...own } = top
const KEPT = { storage: { ...SESSION, 'mp:league-card': JSON.stringify({ accountId: 'acc-1', readAt: NOW - 3600_000, me: own }), 'mp:league-ladder': JSON.stringify(LADDER) } }
await leagues('leagues-kept-loading', { league: 'slow' }, KEPT)
await leagues('leagues-kept-failed', { league: 'fail' }, KEPT, async (page, name) => {
  await until(page, 'the failure', async () => byId(page, 'league-retry').isVisible())
  await scrolled(page, name)
})

// ── The Legend's door ──
const legend = (name, state, options = IN, run) => step(name, async () => {
  const page = await open('legend', { ...OPEN, ...state }, options)
  if (run) await run(page, name)
  else await shot(page, name, LEGEND_ROOT)
})
const doorThrough = (page, name) => through(page, name, LEGEND_ROOT, '.mp-legend__scroller')
await legend('door-in', {}, IN, doorThrough)
await legend('door-out', { board: board(null) }, {}, doorThrough)
await legend('door-loading', { legend: 'slow' })
await legend('door-failed', { legend: 'fail' }, IN, async (page, name) => {
  await until(page, 'the failure', async () => byId(page, 'legend-retry').isVisible())
  await shot(page, name, LEGEND_ROOT)
})
await legend('door-none', { legend: null })
await legend('door-none-alone', { legend: null, archive: [] })
const ends = (ms) => ({ legendOver: { endsAt: new Date(NOW + ms).toISOString() } })
await legend('door-closing', ends(-3600_000))
await legend('door-hour', ends(20 * 60_000))
await legend('door-hours', ends(5 * 3600_000))
const voice = (preset) => ({ storage: { ...SESSION, pitchperfect_vocal_range: preset } })
for (const preset of ['soprano', 'mezzo-soprano', 'alto', 'baritone', 'bass']) {
  const high = preset === 'bass' || preset === 'baritone'
  const items = LEGEND.targetItems.map((item) => ({ ...item, note: { ...item.note, midi: item.note.midi + (high ? 24 : -12) } }))
  await legend(`door-range-${preset}`, { legendOver: { targetItems: items } }, voice(preset))
}
await legend('door-range-tenor', { legendOver: { targetItems: LEGEND.targetItems.map((item) => ({ ...item, note: { ...item.note, midi: item.note.midi + 24 } })) } }, voice('tenor'))
await legend('door-unranked', { board: board({ best: 74.2, rank: 0, percentile: 0, beatFounder: false, completed: true, ranked: false }) }, IN, doorThrough)
await legend('door-beat', { board: board({ best: 93, rank: 2, percentile: 11, beatFounder: true, completed: true, ranked: true }) }, IN, doorThrough)
await legend('door-one', { board: board(null, { attemptedCount: 1, completedCount: 0, rankedCount: 1 }), legendOver: { founderScore: null, hearItUrl: null, targetItems: [LEGEND.targetItems[0]] } })
await legend('door-same-note', { legendOver: { targetItems: [0, 1].map((at) => ({ ...LEGEND.targetItems[0], id: at + 1, startBeat: at })) } })
await legend('door-playing', {}, IN, async (page, name) => {
  await byId(page, 'legend-hear').click()
  await until(page, 'the line', async () => (await byId(page, 'legend-hear').getAttribute('aria-pressed')) === 'true')
  await page.waitForTimeout(500)
  await hide(page, '.mp-legend-poster *{visibility:hidden!important}')
  await page.screenshot({ path: `${outDir}/${name}.png` })
  await note(page, name, LEGEND_ROOT)
})

// ── The consent ──
await legend('consent', { consent: false, grant: false }, IN, async (page, name) => {
  await byId(page, 'legend-sing').click()
  await shot(page, name, LEGEND_ROOT, 1200)
  said.push(`${name} sheet's name: ${JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[role="dialog"]')].map((d) => d.getAttribute('aria-label'))))}`)
  await byId(page, 'legend-consent-yes').click()
  await until(page, 'the failure', async () => page.locator('[data-testid="legend-consent"] [role="alert"]').isVisible())
  await shot(page, `${name}-failed`, LEGEND_ROOT)
})
await legend('consent-given', { consent: false }, IN, async (page, name) => {
  await byId(page, 'legend-sing').click()
  await page.waitForTimeout(1200)
  await byId(page, 'legend-consent-yes').click()
  await until(page, 'the note', async () => page.locator('[data-testid="legend-dock"] [role="status"]').first().isVisible())
  await shot(page, name, LEGEND_ROOT, 1500)
})

// ── A take ──
/** The count-in, the notes lit as they pass, and the result. */
async function sing(page, name, kind) {
  await byId(page, kind === 'ranked' ? 'legend-sing' : 'legend-practice').click()
  await untilPhase(page, 'live')
  await page.waitForTimeout(350)
  await hide(page, STILL)
  await note(page, `${name}-count-in`, LEGEND_ROOT)
  await page.screenshot({ path: `${outDir}/${name}-count-in.png` })
  const lit = await until(page, 'a note lit', async () => /1\D+\d/u.test(await byId(page, 'legend-take-chip').locator('span').first().textContent()), 12000)
  if (lit) await note(page, `${name}-lit`, LEGEND_ROOT)
  for (const i of [1, 2, 3]) { await page.screenshot({ path: `${outDir}/${name}-lit-${i}.png` }); await page.waitForTimeout(450) }
  await untilPhase(page, 'result', 40000)
}
const singing = (name, state, kind, options, finish) => legend(name, { consent: true, ...state }, options ?? IN, async (page) => {
  await sing(page, name, kind)
  await hide(page, STILL)
  if (finish) await finish(page, name)
  else await shot(page, `${name}-result`, LEGEND_ROOT, 1500)
})
const saved = (page, want) => until(page, `a save ${want}`, async () => (await page.locator('.mp-legend-state').getAttribute('data-state').catch(() => null)) === want, 20000)
await singing('take-practice', {}, 'practice')
await singing('take-attempted', {}, 'ranked', IN, async (page, name) => { await saved(page, 'posted'); await shot(page, `${name}-result`, LEGEND_ROOT, 1800) })
const ALL_A3 = [0, 1, 2].map((at) => ({ ...LEGEND.targetItems[0], id: at + 1, startBeat: at }))
await singing('take-completed', { legendOver: { targetItems: ALL_A3, founderScore: null }, board: board(undefined, { founderScore: null }) }, 'ranked', IN, async (page, name) => { await saved(page, 'posted'); await shot(page, `${name}-result`, LEGEND_ROOT, 1800) })
await singing('take-beat', { legendOver: { targetItems: ALL_A3, founderScore: 50 }, board: board({ best: 100, rank: 1, percentile: 6, beatFounder: true, completed: true, ranked: true }) }, 'ranked', IN, async (page, name) => { await saved(page, 'posted'); await shot(page, `${name}-result`, LEGEND_ROOT, 1800) })
await singing('take-saving', { post: 'slow' }, 'ranked', IN, async (page, name) => {
  await saved(page, 'saving')
  await shot(page, `${name}-result`, LEGEND_ROOT, 700)
  await byId(page, 'legend-done').click()
  await until(page, 'the door', async () => byId(page, 'legend-saving').isVisible())
  await shot(page, `${name}-door`, LEGEND_ROOT, 700)
})
await singing('take-failed', { post: false }, 'ranked', IN, async (page, name) => { await saved(page, 'failed'); await shot(page, `${name}-result`, LEGEND_ROOT, 1500) })
await singing('take-signed-out', { post: false, signedOut: true }, 'ranked', IN, async (page, name) => {
  await saved(page, 'failed')
  await shot(page, `${name}-result`, LEGEND_ROOT, 1500)
})
await legend('mic-refused', {}, { ...IN, mic: false }, async (page, name) => {
  await byId(page, 'legend-practice').click()
  await until(page, 'the refusal', async () => byId(page, 'legend-back').isVisible())
  await shot(page, name, LEGEND_ROOT)
})
await legend('mic-failed', {}, { ...IN, init: () => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no device', 'NotFoundError')) } }, async (page, name) => {
  await byId(page, 'legend-practice').click()
  await until(page, 'the failure', async () => byId(page, 'legend-back').isVisible())
  await shot(page, name, LEGEND_ROOT)
})
await legend('mic-opening', {}, { ...IN, init: () => { navigator.mediaDevices.getUserMedia = () => new Promise(() => undefined) } }, async (page, name) => {
  await byId(page, 'legend-practice').click()
  await until(page, 'the wait', async () => byId(page, 'legend-take-chip').isVisible())
  await page.waitForTimeout(500)
  await hide(page, STILL)
  await page.screenshot({ path: `${outDir}/${name}.png` })
  await note(page, name, LEGEND_ROOT)
})

// ── More's rows, and the card in the Sing room ──
const SHEET = ['[data-testid="more-sheet"]', '[role="dialog"]']
const more = (name, state, options = IN) => step(name, async () => {
  const page = await open('sheet', { ...OPEN, ...state }, options)
  // The Developer row names the build it stands in.
  await page.evaluate(() => { const row = document.querySelector('[data-more-item="developer"]'); if (row) row.textContent = '' })
  await shot(page, name, SHEET)
})
await more('more-in', {}, KEPT)
await more('more-out', { board: board(null) }, {})
await more('more-closing', { ...ends(-3600_000), board: board(null) }, IN)
await more('more-none', { legend: null }, IN)
const card = (name, state, options = IN) => step(name, async () => {
  const page = await open(null, { ...OPEN, ...state }, options)
  await page.locator('[data-testid="shell-dock"] .mp-rail__item').nth(1).click()
  await page.waitForTimeout(1800)
  const browse = byId(page, 'sing-exercise-browse')
  if (await browse.isVisible().catch(() => false)) await browse.click({ force: true })
  else await byId(page, 'sing-exercise-door').click({ force: true })
  await settle(page, 1300)
  const box = page.locator('[data-testid="sing-legend-card"]').first()
  await box.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${outDir}/${name}.png` })
  await note(page, name, ['[data-testid="sing-legend-card"]'])
})
await card('card-in', {})
await card('card-out', { board: board(null) }, {})
await card('card-closing', { ...ends(-3600_000) })

writeFileSync(`${outDir}/log.txt`, `${said.join('\n')}\nblocked: ${JSON.stringify([...blocked])}\n${log.join('\n')}\n`)
console.log('blocked', JSON.stringify([...blocked]))
console.log(log)
await browser.close()
