// pads.mjs <nativeUrl> <outDir>: The Grid's four pads after a miss at 320 px, in
// English and with the Spanish words put in, as built and with RULES=<file.css>.
import { mkdirSync, readFileSync } from 'node:fs'
import { launch, context, settle } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-5/walk5/harness.mjs'
const [base, outDir] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
const rules = process.env.RULES ? readFileSync(process.env.RULES, 'utf8') : ''
const SIZES = (process.env.SIZES ?? '320x568').split(',').map((s) => s.split('x').map(Number))
const WORDS = { en: [['Third', 'Fourth', 'Fifth', 'Sixth'], 'The answer', 'Your pick'], es: [['3.º', '4.º', '5.º', '6.º'], 'La correcta', 'La tuya'] }
const browser = await launch()
for (const [width, height] of SIZES) {
  const { ctx, page } = await context(browser, { mic: true, now: Date.UTC(2026, 11, 18, 12), storage: { 'mp:native-onboarding': 'done', mercurypitch_ear_reveal_hold_ms: '10000' } })
  await page.setViewportSize({ width, height })
  await page.goto(base)
  await page.waitForTimeout(2200)
  await settle(page, 200)
  await page.locator('[data-rail-item="ear"]:visible, [data-testid="shell-dock"] .mp-rail__item:nth-child(3):visible').first().click()
  await page.locator('[data-testid="merc-station"][data-faculty="time"]').first().click({ timeout: 15000 })
  await page.locator('[data-testid="merc-station-row"][data-drill="the-grid"]').first().click({ timeout: 15000 })
  const pads = page.locator('[data-testid="ear-stage-pads"] button')
  for (let turn = 0; turn < 6; turn += 1) {
    await page.waitForFunction(() => document.querySelector('[data-testid="ear-stage"]')?.getAttribute('data-beat') === 'answer', null, { timeout: 40000 })
    await pads.nth(1).click()
    await page.waitForTimeout(500)
    if (await page.locator('[data-look="picked-wrong"]').count()) break
    await page.locator('[data-testid="merc-next"]').click({ timeout: 14000 }).catch(() => {})
  }
  if (rules !== '') await page.addStyleTag({ content: rules })
  for (const lang of ['en', 'es']) {
    await page.evaluate(([names, answer, pick]) => {
      const set = (el, text) => { const n = [...el.childNodes].find((n) => n.nodeType === 3 && n.data.trim() !== ''); if (n) n.data = text; else el.textContent = text }
      document.querySelectorAll('[data-testid="ear-stage-pads"] button').forEach((pad, i) => {
        set(pad.querySelector('[class*="padLabel"]'), names[i])
        const caption = pad.querySelector('[class*="padCaption"]')
        if (caption && caption.textContent !== '') set(caption, pad.dataset.look === 'truth' ? answer : pick)
      })
    }, WORDS[lang])
    await page.waitForTimeout(300)
    const said = await page.evaluate(() => [...document.querySelectorAll('[data-testid="ear-stage-pads"] button')].slice(0, 2).map((pad) => {
      const range = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect() }
      const box = pad.getBoundingClientRect(), label = range(pad.querySelector('[class*="padLabel"]')), caption = range(pad.querySelector('[class*="padCaption"]')), mark = pad.querySelector('[class*="padMark"]')?.getBoundingClientRect()
      const r = (n) => Math.round(n * 10) / 10
      return { look: pad.dataset.look, pad: `${r(box.width)}x${r(box.height)}`, label: `${r(label.width)}x${r(label.height)} from ${r(label.top - box.top)}`, caption: `${r(caption.width)}x${r(caption.height)}, ${r(caption.left - box.left)} in, ends ${r(box.bottom - caption.bottom)} above`, mark: mark && `to ${r(mark.bottom - box.top)}, from ${r(mark.left - box.left)}` }
    }))
    console.log(width, lang, JSON.stringify(said))
    const at = await page.locator('[data-testid="ear-stage-pads"]').boundingBox()
    await page.screenshot({ path: `${outDir}/pads-${lang}-${width}.png`, clip: { x: 0, y: at.y - 8, width, height: at.height + 16 } })
  }
  await ctx.close()
}
await browser.close()
