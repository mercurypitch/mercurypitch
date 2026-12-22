// try.mjs <url> <out>: the Ear Lab's bench cards and Leap's twelve pads at 320 px, with and
// without candidate rules, in the language WALK_LANG names. Runs beside the walk4 harness.
import { launch, context, settle, LANG } from '../i18n-es-4/walk4/harness.mjs'
const [, , url, out] = process.argv
const H = Number(process.env.TRY_H ?? 568)
const VARIANTS = {
  now: '',
  three: `[data-testid="ear-stage-pads"][data-shape="grid34"]{grid-template-columns:repeat(3,minmax(0,1fr))!important}
[data-testid="merc-station"]>span:first-child{flex-direction:column;align-items:flex-start!important;gap:8px!important}`,
  small: `[data-testid="ear-stage-pads"][data-shape="grid34"] button>span:last-child{font-size:12px!important;white-space:nowrap}
[data-testid="ear-stage-pads"][data-shape="grid34"] button{padding-inline:0!important}`,
}
VARIANTS.rule = `
[data-testid="ear-stage-pads"][data-shape="ladder"]{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;margin-inline:0!important}
[data-testid="ear-stage-pads"][data-shape="ladder"]>*{--pad-h:62px!important}
[data-testid="ear-stage-pads"][data-shape="grid34"]{grid-template-columns:repeat(3,minmax(0,1fr))!important}
[data-testid="ear-stage-pads"][data-shape="octave"]{grid-template-columns:repeat(3,minmax(0,1fr))!important}
[data-testid="ear-stage-pads"][data-shape="octave"]>*{--pad-h:58px!important;grid-row:auto!important;grid-column:auto!important}`
const which = (process.env.TRY ?? Object.keys(VARIANTS).join(',')).split(',')
const browser = await launch()
const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()
const { ctx, page } = await context(browser, { storage: { 'mp:native-onboarding': 'done', mp_ear_lab_intro_seen: 'true' } })
await page.setViewportSize({ width: 320, height: H })
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(6000)
await settle(page, 200)
await page.locator('[data-testid="shell-dock"] [data-rail-item="ear"], [data-testid="shell-dock"] [data-rail-item="ear-lab"]').first().click()
await page.waitForTimeout(2500)
let tag
const put = async (css) => { if (tag) await tag.evaluate((el) => el.remove()); tag = await page.addStyleTag({ content: css || '/* */' }); await page.waitForTimeout(400) }
await page.locator('[data-testid="merc-station"][data-faculty="resolution"]').first().evaluate((el) => el.scrollIntoView({ block: 'start' }))
for (const v of which) { await put(VARIANTS[v]); await page.screenshot({ path: `${out}/${LANG}-${H}-cards-${v}.png` }) }
await put('')
for (const room of (process.env.ROOMS ?? 'shape:leap').split(',')) {
const [faculty, drill] = room.split(':')
try {
await page.locator(`[data-testid="merc-station"][data-faculty="${faculty}"]`).first().click({ force: true })
await byId(page, 'merc-station-sheet').waitFor({ timeout: 8000 })
await page.waitForTimeout(800)
await page.locator(`[data-testid="merc-station-row"][data-drill="${drill}"]`).click({ force: true })
await byId(page, 'ear-stage').waitFor({ timeout: 20000 })
await page.locator('[data-testid="ear-stage-pads"] button:not([disabled])').first().waitFor({ timeout: 40000 })
await page.waitForTimeout(900)
for (const v of which) {
  await put(VARIANTS[v]); await page.screenshot({ path: `${out}/${LANG}-${H}-${drill}-${v}.png` })
  console.log(drill, v, JSON.stringify(await page.evaluate(() => {
    const p = document.querySelector('[data-testid="ear-stage-pads"]'); const r = p.getBoundingClientRect()
    return { shape: p.dataset.shape, box: [r.left, r.right, r.top, r.bottom].map(Math.round), keys: [...p.querySelectorAll('button')].map((b) => { const q = b.getBoundingClientRect(); return `${b.textContent.trim().slice(0, 14)} ${Math.round(q.left)}-${Math.round(q.right)} h${Math.round(q.height)}` }).join(', ') }
  })))
}
await put('')
await page.keyboard.press('Escape')
await page.waitForTimeout(900)
const leave = page.locator('[data-testid="ear-room-shell"] header button, #ear-room-shell header button').first()
if (await page.locator('[data-testid="ear-stage"]').first().isVisible().catch(() => false)) { await leave.click({ force: true }); await page.waitForTimeout(1200) }
} catch (error) { console.log(`FAILED ${room}: ${String(error.message).slice(0, 200)}`) }
}
await ctx.close()
await browser.close()
