import { phone } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const out = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-3/walk/peek'
const kit = await phone({ base: 'http://127.0.0.1:5471', outDir: out, lang: 'es', width: 320, height: 568 })
const { page } = await kit.open({ storage: { 'mp:native-onboarding': 'done' } })
const look = async (tag) => console.log(tag, await page.evaluate(() => {
  const el = document.querySelector('[data-testid="shell-dock"] [data-rail-item="more"]')
  const r = el?.getBoundingClientRect()
  const hit = r ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null
  return JSON.stringify({ rect: r && [r.x, r.y, r.width, r.height].map(Math.round), hit: hit && `${hit.tagName}.${hit.className} ${hit.closest('[data-testid]')?.getAttribute('data-testid')}`, sheet: !!document.querySelector('[data-more-item]'), dialogs: document.querySelectorAll('[role=dialog]').length })
}))
await look('before'); await page.screenshot({ path: `${out}/more-0.png` })
await page.locator('[data-testid="shell-dock"] [data-rail-item="more"]').first().click({ force: true }); await page.waitForTimeout(1200)
await look('after one'); await page.screenshot({ path: `${out}/more-1.png` })
await page.locator('[data-testid="shell-dock"] [data-rail-item="more"]').first().click({ force: true }); await page.waitForTimeout(1200)
await look('after two'); await page.screenshot({ path: `${out}/more-2.png` })
await kit.browser.close()
