// walk-runs.mjs <base> <outDir> <lang> <width> <room,...> [maxSeconds] [level]: a real run in each
// room, sung by the fake microphone (one steady A3), from the mic's first tap to the result. A shot
// for every new thing the room says; runs-<lang>-<room>.json holds the sweeps, for compare-walk.mjs.
import { writeFileSync } from 'node:fs'
import { byId, dock, phone, sweep, tap } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const [base, outDir, lang, width = '390', rooms = '', most = '140', level = ''] = process.argv.slice(2)
const kit = await phone({ base, outDir, lang, width: Number(width), height: Number(width) < 375 ? 568 : 844 })
const SEEN = { 'mp:native-onboarding': 'done', ...Object.fromEntries(['mp_long_note', 'mp_echo', 'mp_first_note', 'mp_harmony', 'mp_home_note', 'mp_leap', 'mp_lip', 'mp_ng'].map((k) => [`${k}_demo_seen`, 'true'])) }
const ROOMS = {
  'long-note': ['long-note-lantern', 'long-note'], echo: ['echo-stars', 'echo'], lip: ['lip-roll-bay', 'lip'], ng: ['ng-slides-bridge', 'ng'],
  'home-note': ['home-note-lighthouse', 'home-note'], leap: ['leap-cliffs', 'leap'], harmony: ['harmony-lake', 'harmony'],
}
const read = (page, ids) => page.evaluate((p) => {
  const root = document.querySelector(`[data-testid="${p}-bubble"]`)?.closest('[data-phase]') ?? document.querySelector('[data-phase]')
  return { phase: root?.dataset.phase ?? '', demo: root?.dataset.demo ?? '', said: ['header', 'chip', 'bubble', 'note', 'demo-tip', 'said'].map((k) => document.querySelector(`[data-testid="${p}-${k}"]`)?.textContent ?? '').join('|') }
}, ids)
const one = async (room) => {
  const began = Date.now(), [id, ids] = ROOMS[room]
  await kit.step(`${room} run`, async () => {
    const { ctx, page } = await kit.open({ storage: SEEN })
    await dock(page, 1, 1500); await tap(page, 'sing-exercise-browse'); await page.waitForTimeout(1000)
    await page.locator(`[data-testid="sing-exercise-card"][data-exercise="${id}"]`).click({ force: true })
    await page.waitForTimeout(3000)
    if (level !== '') { await tap(page, `${ids}-level`); await page.waitForTimeout(900); await page.locator(`[data-testid="${ids}-level-option"]`).nth(Number(level)).click({ force: true }); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(700) }
    await tap(page, `${ids}-mic`)
    const seen = new Set(); let n = 0
    for (const until = Date.now() + Number(most) * 1000; Date.now() < until && n < 40;) {
      const now = await read(page, ids)
      const kind = `${now.phase}:${now.said.replace(/[\d.,]+/gu, '#')}`
      if (now.phase === 'result') break
      if (!seen.has(kind)) {
        seen.add(kind); n += 1; await page.waitForTimeout(250)
        const name = `${room}-sung-${String(n).padStart(2, '0')}-${now.phase}`
        await page.screenshot({ path: `${outDir}/${name}.png` }); kit.states[name] = await page.evaluate(sweep)
      }
      await page.waitForTimeout(150)
    }
    const end = await read(page, ids)
    if (end.phase !== 'result') kit.log.push(`${room}: no result, still ${end.phase}`)
    await page.waitForTimeout(2600)
    await kit.see(page, `${room}-sung-result`, 300)
    await page.waitForTimeout(2500)
    await kit.see(page, `${room}-sung-result-2`, 100)
    await ctx.close()
  })
  const mine = Object.fromEntries(Object.entries(kit.states).filter(([k]) => k.startsWith(`${room}-sung`)))
  writeFileSync(`${outDir}/runs-${lang}-${room}.json`, JSON.stringify(mine, null, 1))
  console.log(`${room}: ${((Date.now() - began) / 1000).toFixed(0)} s, ${Object.keys(mine).length} states: ${Object.keys(mine).join(' ')}`)
}
await Promise.all(rooms.split(',').map(one))
console.log(kit.log.join('\n'))
await kit.browser.close()
