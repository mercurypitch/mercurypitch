// shots-lab.mjs <baseUrl> <outDir> [pseudo]: the Ear Lab at 390 x 844 from a
// served store-contents bundle, wherever part 2's words show: the bench with
// nothing measured and with every kind of number, the six stations' cards and
// sheets, Leap's and Stack's pads, the Ear Report, and a room's title. The
// same script, seed and clock for every bundle, so two runs compare pixel for
// pixel, and said.json (each screen's text and every accessible name in it)
// line for line. With "pseudo", each flow first picks the pseudo-language on
// the Developer screen.
import { writeFileSync, mkdirSync } from 'node:fs'
import { launch, context, settle, blocked, log, WIDTH as innerW, HEIGHT as innerH } from './harness.mjs'

const [baseUrl, outDir, mode] = process.argv.slice(2)
const PSEUDO = mode === 'pseudo'
mkdirSync(outDir, { recursive: true })
const browser = await launch()
const said = []
const NOW = Date.UTC(2026, 11, 18, 12, 0, 0)
const DAY = 86400000
const FACULTIES = ['resolution', 'function', 'shape', 'colour', 'time', 'wild']

const reading = (drillId, value, source, daysAgo) => ({ drillId, value, spread: 1, tracks: source === 'calibration' ? 3 : 1, source, at: NOW - daysAgo * DAY })
/** Every kind of number a station can show, and a history for the report. */
export const SEEDED = {
  mercurypitch_ear_readings: JSON.stringify([
    reading('hairline', 9.44, 'calibration', 1),
    reading('hairline', 12.1, 'practice', 2),
    reading('hairline', 18.6, 'practice', 4),
    reading('the-grid', 34.2, 'practice', 1),
    reading('the-grid', 41.7, 'practice', 3),
    reading('beat-hunt', 12, 'practice', 2),
    reading('drift', 2.44, 'practice', 2),
    reading('span', 5.2, 'practice', 2),
    reading('desk-colour', 3.25, 'practice', 2),
  ]),
  mercurypitch_ear_calibrations: JSON.stringify([
    { at: NOW - DAY, index: 618, parts: { resolution: 618 }, readings: [{ drillId: 'hairline', value: 9.44, spread: 1 }] },
  ]),
  mercurypitch_ear_ratings: JSON.stringify({
    home: { rating: 1310.4, attempts: 20 },
    'home-sing': { rating: 1240.4, attempts: 12 },
    gravity: { rating: 1180, attempts: 14 },
    leap: { rating: 1200, attempts: 5 },
    stack: { rating: 1050, attempts: 15 },
    pulse: { rating: 1420, attempts: 12 },
    'wild-home': { rating: 1180, attempts: 12 },
  }),
  mercurypitch_ear_confusions: JSON.stringify({
    'leap|leap:m3>leap:M3': 4, 'leap|leap:P4>leap:P5': 2, 'stack|stack:min>stack:maj': 3, 'stack|stack:sus4>stack:dom7': 2,
  }),
}

const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()

