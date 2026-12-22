// walk-part2.mjs <base> <outDir> <lang> <width> <room,...>: Spanish part 2's rooms on a phone.
// Each room: its demo on a first visit (a shot for every new line), then, with the demo seen,
// the room at rest, its level sheet, its help, a run into its result. sweep-<lang>-<room>.json
// holds what every text did, for compare-walk.mjs.
import { writeFileSync } from 'node:fs'
import { byId, dock, phone, sweep, tap } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const [base, outDir, lang, width = '390', rooms = '', parts = 'demo,rest,run'] = process.argv.slice(2)
const kit = await phone({ base, outDir, lang, width: Number(width), height: Number(width) < 375 ? 568 : 844 })
const DONE = { 'mp:native-onboarding': 'done' }
const DEMOS = Object.fromEntries(['mp_long_note', 'mp_echo', 'mp_first_note', 'mp_harmony', 'mp_home_note', 'mp_leap', 'mp_lip', 'mp_ng'].map((k) => [`${k}_demo_seen`, 'true']))
const ROOMS = {
  'long-note': { id: 'long-note-lantern', ids: 'long-note' }, echo: { id: 'echo-stars', ids: 'echo' },
  lip: { id: 'lip-roll-bay', ids: 'lip' }, ng: { id: 'ng-slides-bridge', ids: 'ng' },
  'home-note': { id: 'home-note-lighthouse', ids: 'home-note' }, leap: { id: 'leap-cliffs', ids: 'leap' },
  harmony: { id: 'harmony-lake', ids: 'harmony' }, 'warm-up': { id: 'warm-up-path', ids: 'warm-up' },
}
const enter = async (storage, id) => {
  const { ctx, page } = await kit.open({ storage: { ...DONE, ...storage } })
  await dock(page, 1, 1500)
  await tap(page, 'sing-exercise-browse')
  await page.waitForTimeout(1000)
  await page.locator(`[data-testid="sing-exercise-card"][data-exercise="${id}"]`).click({ force: true })
  return { ctx, page }
}
/** A shot for each new thing the room says, until `done` or the time is up. */
const watch = async (page, room, ids, tag, ms, done, most = 12) => {
  let said = '', n = 0
  for (const until = Date.now() + ms; Date.now() < until && n < most;) {
    if (done && await page.evaluate((sel) => { const e = document.querySelector(sel); return !!e && e.getBoundingClientRect().height > 2 }, done)) break
    const now = await page.evaluate((p) => ['header', 'chip', 'bubble', 'demo-tip', 'demo-take'].map((k) => document.querySelector(`[data-testid="${p}-${k}"]`)?.textContent ?? '').join('|'), ids)
    const kind = now.replace(/\d+/gu, '#')
    if (kind !== said && now.replace(/\|/gu, '') !== '') {
      said = kind; n += 1; await page.waitForTimeout(350)
      const name = `${room}-${tag}-${String(n).padStart(2, '0')}`
      await page.screenshot({ path: `${outDir}/${name}.png` }); kit.states[name] = await page.evaluate(sweep)
    }
    await page.waitForTimeout(200)
  }
}
const one = async (room) => {
  const began = Date.now(), { id, ids } = ROOMS[room]
  if (parts.includes('demo')) await kit.step(`${room} demo`, async () => {
    const { ctx, page } = await enter({}, id)
    await page.waitForTimeout(2500)
    await watch(page, room, ids, 'demo', 40000, `[data-testid="${ids}-demo-end"]`)
    if (await byId(page, `${ids}-demo-end`).isVisible().catch(() => false)) await kit.see(page, `${room}-demo-end`, 900)
    else kit.log.push(`${room}: no demo end`)
    await ctx.close()
  })
  if (parts.includes('rest') || parts.includes('run')) await kit.step(`${room} room`, async () => {
    const { ctx, page } = await enter(DEMOS, id)
    await page.waitForTimeout(3500)
    if (parts.includes('rest')) {
      await kit.see(page, `${room}-room`)
      for (const [name, tid] of [['level', `${ids}-level`], ['ways', 'harmony-ways'], ['help', `${ids}-ask`]]) {
        if (name === 'ways' && room !== 'harmony') continue
        if (!(await byId(page, tid).count())) { kit.log.push(`${room}: no ${tid}`); continue }
        await tap(page, tid); await kit.see(page, `${room}-${name}`, 1300)
        if (name === 'help') { await watch(page, room, ids, 'help', 4000, null, 2); await page.keyboard.press('Escape'); if (await byId(page, `${ids}-demo-skip`).isVisible().catch(() => false)) await tap(page, `${ids}-demo-skip`) } else await page.keyboard.press('Escape')
        await page.waitForTimeout(900)
      }
    }
    if (parts.includes('run')) {
      if (await byId(page, `${ids}-mic`).count()) {
        await tap(page, `${ids}-mic`)
        await watch(page, room, ids, 'run', 75000, `[data-testid="${ids}-result"], [data-testid="${ids}-result-view"]`, 14)
        await kit.see(page, `${room}-result`, 1500)
      } else kit.log.push(`${room}: no mic`)
    }
    await ctx.close()
  })
  const mine = Object.fromEntries(Object.entries(kit.states).filter(([k]) => k.startsWith(`${room}-`)))
  writeFileSync(`${outDir}/sweep-${lang}-${room}.json`, JSON.stringify(mine, null, 1))
  console.log(`${room}: ${((Date.now() - began) / 1000).toFixed(0)} s, ${Object.keys(mine).length} states`)
}
await Promise.all(rooms.split(',').map(one))
console.log(kit.log.join('\n'))
await kit.browser.close()
