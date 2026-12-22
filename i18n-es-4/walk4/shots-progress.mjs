// shots-progress.mjs <base> <outDir> [pseudo]: the phone's Progress page at
// 390 x 844 (2x) in a served bundle, over the made-up records of
// progress-rows.mjs: each record's page whole, every moment of its pager, and
// over the full one the weeks' sheets, the filters, the cabinet, What counts
// where and the share sheet, each scrolled to its end. Beside each picture its
// words: the text and every accessible name, one a line, so two runs are
// compared picture for picture and line for line. With "pseudo", the
// pseudo-language is first picked on the Developer screen, and what that saved
// is what every page starts with.
import { mkdirSync, writeFileSync } from 'node:fs'
import { blocked, context, HEIGHT, launch, log, settle, WIDTH } from './harness.mjs'
import { answered, NOW, RECORDS, SIGNED_IN, SIGNED_OUT, standIn } from './progress-rows.mjs'
const [base, outDir, mode] = process.argv.slice(2)
const PSEUDO = mode === 'pseudo'
mkdirSync(outDir, { recursive: true })
const browser = await launch()
let shots = 0

/** Every line a reader or a listener gets under `selector`, in order. */
const words = (page, selector) => page.evaluate((s) => {
  const lines = []
  const walk = (node) => {
    if (node.nodeType === 3) { const t = node.nodeValue.replace(/\s+/gu, ' ').trim(); if (t) lines.push(t); return }
    if (node.nodeType !== 1 || ['SCRIPT', 'STYLE'].includes(node.tagName)) return
    for (const name of ['aria-label', 'title', 'alt', 'placeholder', 'aria-roledescription', 'aria-valuetext', 'aria-description']) { const v = node.getAttribute(name); if (v) lines.push(`[${name}] ${v}`) }
    node.childNodes.forEach(walk)
  }
  document.querySelectorAll(s).forEach(walk)
  return lines.join('\n')
}, selector)
async function shot(page, name, selector) {
  await page.screenshot({ path: `${outDir}/${name}.png` })
  shots += 1
  if (selector) writeFileSync(`${outDir}/${name}.txt`, `${await words(page, selector)}\n`)
}
/** More, Developer, the row whose words wear brackets: the way a person picks it. */
async function toPseudo(page) {
  await settle(page, 300)
  await page.locator('[data-testid="shell-dock"] [data-rail-item="more"], [aria-label="More"]').first().click()
  await page.waitForTimeout(1200)
  await page.locator('[data-more-item="developer"]').first().click()
  await page.waitForTimeout(1500)
  const row = page.locator('[aria-label="Language preview"] button, [aria-label="Language preview"] [role="radio"], [aria-label="Language preview"] label').filter({ hasText: 'brackets' }).first()
  await row.scrollIntoViewIfNeeded()
  await row.click()
  await page.waitForTimeout(2000)
  return page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key, value]) => /lang|locale/iu.test(key) || value.includes('en-XA'))))
}
/** What the Developer screen saved, once it has been picked there: the later pages start with it. */
let picked = {}
if (PSEUDO) {
  const { ctx, page } = await context(browser, { mic: false, now: NOW, storage: SIGNED_IN })
  await standIn(ctx, RECORDS.full(), { signedIn: true })
  await page.goto(base)
  await page.locator('[data-testid="shell-dock"]').first().waitFor({ timeout: 30000 })
  picked = await toPseudo(page)
  await page.screenshot({ path: `${outDir}/developer.png` })
  console.log('the Developer screen saved', JSON.stringify(picked))
  await ctx.close()
  if (!JSON.stringify(picked).includes('en-XA')) { console.log('the pseudo-language was not picked'); await browser.close(); process.exit(1) }
}
async function open(name, { signedIn = true, storage = {} } = {}) {
  const { ctx, page } = await context(browser, { mic: false, now: NOW, storage: { ...(signedIn ? SIGNED_IN : SIGNED_OUT), ...storage, ...picked } })
  await standIn(ctx, RECORDS[name](), { signedIn })
  await page.goto(base)
  await page.locator('[data-testid="shell-dock"]').first().waitFor({ timeout: 30000 })
  await page.evaluate(() => { location.hash = '#/progress' })
  await page.locator('[data-testid="shell-progress"]:not([data-state="loading"])').waitFor({ timeout: 30000 })
  await settle(page, 1200)
  return { ctx, page }
}
const PAGE = '[data-testid="shell-progress"]'
/** A sheet or a page scrolled to its end, a picture a screen. */
async function scrolled(page, name, selector) {
  const steps = await page.evaluate((s) => {
    let el = document.querySelector(s)
    while (el && !(el.scrollHeight > el.clientHeight + 4 && /auto|scroll/u.test(getComputedStyle(el).overflowY))) el = el.parentElement
    if (!el) return 1
    window.__scroller = el
    return Math.ceil(el.scrollHeight / (el.clientHeight * 0.85))
  }, selector)
  for (let i = 0; i < steps; i += 1) {
    await page.evaluate((n) => { const el = window.__scroller; if (el) el.scrollTop = n * el.clientHeight * 0.85 }, i)
    await page.waitForTimeout(250)
    await shot(page, `${name}-${String(i + 1).padStart(2, '0')}`, i === 0 ? selector : undefined)
  }
  await page.evaluate(() => { delete window.__scroller })
}
async function whole(page, name) {
  await shot(page, `${name}-top`)
  const height = await page.evaluate(() => Math.ceil((document.querySelector('.mp-prog__col') ?? document.body).getBoundingClientRect().height) + 160)
  await page.setViewportSize({ width: WIDTH, height: Math.max(HEIGHT, Math.min(7600, height)) })
  await page.waitForTimeout(500)
  await shot(page, `${name}-page`, PAGE)
  await page.setViewportSize({ width: WIDTH, height: HEIGHT })
  await page.waitForTimeout(400)
}
async function step(name, run) {
  try { await run() } catch (error) { log.push(`FAILED ${name}: ${String(error.message).split('\n')[0]}`) }
}
const close = async (page) => { await page.locator('[data-testid="progress-sheet-close"]').first().click(); await page.waitForTimeout(700) }

