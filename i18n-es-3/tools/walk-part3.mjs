// walk-part3.mjs <baseUrl> <outDir> <lang> [width] [steps]: the screens of Spanish
// part 3 (the Sing room, the microphone's wizard, Settings' own screens, the
// account signed out and in, signing in, devices, blocked singers, song sync,
// the reset page), shot and swept. sweep-<lang>-<step>.json holds what every
// text did, for compare-walk.mjs. Signed-in screens are answered inside the
// browser by the stub below; nothing leaves this machine.
import { writeFileSync } from 'node:fs'
import { byId, dock, phone, sweep, tap } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const [base, outDir, lang, width = '390', only = ''] = process.argv.slice(2)
const W = Number(width)
const kit = await phone({ base, outDir, lang, width: W, height: W < 375 ? 568 : 844 })
const DONE = { 'mp:native-onboarding': 'done' }
const PRINT = JSON.stringify([{ id: 'vp-1', summary: { lowMidi: 45, highMidi: 69 }, twin: 'Frank Sinatra', source: 'range', takenAt: '2026-12-01T10:00:00.000Z', madeBy: 'anonymous' }])
const wants = (name) => only === '' || only.split(',').includes(name)
const step = async (name, run) => {
  if (!wants(name)) return
  const began = Date.now(), had = new Set(Object.keys(kit.states))
  await kit.step(name, run)
  const fresh = Object.fromEntries(Object.entries(kit.states).filter(([k]) => !had.has(k)))
  writeFileSync(`${outDir}/sweep-${lang}-${name}.json`, JSON.stringify(fresh, null, 1))
  console.log(`${name}: ${((Date.now() - began) / 1000).toFixed(0)} s, ${Object.keys(fresh).length} states`)
}
const DAY = 86_400_000
const ago = (days) => new Date(Date.now() - days * DAY).toISOString()
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/u, '')
const session = (provider) => ({
  'mp:userId': 'acc-1',
  'mp:authToken': `${b64({ alg: 'none' })}.${b64({ sub: 'acc-1', provider, iat: Date.now() / 1000 - 3600, exp: Date.now() / 1000 + 25 * 86400 })}.x`,
})
/** The app's API as `state` says, inside the browser: every path it does not know is a 404, and logged. */
async function api(ctx, state = {}) {
  await ctx.route((url) => /^https:\/\/api[a-z-]*\.mercurypitch\.com\//u.test(url.href), async (route) => {
    const request = route.request(), url = new URL(request.url())
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' }
    const send = (body, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(body) })
    if (request.method() === 'OPTIONS') return send({})
    if (state.offline) return route.abort()
    const email = state.email ?? 'alexandra.lopez@example.test'
    const user = { id: 'acc-1', createdAt: ago(200), updatedAt: ago(1), authProvider: state.provider ?? 'google', email, emailVerified: state.verified ?? true, lastLoginAt: ago(1), isTestAccount: false, testAccountExpiresAt: null, newsletterOptIn: false }
    const profile = { id: 'acc-1', displayName: 'Alex', leaderboardOptIn: false }
    if (url.pathname === '/api/auth/me') return send({ user, profile })
    if (url.pathname === '/api/auth/2fa/status') return send({ enabled: state.twofa ?? false, recoveryCodesLeft: 8, backupCodesRemaining: 8 })
    if (url.pathname === '/api/auth/sessions') {
      if (state.sessions === 'fail') return send({ error: 'no' }, 500)
      const one = (id, label, days, current = false) => ({ id, provider: 'google', label, ip: null, createdAt: ago(90), lastSeenAt: ago(days), current })
      return send({ sessions: [one('s1', 'Safari on iPhone', 0, true), one('s2', 'Chrome on Mac', 1), one('s3', 'Firefox on Windows', 6), one('s4', 'Safari on iPad', 33), one('s5', 'Chrome on Android', 95), one('s6', 'Unknown device', 2), one('s7', 'Samsung Internet on Android', 4), one('s8', 'Linux', 40)].filter((s) => !(state.ended ?? []).includes(s.id)) })
    }
    if (url.pathname.startsWith('/api/auth/sessions/')) { state.ended = [...(state.ended ?? []), url.pathname.split('/').pop()]; return send({ ok: true }) }
    if (url.pathname === '/api/blocks') {
      if (state.blocks === 'fail') return send({ error: 'no' }, 500)
      const row = (id, displayName, days) => ({ userId: id, displayName, createdAt: ago(days) })
      return send({ blocks: state.blocks === 'none' ? [] : [row('u1', 'Marina', 0), row('u2', 'El Cantante de la Ducha', 1), row('u3', 'Noa', 12), { userId: 'u4', displayName: 'Tomas', createdAt: '' }] })
    }
    if (url.pathname.startsWith('/api/blocks/')) return state.unblock === 'fail' ? send({ error: 'no' }, 500) : send({ ok: true })
    if (url.pathname === '/api/userProfiles/acc-1') return send(profile)
    kit.log.push(`404 ${request.method()} ${url.pathname}`)
    return send({ error: 'not here' }, 404)
  })
}
const open = async ({ state = null, ...rest } = {}) => {
  // The kit opens the page itself, so a stub is set on a first, blank visit's context.
  const opened = await kit.open({ ...rest, storage: { ...DONE, ...(rest.storage ?? {}) }, wait: state ? 0 : 2500 })
  if (state) {
    await api(opened.ctx, state)
    await opened.page.reload()
    await opened.page.waitForTimeout(3000)
  }
  return opened
}
const top = (page) => page.locator('.mp-pushed').last()
const scroller = (page) => top(page).locator('.mp-pushed__body').first()
const row = (page, id) => top(page).locator(`[data-settings-row="${id}"]`).first()
const inTop = (page, id) => top(page).locator(`[data-testid="${id}"]`).first()
const push = async (page, id, ms = 1500) => { const r = row(page, id); await r.scrollIntoViewIfNeeded(); await r.click({ force: true }); await page.waitForTimeout(ms) }
const back = async (page) => { await page.locator('[data-testid="shell-pushed-back"]').last().click({ force: true }); await page.waitForTimeout(900) }
/** The screen on top, a screenful at a time, to its end. */
async function whole(page, name) {
  await kit.see(page, name)
  for (let i = 2; i < 9; i += 1) {
    const moved = await scroller(page).evaluate((el) => { const was = el.scrollTop; el.scrollTop += Math.floor(el.clientHeight * 0.85); return el.scrollTop - was }).catch(() => 0)
    if (moved < 6) break
    await kit.see(page, `${name}-${i}`, 250)
  }
  await scroller(page).evaluate((el) => { el.scrollTop = 0 }).catch(() => {})
  await page.waitForTimeout(250)
}
async function more(page) {
  // The test build's console button lies over More at 320 px wide, so the press goes to More itself.
  await page.locator('[data-testid="shell-dock"] [data-rail-item="more"]').first().dispatchEvent('click')
  await page.waitForTimeout(1200)
}
async function moreItem(page, id) {
  await more(page)
  await page.locator(`[data-more-item="${id}"]`).first().click({ force: true })
  await page.waitForTimeout(1500)
}
const sing = async (page) => { await dock(page, 1, 2200) }
async function goLive(page, seconds = 5) {
  await tap(page, 'sing-capsule')
  await page.waitForTimeout(1300)
  if (await byId(page, 'sing-priming-continue').isVisible().catch(() => false)) await tap(page, 'sing-priming-continue')
  await page.waitForTimeout(seconds * 1000)
}
const escape = async (page) => { await page.keyboard.press('Escape'); await page.waitForTimeout(1000) }
/** The sheet on top, a screenful at a time. */
async function sheet(page, name) {
  await kit.see(page, name)
  for (let i = 2; i < 7; i += 1) {
    const moved = await page.evaluate(() => {
      const dialog = [...document.querySelectorAll('[role="dialog"]')].pop()
      const el = [dialog, ...(dialog?.querySelectorAll('*') ?? [])].find((e) => e && e.scrollHeight > e.clientHeight + 6 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY))
      if (!el) return 0
      const was = el.scrollTop; el.scrollTop += Math.floor(el.clientHeight * 0.8); return el.scrollTop - was
    })
    if (moved < 6) break
    await kit.see(page, `${name}-${i}`, 250)
  }
}
/** The notice over the page: swept as it stands, since settle waits it out. */
async function notice(page, name) {
  await page.locator('[data-testid="notice-pill"]').first().waitFor({ state: 'visible', timeout: 8000 })
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${outDir}/${name}.png` })
  kit.states[name] = await page.evaluate(sweep)
}
async function pickMelody(page) {
  await tap(page, 'shell-room-gear')
  await page.waitForTimeout(1200)
  await tap(page, 'sing-options-song')
  await page.waitForTimeout(1600)
  await sheet(page, 'sing-library')
  await page.locator('li, button').filter({ hasText: /C (Major Scale|mayor|major)|\(C4\)/iu }).first().click({ force: true })
  await page.waitForTimeout(2000)
  await escape(page)
}

const jobs = [
  () => step('sing-refused', async () => {
    const { ctx, page } = await open({ mic: false })
    await sing(page)
    await kit.see(page, 'sing-rest')
    await tap(page, 'sing-capsule')
    await kit.see(page, 'sing-priming', 1200)
    await tap(page, 'sing-priming-continue')
    await kit.see(page, 'sing-denied', 2500)
    await ctx.close()
  }),
  () => step('sing-run', async () => {
    const { ctx, page } = await open()
    await sing(page)
    await goLive(page, 6)
    await kit.see(page, 'sing-live')
    await tap(page, 'shell-room-gear')
    await page.waitForTimeout(1200)
    await sheet(page, 'sing-options-live')
    await escape(page)
    await page.locator('[data-testid="shell-transport"] .mp-transport__btn:not(.mp-transport__btn--primary)').first().click({ force: true })
    await kit.see(page, 'sing-take', 2200)
    await tap(page, 'sing-take-keep')
    await byId(page, 'sing-take-sheet').waitFor({ state: 'detached', timeout: 10000 }).catch(() => kit.log.push('take sheet still up'))
    await kit.see(page, 'sing-kept', 1500)
    await escape(page)
    await byId(page, 'sing-note-chip').dispatchEvent('click')
    await kit.see(page, 'sing-takes', 1400)
    await ctx.close()
  }),
  () => step('sing-sheets', async () => {
    const { ctx, page } = await open()
    await sing(page)
    await tap(page, 'shell-room-gear')
    await page.waitForTimeout(1200)
    await sheet(page, 'sing-options')
    await escape(page)
    await pickMelody(page)
    if (await byId(page, 'sing-song-chip').isVisible().catch(() => false)) {
      await kit.see(page, 'sing-melody')
      await tap(page, 'sing-song-chip')
      await page.waitForTimeout(1200)
      await sheet(page, 'sing-song')
      await escape(page)
    } else kit.log.push('no song chip after picking a melody')
    await tap(page, 'shell-room-chip')
    await page.waitForTimeout(1500)
    await sheet(page, 'sing-rooms')
    await ctx.close()
  }),
  () => step('sing-chip', async () => {
    const { ctx, page } = await open()
    await sing(page)
    await goLive(page, 4)
    await tap(page, 'sing-state-chip')
    await kit.see(page, 'sing-muted', 1300)
    await tap(page, 'sing-state-chip')
    await page.waitForTimeout(1300)
    await page.locator('[data-testid="shell-transport"] .mp-transport__btn--primary').first().click({ force: true })
    await kit.see(page, 'sing-paused', 1300)
    await ctx.close()
  }),
  () => step('sing-notices', async () => {
    const { ctx, page } = await open()
    await sing(page)
    await pickMelody(page)
    await goLive(page, 3)
    await tap(page, 'sing-state-chip')
    await notice(page, 'sing-nudge').catch(() => kit.log.push('no nudge'))
    await ctx.close()
    const two = await open()
    await sing(two.page)
    await goLive(two.page, 3)
    await tap(two.page, 'shell-room-gear')
    await two.page.waitForTimeout(1300)
    await two.page.locator('section:has([data-testid="sing-options-mic-arrival"]) button').filter({ hasText: /^(Run|Empezar|Calibrar|Medir|Starten)$/u }).first().click({ force: true, timeout: 4000 }).catch(async () => {
      kit.log.push(`calibrate button not found among: ${(await two.page.locator('section:has([data-testid="sing-options-mic-arrival"]) button').allTextContents()).join(' | ')}`)
    })
    await notice(two.page, 'sing-calibrating').catch(() => kit.log.push('no calibrating notice'))
    await two.page.waitForTimeout(3500)
    await notice(two.page, 'sing-calibrated').catch(() => kit.log.push('no calibrated notice'))
    await two.ctx.close()
  }),
  () => step('wizard', async () => {
    const { ctx, page } = await open({ storage: { pitchperfect_mic_latency: '{"default":42}' } })
    await moreItem(page, 'settings')
    await push(page, 'microphone')
    await tap(page, 'latency-measure')
    await kit.see(page, 'wizard-1', 1500)
    const buttons = page.locator('[role="dialog"] [role="group"] button').filter({ hasText: /\p{L}{3}/u })
    kit.log.push(`wizard buttons: ${(await buttons.allTextContents()).join(' | ')}`)
    await buttons.first().click({ force: true })
    await kit.see(page, 'wizard-2-running', 1200)
    await kit.see(page, 'wizard-3-done', 9000)
    kit.log.push(`wizard buttons after: ${(await buttons.allTextContents()).join(' | ')}`)
    await buttons.nth(1).click({ force: true, timeout: 3000 }).catch(() => kit.log.push('no second wizard button'))
    await notice(page, 'wizard-4-cleared').catch(() => kit.log.push('no cleared notice'))
    await ctx.close()
  }),
  () => step('microphone', async () => {
    const { ctx, page } = await open()
    await moreItem(page, 'settings')
    await whole(page, 'set-list')
    await push(page, 'microphone')
    await whole(page, 'set-mic-closed')
    await inTop(page, 'mic-check-start').click({ force: true })
    await kit.see(page, 'set-mic-live', 2200)
    await push(page, 'mic-room-noise')
    await whole(page, 'set-noise')
    await ctx.close()
    const two = await open({ mic: false })
    await moreItem(two.page, 'settings')
    await push(two.page, 'microphone')
    await inTop(two.page, 'mic-check-start').click({ force: true }).catch(() => kit.log.push('no check button when refused'))
    await kit.see(two.page, 'set-mic-refused', 2200)
    await two.ctx.close()
  }),
  () => step('storage', async () => {
    const { ctx, page } = await open({ storage: { 'mercurypitch.voiceprints.v1': PRINT } })
    await moreItem(page, 'settings')
    await push(page, 'storage')
    await whole(page, 'set-storage')
    const clears = top(page).locator('button')
    for (const [index, name] of [[1, 'set-storage-clear-takes'], [2, 'set-storage-clear-prints']]) {
      const button = clears.nth(index)
      if (await button.isDisabled().catch(() => true)) { kit.log.push(`${name}: its button is disabled`); continue }
      await button.scrollIntoViewIfNeeded()
      await button.click({ force: true })
      await kit.see(page, name, 1200)
      await escape(page)
    }
    await push(page, 'start-fresh', 1000)
    await kit.see(page, 'set-storage-fresh')
    await ctx.close()
  }),
  () => step('phone-and-look', async () => {
    const { ctx, page } = await open()
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write', 'microphone'], { origin: new URL(base).origin })
    await moreItem(page, 'settings')
    await push(page, 'this-phone')
    await whole(page, 'set-phone')
    await inTop(page, 'phone-copy').scrollIntoViewIfNeeded()
    await inTop(page, 'phone-copy').click({ force: true })
    await page.waitForTimeout(350)
    await page.screenshot({ path: `${outDir}/set-phone-copied.png` })
    kit.states['set-phone-copied'] = await page.evaluate(sweep)
    kit.log.push(`copied: ${(await page.evaluate(() => navigator.clipboard.readText())).slice(0, 400).replace(/\n/gu, ' / ')}`)
    await back(page)
    await push(page, 'appearance')
    await whole(page, 'set-look')
    await back(page)
    await push(page, 'language')
    await whole(page, 'set-language')
    await back(page)
    await push(page, 'rooms-karaoke')
    await whole(page, 'set-karaoke')
    await back(page)
    await push(page, 'about')
    await whole(page, 'set-about')
    await push(page, 'about-licenses', 2500)
    await kit.see(page, 'set-licenses')
    const ids = await top(page).locator('[data-settings-row]').evaluateAll((rows) => rows.map((r) => r.getAttribute('data-settings-row')))
    const song = ids.find((id) => id?.startsWith('song:'))
    if (song) { await push(page, song); await whole(page, 'set-license-song'); await back(page) } else kit.log.push('no song entry')
    await scroller(page).evaluate((el) => { el.scrollTop = el.scrollHeight })
    await kit.see(page, 'set-licenses-end', 500)
    await ctx.close()
  }),
  () => step('signing-in', async () => {
    const { ctx, page } = await open()
    await more(page)
    await kit.see(page, 'more-signed-out')
    await escape(page)
    await moreItem(page, 'account')
    await whole(page, 'acc-signed-out')
    await tap(page, 'account-sign-in')
    await kit.see(page, 'in-methods', 1300)
    await tap(page, 'signin-email')
    await kit.see(page, 'in-email', 900)
    await byId(page, 'signin-email-input').fill('singer@example.test')
    await tap(page, 'signin-send-code')
    await kit.see(page, 'in-email-offline', 2600)
    await tap(page, 'signin-back')
    await page.waitForTimeout(700)
    await tap(page, 'signin-use-password')
    await kit.see(page, 'in-password', 900)
    await byId(page, 'signin-password-email').fill('singer@example.test')
    await byId(page, 'signin-password-input').fill('correct horse battery')
    await tap(page, 'signin-password-submit')
    await kit.see(page, 'in-password-offline', 2600)
    await ctx.close()
  }),
  () => step('account', async () => {
    const state = { provider: 'google' }
    const { ctx, page } = await open({ state, storage: session('google') })
    await more(page)
    await kit.see(page, 'more-signed-in')
    await escape(page)
    await moreItem(page, 'account')
    await whole(page, 'acc-google')
    for (const id of ['account-name', 'devices', 'blocked-singers']) {
      if (await row(page, id).count() === 0) { kit.log.push(`no row ${id}`); continue }
      await push(page, id, 1800)
      await whole(page, `acc-${id}`)
      if (id === 'devices') {
        for (const gone of ['s2', 's6']) {
          await top(page).locator(`[data-device="${gone}"] button`).click({ force: true }).catch(() => kit.log.push(`no sign out for ${gone}`))
          await kit.see(page, `acc-devices-signed-out-${gone}`, 900)
          await page.waitForTimeout(5200)
        }
      }
      if (id === 'blocked-singers') {
        state.unblock = 'fail'
        await top(page).locator('[data-unblock]').first().click({ force: true }).catch(() => kit.log.push('no unblock button'))
        await kit.see(page, 'acc-blocked-unblock-failed', 1500)
      }
      await back(page)
    }
    for (const id of ['product-news', 'public-boards']) {
      if (await row(page, id).count() === 0) kit.log.push(`no row ${id}`)
    }
    await inTop(page, 'account-sign-out').scrollIntoViewIfNeeded()
    await inTop(page, 'account-sign-out').click({ force: true })
    await kit.see(page, 'acc-sign-out-ask', 1200)
    await ctx.close()
  }),
  () => step('account-states', async () => {
    const relay = { provider: 'apple', email: 'x7k2m9q4p8@privaterelay.appleid.com', twofa: true, sessions: 'fail', blocks: 'none' }
    const { ctx, page } = await open({ state: relay, storage: session('apple') })
    await moreItem(page, 'account')
    await whole(page, 'acc-apple')
    await push(page, 'devices', 1800)
    await whole(page, 'acc-devices-failed')
    await back(page)
    if (await row(page, 'blocked-singers').count()) { await push(page, 'blocked-singers', 1800); await whole(page, 'acc-blocked-none') }
    await ctx.close()
    const off = await open({ state: { offline: true }, storage: session('password') })
    await moreItem(off.page, 'account')
    await whole(off.page, 'acc-offline')
    await off.ctx.close()
    const gone = await open({ state: { provider: 'password', blocks: 'fail' }, storage: session('password') })
    await moreItem(gone.page, 'account')
    await whole(gone.page, 'acc-password')
    if (await row(gone.page, 'blocked-singers').count()) { await push(gone.page, 'blocked-singers', 1800); await whole(gone.page, 'acc-blocked-failed'); await back(gone.page) }
    await back(gone.page)
    await moreItem(gone.page, 'settings').catch(() => {})
    if (await row(gone.page, 'delete-account').count()) { await push(gone.page, 'delete-account', 1800); await whole(gone.page, 'acc-delete') } else kit.log.push('no delete-account row')
    await gone.ctx.close()
  }),
  () => step('links', async () => {
    const go = async (page, hash) => { await page.evaluate((to) => { location.hash = to }, hash); await page.waitForTimeout(2800) }
    for (const [name, hash, options] of [
      ['link-signed-out', '#/link:ABCD2345', {}],
      ['link-offline', '#/link:ABCD2345', { storage: session('password') }],
      ['reset-request', '/reset-password', {}],
      ['reset-ready', '/reset-password?token=abc123', {}],
      ['sync', '#/sync:ABCD2345', {}],
    ]) {
      const { ctx, page } = await open(options)
      await go(page, hash)
      await kit.see(page, name)
      if (name.startsWith('reset')) {
        if (name === 'reset-request') await byId(page, 'reset-email-input').fill('singer@example.test')
        else { await byId(page, 'reset-password-input').fill('newpass123'); await byId(page, 'reset-confirm-input').fill('newpass123') }
        await page.locator('[data-testid="reset-password-page"] button[type="submit"]').first().click({ force: true })
        await kit.see(page, `${name}-failed`, 2600)
      }
      await ctx.close()
    }
  }),
]
// Three at a time: each is its own page, and most of a walk is waiting.
let at = 0
const worker = async () => { while (at < jobs.length) { const job = jobs[at]; at += 1; await job() } }
await Promise.all([worker(), worker(), worker()])
await kit.browser.close()
kit.log.push(`refused hosts: ${[...kit.blocked].map(([h, n]) => `${h} (${n})`).join(', ') || 'none'}`)
console.log([...new Set(kit.log)].join('\n'))
