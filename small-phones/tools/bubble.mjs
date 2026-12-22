// bubble.mjs <url> <tag>: on a phone on its side, how much of Merc's bubble the console cuts off at
// its top, before any scroll. PATCH=<file.js> tries a rule. ROOMS and SIZES as in sizes.mjs
import { readFileSync } from 'node:fs'
import { launch, context, settle, LANG } from '../../i18n-es-4/walk4/harness.mjs'
const [, , url, , tag] = process.argv
const SIZES = (process.env.SIZES ?? '667x375,844x390,568x320,390x844').split(',').map((s) => s.split('x').map(Number))
const ROOMS = (process.env.ROOMS ?? 'function:gravity,shape:echo,shape:leap,resolution:hairline').split(',')
const browser = await launch()
for (const room of ROOMS) {
  const [faculty, drill] = room.split(':')
  const { ctx, page } = await context(browser, { storage: { 'mp:native-onboarding': 'done' } })
  const byId = (id) => page.locator(`[data-testid="${id}"]`).first()
  try {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(url, { waitUntil: 'load' })
    await page.waitForTimeout(3500)
    await settle(page, 200)
    await page.locator('[data-testid="shell-dock"] [data-rail-item="ear"], [data-testid="shell-dock"] [data-rail-item="ear-lab"]').first().click()
    await page.waitForTimeout(1200)
    const card = page.locator(`[data-testid="merc-station"][data-faculty="${faculty}"]`).first()
    await card.scrollIntoViewIfNeeded()
    await card.click({ force: true })
    await byId('merc-station-sheet').waitFor({ timeout: 8000 })
    await page.waitForTimeout(700)
    await page.locator(`[data-testid="merc-station-row"][data-drill="${drill}"]`).click({ force: true })
    await byId('ear-stage').waitFor({ timeout: 20000 })
    await page.locator('[data-testid="ear-stage-pads"] button:not([disabled])').first().waitFor({ timeout: 30000 }).catch(() => console.log(`${drill}: the pads never armed`))
    if (process.env.PATCH) console.log(`${drill}: ${await page.evaluate(readFileSync(process.env.PATCH, 'utf8'))}`)
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h })
      await page.waitForTimeout(450)
      const m = await page.evaluate(() => {
        const con = document.querySelector('[data-testid="ear-stage-console"]')
        con.scrollTop = 0
        const b = document.querySelector('[data-testid="merc-bubble"]').getBoundingClientRect()
        const c = con.getBoundingClientRect()
        const say = document.querySelector('[data-testid="merc-bubble"] p')?.getBoundingClientRect()
        const row = document.querySelector('[class*="_mercRow_"]').getBoundingClientRect()
        return { cut: Math.round((c.top - b.top) * 10) / 10, words: say ? Math.round((c.top - say.top) * 10) / 10 : null, row: Math.round(row.height), bubble: Math.round(b.height), scrolls: con.scrollHeight - con.clientHeight }
      })
      console.log(`${LANG} ${tag} ${drill.padEnd(9)} ${w}x${h}  bubble ${m.bubble} in a row of ${m.row}; over the console's top ${m.cut} px (its words ${m.words}); scrolls ${m.scrolls}`)
      await page.screenshot({ path: `${process.argv[3]}/${tag}-${LANG}-${w}x${h}-${drill}.png` })
    }
  } catch (error) { console.log(`FAILED ${room}: ${String(error.message).slice(0, 200)}`) }
  await ctx.close()
}
await browser.close()