for (const name of ['full', 'legend', 'back', 'voice', 'none']) {
  await step(name, async () => {
    const { ctx, page } = await open(name)
    await whole(page, name)
    const dots = await page.locator('.mp-prog-dot').count()
    for (let i = 1; i < dots; i += 1) {
      await page.locator('.mp-prog-dot').nth(i).click()
      await page.waitForTimeout(900)
      await shot(page, `${name}-moment-${i + 1}`, '.mp-prog-moment[data-shown="on"]')
    }
    await ctx.close()
  })
}
await step('sheets', async () => {
  const { ctx, page } = await open('full')
  for (const [label, index] of [['now', 12], ['before', 11], ['one', 0], ['quiet', 1]]) {
    await step(`week ${label}`, async () => {
      const week = page.locator('.mp-prog-week').nth(index)
      await week.scrollIntoViewIfNeeded()
      await week.click()
      await page.locator('[data-testid="progress-week-sheet"]').waitFor()
      await page.waitForTimeout(900)
      await shot(page, `sheet-week-${label}`, '[data-testid="progress-week-sheet"]')
      await close(page)
    })
  }
  for (const id of ['practice', 'exercise', 'challenge', 'weekly', 'all']) {
    await step(`filter ${id}`, async () => {
      const chip = page.locator(`.mp-prog-filter[data-filter="${id}"]`)
      await chip.scrollIntoViewIfNeeded()
      await chip.click()
      await page.waitForTimeout(600)
      await page.locator('[data-testid="progress-history"]').evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(300)
      await shot(page, `history-${id}`, '[data-testid="progress-history"]')
    })
  }
  await step('cabinet', async () => {
    await page.locator('[data-testid="progress-cabinet"]').scrollIntoViewIfNeeded()
    await page.locator('[data-testid="progress-cabinet"]').click()
    await page.locator('[data-testid="progress-cabinet-sheet"]').waitFor()
    await page.waitForTimeout(1200)
    await scrolled(page, 'sheet-cabinet', '[data-testid="progress-cabinet-sheet"]')
    await close(page)
  })
  await step('counts', async () => {
    await page.locator('[data-testid="progress-what-counts"]').scrollIntoViewIfNeeded()
    await page.locator('[data-testid="progress-what-counts"]').click()
    await page.locator('[data-testid="progress-what-counts-sheet"]').waitFor()
    await page.waitForTimeout(900)
    await scrolled(page, 'sheet-counts', '[data-testid="progress-what-counts-sheet"]')
    await close(page)
  })
  await step('share', async () => {
    await page.locator('[data-testid="progress-share"]').scrollIntoViewIfNeeded()
    await page.locator('[data-testid="progress-share"]').click()
    await page.locator('.mp-prog-share-sheet').waitFor()
    await page.waitForTimeout(3000)
    await shot(page, 'sheet-share', '.mp-prog-share-sheet')
  })
  await ctx.close()
})
await step('guest', async () => {
  const voice = [{ id: 'local', takenAt: '2026-08-09T10:00:00.000Z', source: 'mirror', twin: null, summary: { lowMidi: 48, highMidi: 69, semitones: 21, accuracy: 88, steadiness: 77 } }]
  const { ctx, page } = await open('none', { signedIn: false, storage: { 'mercurypitch.voiceprints.v1': JSON.stringify(voice) } })
  await whole(page, 'guest')
  await ctx.close()
})
console.log(`${shots} pictures`)
console.log('answered in the browser', [...answered].map(([k, v]) => `${k} x${v}`).join(', '))
console.log('refused', [...blocked].map(([k, v]) => `${k} x${v}`).join(', ') || 'none')
console.log('log', log.join(' | ') || 'none')
await browser.close()
process.exitCode = log.length > 0 ? 1 : 0
