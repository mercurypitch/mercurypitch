// row.mjs <nativeUrl> <outDir>: the three buttons after a miss (Hear it again,
// Compare, Next) at four phone widths, in English and with the Spanish words
// put in: how many rows they take, as built and with the candidate rules.
// RULES=none, measures a build that already has them. TWO=1: The Grid's pads too.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { launch, context, settle, log } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-5/walk5/harness.mjs'
const [base, outDir] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
const rules = process.env.RULES === 'none' ? '' : readFileSync(process.env.RULES ?? '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-7/row/rules.css', 'utf8')
const SIZES = (process.env.SIZES ?? '320x568,360x640,375x667,390x844').split(',').map((s) => s.split('x').map(Number))
const WORDS = { en: ['Hear it again', 'Compare', 'Next'], es: ['Otra vez', 'Comparar', 'Siguiente'] }
const IDS = ['merc-replay', 'merc-compare', 'merc-next']
const browser = await launch()
const rows = []
const measure = (page) => page.evaluate((ids) => {
  const row = document.querySelector('[data-testid="merc-pinned"]')
  const boxes = ids.map((id) => document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect()).filter(Boolean)
  const tops = new Set(boxes.map((b) => Math.round(b.top)))
  const last = boxes.at(-1)
  return { room: Math.round(row.getBoundingClientRect().width), rows: tops.size, widths: boxes.map((b) => Math.round(b.width * 10) / 10), left: Math.round((row.getBoundingClientRect().right - last.right) * 10) / 10, gap: Math.round((boxes[2].left - boxes[1].right) * 10) / 10, figure: Math.round(document.querySelector('[data-testid="ear-stage"] svg[class*="instrument"], figure svg')?.getBoundingClientRect().height ?? 0) }
}, IDS)
const say = (page, words) => page.evaluate(([ids, words]) => {
  ids.forEach((id, i) => {
    const button = document.querySelector(`[data-testid="${id}"]`)
    const text = [...button.childNodes].find((n) => n.nodeType === 3 && n.data.trim() !== '')
    text.data = words[i]
  })
}, [IDS, words])
for (const [width, height] of SIZES) {
  const { ctx, page } = await context(browser, { mic: true, now: Date.UTC(2026, 11, 18, 12), storage: { 'mp:native-onboarding': 'done', mercurypitch_ear_reveal_hold_ms: '10000' } })
  await page.setViewportSize({ width, height })
  try {
    await page.goto(base)
    await page.waitForTimeout(2200)
    await settle(page, 200)
    await page.locator('[data-rail-item="ear"]:visible, [data-testid="shell-dock"] .mp-rail__item:nth-child(3):visible').first().click()
    await page.locator('[data-testid="merc-station"][data-faculty="shape"]').first().click({ timeout: 15000 })
    await page.locator('[data-testid="merc-station-row"][data-drill="leap"]').first().click({ timeout: 15000 })
    await page.waitForFunction(() => document.querySelector('[data-testid="ear-stage"]')?.getAttribute('data-beat') === 'answer', null, { timeout: 30000 })
    await page.locator('[data-testid="ear-stage-pads"] button').first().click()
    await page.locator('[data-testid="merc-compare"]').waitFor({ timeout: 8000 })
    await page.locator('[data-testid="merc-next"]').waitFor({ timeout: 12000 })
    await page.waitForTimeout(800)
    for (const lang of ['en', 'es']) {
      await say(page, WORDS[lang])
      rows.push(`${width}x${height} ${lang} as built  ${JSON.stringify(await measure(page))}`)
      if (rules === '') { await page.screenshot({ path: `${outDir}/${lang}-${width}-built.png` }); continue }
      const tag = await page.addStyleTag({ content: rules })
      await page.waitForTimeout(500)
      rows.push(`${width}x${height} ${lang} with rules ${JSON.stringify(await measure(page))}`)
      await page.screenshot({ path: `${outDir}/${lang}-${width}-rules.png` })
      await tag.evaluate((el) => el.remove())
    }
  } catch (error) { rows.push(`${width}: ${error.message.split('\n')[0]}`) }
  await ctx.close()
}
await browser.close()
writeFileSync(`${outDir}/row.txt`, `${rows.join('\n')}\n`)
console.log(rows.join('\n'))
