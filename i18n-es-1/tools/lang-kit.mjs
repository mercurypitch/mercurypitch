// lang-kit.mjs: a phone on a served bundle in a chosen language, and a sweep of
// what its text does on the screen. Every host but 127.0.0.1 is refused.
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync } from 'node:fs'
const require = createRequire('/home/user/wt/base/package.json')
const { chromium } = require('@playwright/test')
const EXE = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
const TOOLS = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools'

export async function phone({ base, outDir, lang = 'es', width = 390, height = 844, wav = `${TOOLS}/a3.wav`, scale = 2, swap = process.env.SWAP ? JSON.parse(readFileSync(process.env.SWAP, 'utf8')) : null, init = null }) {
  mkdirSync(outDir, { recursive: true })
  const browser = await chromium.launch({
    executablePath: EXE,
    args: ['--disable-webgl', '--disable-3d-apis', '--use-fake-device-for-media-stream',
      `--use-file-for-fake-audio-capture=${wav}`, '--autoplay-policy=no-user-gesture-required', '--font-render-hinting=none'],
  })
  const blocked = new Map(); const log = []; const states = {}
  const swapped = async (route) => {
    const response = await route.fetch()
    let body = await response.text()
    for (const [from, to] of Object.entries(swap)) {
      if (!body.includes(from)) log.push(`swap: not in the chunk: ${from}`)
      body = body.replaceAll(from, to)
    }
    return route.fulfill({ response, body })
  }
  const kit = {
    browser, blocked, log, states, lang, width,
    async open({ mic = true, storage = {}, scheme = 'dark', wait = 2500 } = {}) {
      const ctx = await browser.newContext({
        viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: 'reduce', colorScheme: scheme,
        locale: 'en-US', timezoneId: 'UTC', permissions: mic ? ['microphone'] : [],
      })
      await ctx.route('**/*', (route) => {
        const url = new URL(route.request().url())
        // `swap`: other words tried in the served language chunk, without a build.
        if (url.hostname === '127.0.0.1' && swap && /\/i18n-[a-z]{2}-[^/]+\.js$/u.test(url.pathname)) return swapped(route)
        if (url.hostname === '127.0.0.1') return route.continue()
        blocked.set(url.host, (blocked.get(url.host) ?? 0) + 1)
        return route.abort()
      })
      await ctx.routeWebSocket(/.*/u, (ws) => new URL(ws.url()).hostname === '127.0.0.1' ? ws.connectToServer() : ws.close({ code: 1008, reason: 'refused' }))
      await ctx.addInitScript(() => {
        let a = 0x2f6b1d3
        Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
      })
      await ctx.addInitScript((entries) => { for (const [k, v] of Object.entries(entries)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v) }, { mp_language: lang, ...storage })
      if (init) await ctx.addInitScript(init)
      ctx.setDefaultTimeout(8000)
      const page = await ctx.newPage()
      page.on('pageerror', (error) => log.push(`pageerror: ${error.message.slice(0, 200)}`))
      await page.goto(base)
      await page.waitForTimeout(wait)
      return { ctx, page }
    },
    async settle(page, ms = 700) {
      await page.waitForTimeout(ms)
      await page.locator('[data-testid="notice-pill"]').waitFor({ state: 'detached', timeout: 12000 }).catch(() => log.push('notice pill still up'))
      await page.addStyleTag({ content: '[data-testid="portable-console-handle"]{visibility:hidden!important}*{caret-color:transparent!important}' })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(200)
    },
    async see(page, name, ms) {
      await kit.settle(page, ms)
      await page.screenshot({ path: `${outDir}/${name}.png` })
      states[name] = await page.evaluate(sweep)
    },
    async step(label, run) {
      try { await run() } catch (error) { log.push(`FAILED ${label}: ${String(error.message).slice(0, 260)}`) }
    },
  }
  return kit
}

export const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()
export const tap = (page, id) => byId(page, id).click({ force: true })
export const dock = async (page, index, ms = 2200) => {
  // The bar's four tabs, then More, which stands beside them.
  await page.locator('[data-testid="shell-dock"] [data-rail-item]').nth(index).click()
  await page.waitForTimeout(ms)
}

