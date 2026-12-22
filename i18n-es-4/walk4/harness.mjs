// harness.mjs: the builders' own walking scripts, opened in the language and at
// the width the environment names (WALK_LANG, WALK_WIDTH), with every picture's
// text swept (lang-kit's sweep) into sweep-<lang>-<script>.json for
// compare-walk.mjs. Every host but 127.0.0.1 is refused. One copy for all four
// scripts, which were written against one like it.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { sweep } from '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/lang-kit.mjs'
const require = createRequire('/home/user/wt/base/package.json')
const { chromium } = require('@playwright/test')
export const EXE = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
const WAV = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/a3.wav'
export const LANG = process.env.WALK_LANG ?? 'es'
export const WIDTH = Number(process.env.WALK_WIDTH ?? 390)
export const HEIGHT = WIDTH < 375 ? 568 : 844
export const blocked = new Map()
export const log = []
const states = {}
const [, script, , outDir] = process.argv
const tag = `${basename(script, '.mjs').replace(/^shots-/u, '')}${process.env.ONLY ? `-${process.env.ONLY.split(',')[0]}` : ''}`
export async function launch() {
  const browser = await chromium.launch({
    executablePath: EXE,
    args: ['--disable-webgl', '--disable-3d-apis', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${WAV}`, '--autoplay-policy=no-user-gesture-required', '--font-render-hinting=none'],
  })
  const close = browser.close.bind(browser)
  browser.close = async () => {
    writeFileSync(`${outDir}/sweep-${LANG}-${tag}.json`, JSON.stringify(states, null, 1))
    writeFileSync(`${outDir}/log-${LANG}-${tag}.txt`, `${log.join('\n')}\nrefused ${JSON.stringify([...blocked])}\n`)
    await close()
  }
  return browser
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
export const HIDE = `[data-testid="portable-console-handle"]{display:none!important}
*{caret-color:transparent!important}`
export async function context(browser, { mic = true, storage = {}, now } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 2, reducedMotion: 'reduce', colorScheme: 'dark',
    locale: 'en-US', timezoneId: 'UTC', permissions: mic ? ['microphone'] : [],
  })
  await ctx.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1') return route.continue()
    blocked.set(url.host, (blocked.get(url.host) ?? 0) + 1)
    return route.abort()
  })
  await ctx.routeWebSocket(/.*/u, (ws) => new URL(ws.url()).hostname === '127.0.0.1' ? ws.connectToServer() : ws.close({ code: 1008, reason: 'refused' }))
  await ctx.addInitScript(seeded)
  if (now !== undefined) {
    await ctx.addInitScript((t) => {
      const RealDate = Date
      const offset = t - RealDate.now()
      Date = class extends RealDate {
        constructor(...args) { if (args.length === 0) super(RealDate.now() + offset); else super(...args) }
        static now() { return RealDate.now() + offset }
      }
    }, now)
  }
  await ctx.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value)
  }, { mp_language: LANG, ...storage })
  // The test build's own console button would lie over the dock at 320 px.
  await ctx.addInitScript((css) => { addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s) }) }, HIDE)
  const page = await ctx.newPage()
  page.on('pageerror', (error) => log.push(`pageerror: ${error.message}`))
  const picture = page.screenshot.bind(page)
  page.screenshot = async (options = {}) => {
    const shot = await picture(options)
    if (options.path) states[basename(options.path, '.png')] = await page.evaluate(sweep)
    return shot
  }
  return { ctx, page }
}
export async function settle(page, ms = 1000) {
  await page.waitForTimeout(ms)
  await page.locator('[data-testid="notice-pill"]').waitFor({ state: 'detached', timeout: 15000 }).catch(() => log.push('notice pill still up'))
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
}
