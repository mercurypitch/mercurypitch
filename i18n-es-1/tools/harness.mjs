// harness.mjs: a Chromium at 390 x 844 on a served bundle, every request and
// WebSocket to a host other than 127.0.0.1 refused and counted, a seeded Math.random, a fake
// microphone, and the console handle hidden. Shared by the shot scripts.
import { createRequire } from 'node:module'
const require = createRequire('/home/user/wt/i18n-es-1/package.json')
const { chromium } = require('@playwright/test')
export const EXE = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
const WAV = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/a3.wav'
export const blocked = new Map()
export const log = []
export async function launch() {
  return chromium.launch({
    executablePath: EXE,
    args: [
      '--disable-webgl', '--disable-3d-apis',
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-audio-capture=${WAV}`,
      '--autoplay-policy=no-user-gesture-required',
      '--font-render-hinting=none',
    ],
  })
}
function seeded() {
  let a = 0x2f6b1d3
  Math.random = () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const HIDE = `[data-testid="portable-console-handle"]{visibility:hidden!important}
*{caret-color:transparent!important}`
export async function context(browser, { mic = true, storage = {}, now } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
    colorScheme: 'dark',
    locale: 'en-US',
    timezoneId: 'UTC',
    permissions: mic ? ['microphone'] : [],
  })
  await ctx.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1') return route.continue()
    blocked.set(url.host, (blocked.get(url.host) ?? 0) + 1)
    return route.abort()
  })
  // A WebSocket is not a request a route sees: refused here, every one not
  // to 127.0.0.1, before it reaches a server (the sync dialog's room).
  await ctx.routeWebSocket(/.*/u, (ws) => {
    const url = new URL(ws.url())
    if (url.hostname === '127.0.0.1') return ws.connectToServer()
    blocked.set(`ws ${url.host}`, (blocked.get(`ws ${url.host}`) ?? 0) + 1)
    return ws.close({ code: 1008, reason: 'refused' })
  })
  await ctx.addInitScript(seeded)
  if (now !== undefined) {
    await ctx.addInitScript((t) => {
      const RealDate = Date
      const start = RealDate.now()
      const offset = t - start
      // eslint-disable-next-line no-global-assign
      Date = class extends RealDate {
        constructor(...args) { if (args.length === 0) super(RealDate.now() + offset); else super(...args) }
        static now() { return RealDate.now() + offset }
      }
    }, now)
  }
  await ctx.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value)
  }, storage)
  const page = await ctx.newPage()
  page.on('pageerror', (error) => log.push(`pageerror: ${error.message}`))
  return { ctx, page }
}
export async function settle(page, ms = 1000) {
  await page.waitForTimeout(ms)
  await page.locator('[data-testid="notice-pill"]').waitFor({ state: 'detached', timeout: 15000 }).catch(() => log.push('notice pill still up'))
  await page.addStyleTag({ content: HIDE })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
}