/** The top layer's text, and every accessible name in it. */
async function visible(page, within = null) {
  return page.evaluate((within) => {
    // A layer kept in the page while closed (the login gate) is not on top.
    const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && el.innerText.trim() !== '' }
    const layers = [...document.querySelectorAll('[role="dialog"], [data-testid="shell-pushed"]')].filter(shown)
    const top = within !== null ? document.querySelector(within) : (layers.pop() ?? document.body)
    if (!top) return `missing ${within}`
    const text = top.innerText.replace(/\s+/gu, ' ').trim().slice(0, 6000)
    const names = [...top.querySelectorAll('[aria-label]')].map((el) => el.getAttribute('aria-label')).filter((n) => n !== '')
    return `${text} | names: ${JSON.stringify(names)}`
  }, within)
}
async function shot(page, name, selector = null, pad = 4) {
  await settle(page)
  const path = `${outDir}/${name}.png`
  if (selector === null) await page.screenshot({ path })
  else {
    const el = page.locator(selector).first()
    await el.scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    const box = await el.boundingBox()
    if (box === null) { log.push(`no box for ${name}`); return }
    const y = Math.max(0, box.y - pad)
    const x = Math.max(0, box.x - pad)
    await page.screenshot({ path, clip: { x, y, width: Math.min(innerW - x, box.width + 2 * pad), height: Math.min(innerH - y, box.height + 2 * pad) } })
  }
  said.push(`${name}: ${await visible(page, selector)}`)
}
async function open(storage = {}, mic = false) {
  const { ctx, page } = await context(browser, { mic, now: NOW, storage: { 'mp:native-onboarding': 'done', ...storage } })
  await page.goto(baseUrl)
  await page.waitForTimeout(3000)
  if (PSEUDO) await toPseudo(page)
  await page.locator('[data-testid="shell-dock"] [data-rail-item="ear"]').first().click()
  await byId(page, 'merc-bench').waitFor({ timeout: 30000 })
  await page.waitForTimeout(2000)
  return { ctx, page }
}
/** More, Developer, the pseudo-language's row, and back. */
async function toPseudo(page) {
  await settle(page, 200)
  await page.locator('[data-testid="shell-dock"] [data-rail-item="more"]').first().click()
  await page.waitForTimeout(1200)
  await page.locator('[data-more-item="developer"]').first().click()
  await page.waitForTimeout(2000)
  const row = page.locator('[aria-label="Language preview"] button, [aria-label="Language preview"] [role="radio"], [aria-label="Language preview"] label').filter({ hasText: 'brackets' }).first()
  await row.scrollIntoViewIfNeeded()
  await row.click()
  await page.waitForTimeout(3000)
  for (let i = 0; i < 3; i += 1) {
    const back = page.locator('[data-testid="shell-pushed-back"]').last()
    if (await back.isVisible().catch(() => false)) { await back.click(); await page.waitForTimeout(800) }
  }
}
const station = (faculty) => `[data-testid="merc-station"][data-faculty="${faculty}"]`
async function openSheet(page, faculty) {
  const card = page.locator(station(faculty)).first()
  await card.scrollIntoViewIfNeeded()
  await card.click({ force: true })
  await byId(page, 'merc-station-sheet').waitFor({ timeout: 8000 })
  await page.waitForTimeout(900)
}
async function closeSheet(page) {
  await page.keyboard.press('Escape')
  await page.waitForTimeout(700)
  const sheet = byId(page, 'merc-station-sheet')
  if (await sheet.isVisible().catch(() => false)) await sheet.locator('button').first().click({ force: true })
  await page.waitForTimeout(700)
}

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
async function step(label, run) {
  if (ONLY !== null && !ONLY.includes(label)) return
  try { await run() } catch (error) { log.push(`FAILED ${label}: ${String(error.message).slice(0, 300)}`) }
}

for (const [kind, storage] of [['fresh', {}], ['seeded', SEEDED]]) {
  await step(`bench-${kind}`, async () => {
    const { ctx, page } = await open(storage)
    await shot(page, `bench-${kind}`)
    await shot(page, `bench-${kind}-today`, '[data-testid="merc-today"]')
    await page.locator(station('resolution')).first().evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await page.waitForTimeout(600)
    await shot(page, `bench-${kind}-stations`)
    for (const f of FACULTIES) said.push(`card ${kind} ${f}: ${await page.locator(station(f)).first().getAttribute('aria-label')} | ${(await page.locator(station(f)).first().innerText()).replace(/\s+/gu, ' ')}`)
    await ctx.close()
  })
  await step(`sheets-${kind}`, async () => {
    const { ctx, page } = await open(storage)
    for (const f of FACULTIES) {
      await openSheet(page, f)
      await shot(page, `sheet-${kind}-${f}`)
      await closeSheet(page)
    }
    await ctx.close()
  })
}

await step('report', async () => {
  const { ctx, page } = await open(SEEDED)
  await byId(page, 'merc-report').scrollIntoViewIfNeeded()
  await byId(page, 'merc-report').click({ force: true })
  await byId(page, 'merc-report-screen').waitFor({ timeout: 8000 })
  await page.waitForTimeout(1500)
  await shot(page, 'report')
  for (const id of ['hairline', 'the-grid']) await shot(page, `report-${id}`, `[data-plate="trace-${id}"]`)
  said.push(`report whole: ${await visible(page, '[data-testid="merc-report-screen"]')}`)
  await ctx.close()
})

for (const [faculty, drill] of [['shape', 'leap'], ['colour', 'stack']]) {
  await step(`room-${drill}`, async () => {
    const { ctx, page } = await open(SEEDED)
    await openSheet(page, faculty)
    await page.locator(`[data-testid="merc-station-row"][data-drill="${drill}"]`).click({ force: true })
    await byId(page, 'ear-stage').waitFor({ timeout: 20000 })
    await page.locator('[data-testid="ear-stage-pads"] button:not([disabled])').first().waitFor({ timeout: 40000 }).catch(() => log.push(`${drill}: the pads never armed`))
    await page.waitForTimeout(900)
    await shot(page, `room-${drill}-pads`, '[data-testid="ear-stage-pads"]')
    await ctx.close()
  })
}

writeFileSync(`${outDir}/said.json`, JSON.stringify(said, null, 1))
await browser.close()
console.log(`${said.length} logged, refused: ${JSON.stringify([...blocked])}`)
for (const line of log) console.log(line)