/** Every visible text on the screen: where it is, its lines, and what is wrong. */
export function sweep() {
  const W = innerWidth, H = innerHeight
  const out = []
  const shown = (el) => {
    for (let a = el; a; a = a.parentElement) {
      const s = getComputedStyle(a)
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05) return false
      if (s.position === 'absolute' && (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)')) return false
      const r = a.getBoundingClientRect()
      if (s.overflow !== 'visible' && r.width <= 1.5 && r.height <= 1.5) return false
    }
    return true
  }
  const name = (el) => {
    const parts = []
    for (let a = el; a && parts.length < 4; a = a.parentElement) {
      const id = a.getAttribute('data-testid')
      if (id) { parts.unshift(`#${id}`); break }
      const cls = String(a.className?.baseVal ?? a.className).split(' ')[0]
      parts.unshift(`${a.tagName.toLowerCase()}${cls ? `.${cls.slice(0, 26)}` : ''}`)
    }
    return parts.join('>')
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  let node
  while ((node = walker.nextNode())) {
    const text = node.nodeValue.replace(/\s+/g, ' ').trim()
    if (text === '') continue
    const el = node.parentElement
    if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName) || !shown(el)) continue
    // A layer under a sheet or a pushed screen is inert: its text is behind.
    // A room's own parts are inert while its demo plays, and they are drawn.
    const still = el.closest('[inert]')
    if (still && !still.parentElement?.closest('[data-phase]')) continue
    const range = document.createRange(); range.selectNodeContents(node)
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5)
    if (!rects.length) continue
    const box = range.getBoundingClientRect()
    if (box.bottom < 0 || box.top > H || box.right < 0 || box.left > W) continue
    const cs = getComputedStyle(el)
    const lines = new Set(rects.map((r) => Math.round(r.top))).size
    const wrong = []
    if (box.left < -0.5 || box.right > W + 0.5) wrong.push(`off screen ${box.left.toFixed(1)}..${box.right.toFixed(1)}`)
    for (let a = el, depth = 0; a && a !== document.body; a = a.parentElement, depth += 1) {
      const s = getComputedStyle(a)
      const r = a.getBoundingClientRect()
      const clipsX = s.overflowX === 'hidden' || s.overflowX === 'clip'
      const clipsY = s.overflowY === 'hidden' || s.overflowY === 'clip'
      if (clipsX && (box.right > r.right + 1 || box.left < r.left - 1)) { wrong.push(`cut across by ${name(a)} by ${Math.max(box.right - r.right, r.left - box.left).toFixed(1)}`); break }
      if (clipsY && (box.bottom > r.bottom + 2 || box.top < r.top - 2)) { wrong.push(`cut below by ${name(a)} by ${Math.max(box.bottom - r.bottom, r.top - box.top).toFixed(1)}`); break }
      if (depth < 3 && s.display !== 'inline' && s.display !== 'contents') {
        const left = r.left + parseFloat(s.borderLeftWidth), right = r.right - parseFloat(s.borderRightWidth)
        const framed = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderLeftWidth) > 0
        if (framed && (box.left < left - 0.5 || box.right > right + 0.5)) { wrong.push(`leaves ${name(a)} by ${Math.max(box.right - right, left - box.left).toFixed(1)}`); break }
        if (framed) break
      }
    }
    // Cut to "...": the text against the box inside its padding, since a
    // clipped box's scrollWidth can hide a cut in its padding.
    if (cs.textOverflow === 'ellipsis' && cs.whiteSpace !== 'normal') {
      const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      if (box.width > room + 0.6) wrong.push(`ellipsis ${box.width.toFixed(1)} of ${room.toFixed(1)}`)
    }
    // The room left beside the text in the nearest box that holds it.
    out.push({ at: name(el), text, lines, x: +box.left.toFixed(1), y: +box.top.toFixed(1), w: +box.width.toFixed(1), h: +box.height.toFixed(1), font: `${cs.fontWeight} ${cs.fontSize}`, wrong })
  }
  // Two texts drawn over one another.
  for (let i = 0; i < out.length; i += 1) for (let j = i + 1; j < out.length; j += 1) {
    const a = out[i], b = out[j]
    const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
    const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
    if (dx > 2 && dy > 3) a.wrong.push(`over "${b.text.slice(0, 40)}"`)
  }
  const scroll = document.documentElement.scrollWidth
  return { texts: out, sideways: scroll > W ? scroll : 0 }
}

/** What Spanish does that English does not, state by state. */
export function compare(en, es) {
  const rows = []
  for (const [state, now] of Object.entries(es)) {
    const was = en[state]
    const known = new Map((was?.texts ?? []).map((t) => [`${t.at}|${Math.round(t.y / 40)}`, t]))
    for (const t of now.texts) {
      const twin = known.get(`${t.at}|${Math.round(t.y / 40)}`) ?? (was?.texts ?? []).find((o) => o.at === t.at)
      const fresh = t.wrong.filter((w) => !(twin?.wrong ?? []).some((o) => o.split(' ')[0] === w.split(' ')[0]))
      if (fresh.length) rows.push(`${state}  ${t.at}  "${t.text}"  ${fresh.join('; ')}`)
      else if (twin && t.lines > twin.lines) rows.push(`${state}  ${t.at}  ${twin.lines} -> ${t.lines} lines  "${t.text}"  (was "${twin.text}")`)
    }
    if (now.sideways && !(was?.sideways)) rows.push(`${state}  the page scrolls sideways: ${now.sideways}`)
  }
  return rows
}
