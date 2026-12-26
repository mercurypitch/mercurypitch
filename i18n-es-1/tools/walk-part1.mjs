// walk-part1.mjs <baseUrl> <outDir> <lang> [width]: the screens of Spanish part 1
// (the alley, the welcome screens, Keep, First note, the picker, every
// exercise's bar, the shell's titles), shot and swept. sweep-<lang>.json holds
// what every text did, for compare-walk.mjs.
import { writeFileSync } from 'node:fs'
import { byId, dock, phone, sweep, tap } from './lang-kit.mjs'
const [base, outDir, lang, width = '390', only = ''] = process.argv.slice(2)
const kit = await phone({ base, outDir, lang, width: Number(width), height: Number(width) < 375 ? 568 : 844 })
const DONE = { 'mp:native-onboarding': 'done' }
const DEMOS = Object.fromEntries(['mp_long_note', 'mp_echo', 'mp_first_note', 'mp_harmony', 'mp_home_note', 'mp_leap', 'mp_lip', 'mp_ng'].map((k) => [`${k}_demo_seen`, 'true']))
const wants = (name) => only === '' || only.split(',').includes(name)
const step = async (name, run) => {
  if (!wants(name)) return
  const began = Date.now(), had = new Set(Object.keys(kit.states))
  await kit.step(name, run)
  // Kept after every step, so a walk that is stopped loses nothing. Steps run
  // beside each other: a file holds what was new when its step ended.
  const fresh = Object.fromEntries(Object.entries(kit.states).filter(([k]) => !had.has(k)))
  writeFileSync(`${outDir}/sweep-${lang}-${name}.json`, JSON.stringify(fresh, null, 1))
  console.log(`${name}: ${((Date.now() - began) / 1000).toFixed(0)} s, ${Object.keys(fresh).length} states`)
}
const back = (page) => tap(page, 'shell-pushed-back')

