// peek.mjs <base> <lang>: what First note shows on the way in and behind its sheets.
import { dock, phone, tap, byId } from './lang-kit.mjs'
const [base, lang = 'es'] = process.argv.slice(2)
const out = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/walk/peek'
const kit = await phone({ base, outDir: out, lang })
const ids = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid]')].map((e) => e.getAttribute('data-testid')).filter((x) => /first-note|demo/.test(x)).join(' '))
const { page } = await kit.open({ storage: { 'mp:native-onboarding': 'done' } })
await dock(page, 1)
await tap(page, 'sing-exercise-browse')
await page.waitForTimeout(1200)
await page.locator('[data-testid="sing-exercise-card"][data-exercise="first-note-stage"]').click({ force: true })
for (const t of [2500, 4000, 5000]) { await page.waitForTimeout(t); await page.screenshot({ path: `${out}/a-${t}.png` }); console.log(t, await ids(page)) }
await kit.browser.close()
