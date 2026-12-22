// leaks.mjs <baseUrl> <outDir> <tag>: which of the website's own screens a phone
// can still open: the run's result card (its setting comes with the account),
// and the shortcut sheet (an iPad's keyboard, "?").
import { byId, dock, phone, tap } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const [base, outDir, tag] = process.argv.slice(2)
const kit = await phone({ base, outDir, lang: 'en', width: 390, height: 844 })
const DONE = { 'mp:native-onboarding': 'done' }
const on = (page, sel) => page.locator(sel).first().isVisible().catch(() => false)

await kit.step('result card', async () => {
  const { ctx, page } = await kit.open({ storage: { ...DONE, pitchperfect_show_practice_result_popup: 'true' } })
  await dock(page, 1, 2200)
  await tap(page, 'shell-room-gear'); await page.waitForTimeout(1200)
  await tap(page, 'sing-options-song'); await page.waitForTimeout(1600)
  await page.locator('li, button').filter({ hasText: /C Major Scale \(C4\)/iu }).first().click({ force: true })
  await page.waitForTimeout(2000)
  await page.keyboard.press('Escape'); await page.waitForTimeout(1000)
  await page.screenshot({ path: `${outDir}/${tag}-picked.png` })
  await tap(page, 'sing-capsule'); await page.waitForTimeout(1300)
  if (await byId(page, 'sing-priming-continue').isVisible().catch(() => false)) await tap(page, 'sing-priming-continue')
  for (let s = 0; s < 45; s += 1) {
    await page.waitForTimeout(1000)
    if (await on(page, '#score-card')) { console.log(`result card: drawn after ${s + 1} s: ${(await page.locator('#score-card').innerText()).replace(/\s+/gu, ' ').slice(0, 160)}`); break }
    if (await on(page, '[data-testid="sing-take-sheet"]')) { console.log(`result card: the room's own take sheet after ${s + 1} s, no card`); break }
    if (s === 44) console.log('result card: neither card nor sheet in 45 s')
  }
  await page.screenshot({ path: `${outDir}/${tag}-after-run.png` })
  await ctx.close()
})
await kit.step('shortcut sheet', async () => {
  const { ctx, page } = await kit.open({ storage: DONE })
  for (const where of ['alley', 'sing']) {
    if (where === 'sing') await dock(page, 1, 2200)
    await page.keyboard.press('Shift+Slash')
    await page.waitForTimeout(900)
    const text = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].filter((h) => h.getBoundingClientRect().height > 0).map((h) => h.textContent.trim()).join(' | '))
    console.log(`"?" in the ${where}: ${text}`)
    await page.screenshot({ path: `${outDir}/${tag}-keys-${where}.png` })
    await page.keyboard.press('Shift+Slash')
    await page.waitForTimeout(500)
  }
  await ctx.close()
})
console.log(kit.log.join('\n'))
await kit.browser.close()