const jobs = [
  () => step('alley', async () => {
    const { ctx, page } = await kit.open({ wait: 5000 })
    await kit.see(page, 'alley-1-first-visit', 1500)
    await ctx.close()
    const two = await kit.open({ storage: DONE, wait: 4000 })
    await kit.see(two.page, 'alley-2-return')
    for (const door of ['sing', 'karaoke', 'ear', 'piano', 'guitar']) {
      await byId(two.page, `alley-door-${door}`).click({ force: true, timeout: 5000 })
      await two.page.waitForTimeout(1200)
      await kit.see(two.page, `alley-3-door-${door}`, 300)
    }
    await two.ctx.close()
  }),
  () => step('welcome', async () => {
    const { ctx, page } = await kit.open()
    await dock(page, 1, 6000)
    await kit.see(page, 'welcome-01-ask')
    await tap(page, 'onboarding-mic')
    await byId(page, 'onboarding-find-range').waitFor({ timeout: 25000 })
    await page.waitForTimeout(1500)
    await kit.see(page, 'welcome-02-note-named')
    await page.waitForFunction(() => { for (let a = document.querySelector('[data-testid="onboarding-not-now"]'); a; a = a.parentElement) if (a.inert) return false; return true }, null, { timeout: 15000 }).catch(() => kit.log.push('Not now inert'))
    await page.evaluate(() => document.querySelector('[data-testid="onboarding-not-now"]').click())
    await page.locator('[role="alertdialog"]').waitFor()
    await kit.see(page, 'welcome-03-skip-ask')
    await tap(page, 'confirm-cancel')
    await page.waitForTimeout(1200)
    await tap(page, 'onboarding-find-range')
    await page.waitForTimeout(2500)
    await kit.see(page, 'welcome-04-range-ask')
    await tap(page, 'onboarding-mic')
    await page.waitForTimeout(16000)
    await kit.see(page, 'welcome-05-range-one-note')
    await ctx.close()
  }),
  () => step('line', async () => {
    const { ctx, page } = await kit.open()
    await dock(page, 1, 5000)
    await tap(page, 'onboarding-mic')
    await byId(page, 'onboarding-skip').waitFor({ timeout: 25000 })
    await tap(page, 'onboarding-skip')
    await byId(page, 'account-offer').waitFor({ timeout: 15000 }).then(async () => {
      await kit.see(page, 'welcome-06-keep-no-range', 1500)
      await tap(page, 'keep-not-now')
    }).catch(() => kit.log.push('no Keep sheet after Skip'))
    await byId(page, 'onboarding-sung-line').waitFor({ timeout: 20000 })
    await page.waitForTimeout(2500)
    await kit.see(page, 'welcome-07-line-ask')
    await tap(page, 'onboarding-mic')
    await page.waitForTimeout(3500)
    await kit.see(page, 'welcome-08-mercs-turn', 0)
    await byId(page, 'onboarding-sung-again').waitFor({ timeout: 40000 }).catch(() => kit.log.push('no Again after the line'))
    await page.waitForTimeout(1500)
    await kit.see(page, 'welcome-09-line-result')
    await ctx.close()
  }),
  () => step('refused', async () => {
    const { ctx, page } = await kit.open({ mic: false })
    await dock(page, 1, 5000)
    await tap(page, 'onboarding-mic')
    await byId(page, 'onboarding-without-mic').waitFor({ timeout: 20000 })
    await page.waitForTimeout(1500)
    await kit.see(page, 'welcome-10-mic-refused')
    await ctx.close()
  }),
  () => step('reveal', async () => {
    const kept = JSON.stringify([{ id: 'kept-before', summary: { lowMidi: 40, highMidi: 67, semitones: 27, accuracy: null, steadiness: null }, twin: 'Paul Robeson', source: 'onboarding', takenAt: '2026-10-18T09:00:00.000Z', madeBy: 'anonymous' }])
    const { ctx, page } = await kit.open({ storage: { 'mercurypitch.voiceprints.v1': kept } })
    await dock(page, 1, 5000)
    await tap(page, 'onboarding-mic')
    await byId(page, 'onboarding-see-saved').waitFor({ timeout: 25000 })
    await page.waitForTimeout(1500)
    await kit.see(page, 'welcome-11-note-range-kept')
    await tap(page, 'onboarding-see-saved')
    await page.waitForTimeout(6000)
    await kit.see(page, 'welcome-12-reveal')
    await tap(page, 'onboarding-continue')
    await byId(page, 'account-offer').waitFor({ timeout: 15000 })
    await kit.see(page, 'welcome-13-keep', 2000)
    await ctx.close()
  }),
  () => step('first-note', async () => {
    const { ctx, page } = await kit.open({ storage: DONE })
    await dock(page, 1)
    await kit.see(page, 'sing-1-room')
    await tap(page, 'sing-exercise-browse')
    await page.waitForTimeout(1500)
    await kit.see(page, 'sing-2-picker-top')
    await page.locator('[data-testid="sing-exercise-card"][data-exercise="first-note-stage"]').scrollIntoViewIfNeeded()
    await kit.see(page, 'sing-3-picker-lower')
    await page.locator('[data-testid="sing-exercise-card"][data-exercise="first-note-stage"]').click({ force: true })
    // A first visit plays the demo at once: a shot for each tooltip it shows.
    await byId(page, 'first-note-demo').waitFor({ timeout: 20000 })
    let last = '', n = 0
    for (const until = Date.now() + 45000; Date.now() < until;) {
      if (await byId(page, 'first-note-demo-end').isVisible().catch(() => false)) break
      const tip = await byId(page, 'first-note-demo-tip').textContent({ timeout: 500 }).catch(() => '')
      if (tip && tip !== last) { last = tip; n += 1; await page.waitForTimeout(500); await page.screenshot({ path: `${outDir}/fn-02-demo-${n}.png` }); kit.states[`fn-02-demo-${n}`] = await page.evaluate(sweep) }
      await page.waitForTimeout(250)
    }
    await byId(page, 'first-note-demo-end').waitFor({ timeout: 40000 }).catch(() => kit.log.push('no end card'))
    await kit.see(page, 'fn-03-demo-end')
    await ctx.close()
  }),
  () => step('first-note-run', async () => {
    const { ctx, page } = await kit.open({ storage: { ...DONE, ...DEMOS } })
    await dock(page, 1)
    await tap(page, 'sing-exercise-browse')
    await page.waitForTimeout(1200)
    await page.locator('[data-testid="sing-exercise-card"][data-exercise="first-note-stage"]').click({ force: true })
    await byId(page, 'first-note-mic').waitFor({ timeout: 20000 })
    await page.waitForTimeout(3500)
    await kit.see(page, 'fn-04-room')
    await tap(page, 'first-note-level')
    await kit.see(page, 'fn-05-level', 1200)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(800)
    await tap(page, 'first-note-songs')
    await byId(page, 'first-note-songs-sheet').waitFor()
    await kit.see(page, 'fn-06-songs', 1500)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(800)
    await tap(page, 'first-note-help')
    await page.waitForTimeout(1500)
    if (await byId(page, 'first-note-help-sheet').count()) {
      await kit.see(page, 'fn-07-help', 300)
      await byId(page, 'first-note-help-few').scrollIntoViewIfNeeded()
      await kit.see(page, 'fn-08-help-end', 500)
      await page.keyboard.press('Escape')
    } else kit.log.push('the ? opened no help sheet')
    await page.waitForTimeout(800)
    await tap(page, 'first-note-mic')
    let said = '', shots = 0
    for (const until = Date.now() + 150000; Date.now() < until;) {
      if (await byId(page, 'first-note-result').isVisible().catch(() => false)) break
      const now = await page.evaluate(() => ['chip', 'bubble'].map((k) => document.querySelector(`[data-testid="first-note-${k}"]`)?.textContent ?? '').join('|'))
      const kind = now.replace(/\d+/gu, '#')
      if (kind !== said && now !== '|') { said = kind; shots += 1; if (shots <= 14) { await page.waitForTimeout(350); await page.screenshot({ path: `${outDir}/fn-09-run-${String(shots).padStart(2, '0')}.png` }); kit.states[`fn-09-run-${String(shots).padStart(2, '0')}`] = await page.evaluate(sweep) } }
      await page.waitForTimeout(250)
    }
    await byId(page, 'first-note-result').waitFor({ timeout: 5000 }).catch(() => kit.log.push('no result'))
    await kit.see(page, 'fn-10-result', 1500)
    await ctx.close()
  }),
  () => step('bars-1', async () => {
    for (const id of ['long-note-lantern', 'echo-stars', 'lip-roll-bay', 'ng-slides-bridge']) {
      const { ctx, page } = await kit.open({ storage: { ...DONE, ...DEMOS, mp_last_exercise: id } })
      await dock(page, 1, 1500)
      await kit.see(page, `bar-pill-${id}`, 0)
      await tap(page, 'sing-exercise-door')
      await page.waitForTimeout(1200)
      // The bar's own pill carries data-exercise too, under the sheet.
      await page.locator(`[data-testid="sing-exercise-card"][data-exercise="${id}"]`).click({ force: true })
      await page.waitForTimeout(3500)
      await kit.see(page, `bar-${id}`)
      await ctx.close()
    }
  }),
  () => step('bars-2', async () => {
    for (const id of ['home-note-lighthouse', 'leap-cliffs', 'harmony-lake', 'warm-up-path']) {
      const { ctx, page } = await kit.open({ storage: { ...DONE, ...DEMOS, mp_last_exercise: id } })
      await dock(page, 1, 1500)
      await kit.see(page, `bar-pill-${id}`, 0)
      await tap(page, 'sing-exercise-door')
      await page.waitForTimeout(1200)
      // The bar's own pill carries data-exercise too, under the sheet.
      await page.locator(`[data-testid="sing-exercise-card"][data-exercise="${id}"]`).click({ force: true })
      await page.waitForTimeout(3500)
      await kit.see(page, `bar-${id}`)
      await ctx.close()
    }
  }),
  () => step('shell', async () => {
    const { ctx, page } = await kit.open({ storage: { ...DONE, ...DEMOS } })
    for (const [i, tab] of ['rooms', 'sing', 'ear', 'progress', 'more'].entries()) {
      await dock(page, i, 1800)
      await kit.see(page, `shell-tab-${i}-${tab}`, 300)
      if (tab === 'more') await page.keyboard.press('Escape')
    }
    await ctx.close()
  }),
  () => step('settings', async () => {
    const { ctx, page } = await kit.open({ storage: { ...DONE, ...DEMOS, 'mp:portableConsole:onScreen': '0' } })
    await dock(page, 4, 1500)
    await page.locator('.mp-more-row').filter({ has: page.locator('.mp-more-row__name') }).last().waitFor()
    const rows = await page.locator('.mp-more-row__name').allTextContents()
    kit.log.push(`more rows: ${rows.join(' | ')}`)
    const settings = page.locator('[data-more-item="settings"]').first()
    await settings.click({ force: true })
    await byId(page, 'settings-screen').waitFor({ timeout: 10000 })
    await kit.see(page, 'settings-1-list', 1200)
    // Each row by its place on the list, back on the list before the next.
    const rowsOf = () => page.locator('[data-testid="settings-screen"] button')
    const count = await rowsOf().count()
    for (let i = 0; i < count; i += 1) {
      const row = rowsOf().nth(i)
      if (!(await row.isVisible().catch(() => false))) { kit.log.push(`settings row ${i} is not there`); continue }
      const label = ((await row.textContent({ timeout: 1500 }).catch(() => '')) ?? '').slice(0, 60)
      if (/delete|borrar|sign out|cerrar|elimina|esci|supprim|déconn|lösch|abmeld/iu.test(label)) continue
      await row.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {})
      const depth = await page.locator('[data-testid="shell-pushed"]').count()
      await row.click({ force: true, timeout: 1500 }).catch(() => {})
      await page.waitForTimeout(800)
      const tag = String(i).padStart(2, '0')
      if ((await page.locator('[data-testid="shell-pushed"]').count()) > depth || !(await byId(page, 'settings-screen').isVisible().catch(() => false))) {
        await kit.see(page, `settings-2-${tag}`, 200)
        kit.log.push(`settings-2-${tag}: ${label}`)
        await page.locator('[data-testid="shell-pushed-back"]').last().click({ force: true, timeout: 2000 }).catch(() => kit.log.push(`no way back from ${label}`))
        await page.waitForTimeout(700)
      } else if (await byId(page, 'account-offer').count()) {
        await kit.see(page, 'settings-3-keep', 700)
        await tap(page, 'keep-not-now')
        await page.waitForTimeout(700)
      } else if (await page.locator('[role="dialog"], [role="alertdialog"]').count()) {
        await kit.see(page, `settings-4-sheet-${tag}`, 400)
        kit.log.push(`settings-4-sheet-${tag}: ${label}`)
        await page.keyboard.press('Escape')
        await page.waitForTimeout(600)
      }
    }
    await ctx.close()
  }),
]
// Two at a time: each is its own page, and most of a walk is waiting.
let at = 0
const worker = async () => { while (at < jobs.length) { const job = jobs[at]; at += 1; await job() } }
await Promise.all([worker(), worker(), worker()])
await kit.browser.close()
kit.log.push(`refused hosts: ${[...kit.blocked].map(([h, n]) => `${h} (${n})`).join(', ') || 'none'}`)
console.log(kit.log.join('\n'))
