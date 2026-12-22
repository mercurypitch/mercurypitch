// rooms.mjs <url> <out>: a drill's keys at 320 px (or WALK_WIDTH), each with and without the
// candidate rules. ROOMS=faculty:drill,... TRY=now,rule TRY_H=568 WALK_LANG=en|es
import { launch, context, settle, LANG, WIDTH } from '../i18n-es-4/walk4/harness.mjs'
const [, , url, out] = process.argv
const H = Number(process.env.TRY_H ?? 568)
const VARIANTS = {
  now: '',
  rule: `
[data-testid="ear-stage-pads"][data-shape="ladder"]{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;margin-inline:0!important}
[data-testid="ear-stage-pads"][data-shape="ladder"]>*{--pad-h:62px!important}
[data-testid="ear-stage-pads"][data-shape="grid34"]{grid-template-columns:repeat(3,minmax(0,1fr))!important}
[data-testid="ear-stage-pads"][data-shape="octave"]{grid-template-columns:repeat(3,minmax(0,1fr))!important}
[data-testid="ear-stage-pads"][data-shape="octave"]>*{--pad-h:58px!important;grid-row:auto!important;grid-column:auto!important}`,
}
const which = (process.env.TRY ?? 'now,rule').split(',')
const browser = await launch()
for (const room of process.env.ROOMS.split(',')) {
  const [faculty, drill] = room.split(':')
  const byId = (id) => page.locator(`[data-testid="${id}"]`).first()
  const { ctx, page } = await context(browser, { storage: { 'mp:native-onboarding': 'done' } })
  try {
    await page.setViewportSize({ width: WIDTH, height: H })
    await page.goto(url, { waitUntil: 'load' })
    await page.waitForTimeout(4000)
    await settle(page, 200)
    await page.locator('[data-testid="shell-dock"] [data-rail-item="ear"], [data-testid="shell-dock"] [data-rail-item="ear-lab"]').first().click()
    await page.waitForTimeout(1500)
    const card = page.locator(`[data-testid="merc-station"][data-faculty="${faculty}"]`).first()
    await card.scrollIntoViewIfNeeded()
    await card.click({ force: true })
    await byId('merc-station-sheet').waitFor({ timeout: 8000 })
    await page.waitForTimeout(800)
    await page.locator(`[data-testid="merc-station-row"][data-drill="${drill}"]`).click({ force: true })
    await byId('ear-stage').waitFor({ timeout: 20000 })
    await page.locator('[data-testid="ear-stage-pads"] button:not([disabled])').first().waitFor({ timeout: 30000 }).catch(() => console.log(`${drill}: the pads never armed`))
    await page.waitForTimeout(900)
    let tag
    for (const v of which) {
      if (tag) await tag.evaluate((el) => el.remove())
      tag = await page.addStyleTag({ content: VARIANTS[v] || '/* */' })
      await page.waitForTimeout(400)
      await page.screenshot({ path: `${out}/${LANG}-${WIDTH}x${H}-${drill}-${v}.png` })
      console.log(drill, v, JSON.stringify(await page.evaluate(() => {
        const p = document.querySelector('[data-testid="ear-stage-pads"]')
        if (!p) return 'no pads'
        const r = p.getBoundingClientRect()
        return { shape: p.dataset.shape, box: [r.left, r.right, r.top, r.bottom].map(Math.round), keys: [...p.querySelectorAll('button')].map((b) => { const q = b.getBoundingClientRect(); return `${b.textContent.trim().slice(0, 14)} ${Math.round(q.left)}-${Math.round(q.right)} h${Math.round(q.height)}` }).join(', ') }
      })))
    }
  } catch (error) { console.log(`FAILED ${room}: ${String(error.message).slice(0, 200)}`); await page.screenshot({ path: `${out}/failed-${drill}.png` }).catch(() => {}) }
  await ctx.close()
}
await browser.close()
