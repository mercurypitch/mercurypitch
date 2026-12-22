// sizes.mjs <url> <outDir> <tag>: every drill with keys, opened once and turned through the
// sizes; for each: the narrowest key, whether a key leaves the screen, whether a word leaves its
// key, whether two keys meet, and a picture. ROOMS=faculty:drill,... SIZES=320x568,... WALK_LANG
// PATCH=<file.js> runs a script in the page once the drill's room is open (to try a rule), and
// MORE=1 also prints how far the console scrolls and how much height the instrument keeps
import { launch, context, settle, LANG } from '../../i18n-es-4/walk4/harness.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const [, , url, out, tag] = process.argv
const SIZES = (process.env.SIZES ?? '320x568,320x693,360x640,375x667,390x844,568x320,667x375,844x390,768x1024').split(',').map((s) => s.split('x').map(Number))
const ROOMS = (process.env.ROOMS ?? 'function:home,function:gravity,function:the-pull,shape:leap,shape:contour,shape:echo,shape:span,colour:stack,colour:cadence,colour:bassline,time:the-grid,resolution:hairline').split(',')
const browser = await launch()
const rows = []
for (const room of ROOMS) {
  const [faculty, drill] = room.split(':')
  const { ctx, page } = await context(browser, { storage: { 'mp:native-onboarding': 'done' } })
  const byId = (id) => page.locator(`[data-testid="${id}"]`).first()
  try {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(url, { waitUntil: 'load' })
    await page.waitForTimeout(3500)
    await settle(page, 200)
    await page.locator('[data-testid="shell-dock"] [data-rail-item="ear"], [data-testid="shell-dock"] [data-rail-item="ear-lab"]').first().click()
    await page.waitForTimeout(1200)
    const card = page.locator(`[data-testid="merc-station"][data-faculty="${faculty}"]`).first()
    await card.scrollIntoViewIfNeeded()
    await card.click({ force: true })
    await byId('merc-station-sheet').waitFor({ timeout: 8000 })
    await page.waitForTimeout(700)
    const row = page.locator(`[data-testid="merc-station-row"][data-drill="${drill}"]`)
    if ((await row.count()) === 0) { console.log(`${room}: no such row, the sheet has ${await page.locator('[data-testid="merc-station-row"]').evaluateAll((l) => l.map((e) => e.dataset.drill).join(' '))}`); await ctx.close(); continue }
    await row.click({ force: true })
    await byId('ear-stage').waitFor({ timeout: 20000 })
    await page.locator('[data-testid="ear-stage-pads"] button:not([disabled])').first().waitFor({ timeout: 30000 }).catch(() => console.log(`${drill}: the pads never armed`))
    if (process.env.PATCH) console.log(`${drill}: ${await page.evaluate(readFileSync(process.env.PATCH, 'utf8'))}`)
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h })
      await page.waitForTimeout(450)
      const m = await page.evaluate(() => {
        const p = document.querySelector('[data-testid="ear-stage-pads"]')
        if (!p) return null
        const con = document.querySelector('[data-testid="ear-stage-console"]')
        if (con) con.scrollTop = 0
        else p.scrollIntoView({ block: 'end' })
        const keys = [...p.querySelectorAll('button')].map((b) => ({ b, r: b.getBoundingClientRect(), t: b.textContent.trim() }))
        const wordOut = []
        for (const { b, r, t } of keys) {
          const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT)
          while (walk.nextNode()) {
            const range = document.createRange(); range.selectNodeContents(walk.currentNode)
            for (const q of range.getClientRects()) if (q.width > 0 && (q.left < r.left - 1 || q.right > r.right + 1 || q.top < r.top - 1 || q.bottom > r.bottom + 1)) wordOut.push(t.slice(0, 18))
          }
        }
        const meet = []
        for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
          const a = keys[i].r, c = keys[j].r
          if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) meet.push(`${keys[i].t.slice(0, 6)}/${keys[j].t.slice(0, 6)}`)
        }
        const tops = [...new Set(keys.map((k) => Math.round(k.r.top)))]
        return {
          shape: p.dataset.shape, n: keys.length, rows: tops.length,
          minW: Math.min(...keys.map((k) => Math.round(k.r.width))), minH: Math.min(...keys.map((k) => Math.round(k.r.height))),
          left: Math.round(Math.min(...keys.map((k) => k.r.left))), right: Math.round(Math.max(...keys.map((k) => k.r.right))), vw: innerWidth,
          wordOut: [...new Set(wordOut)], meet, page: document.documentElement.scrollWidth > innerWidth,
          scrolls: con ? con.scrollHeight - con.clientHeight : null, consoleH: con ? Math.round(con.getBoundingClientRect().height) : null,
          padsH: Math.round(p.getBoundingClientRect().height),
          worldH: (() => { const w = [...document.querySelectorAll('[class*="_world_"]')].at(-1); return w ? Math.round(w.getBoundingClientRect().height) : null })(),
        }
      })
      await page.waitForTimeout(100)
      await page.screenshot({ path: `${out}/${tag}-${LANG}-${w}x${h}-${drill}.png` })
      if (!m) { console.log(`${drill} ${w}x${h}: no pads`); continue }
      const off = m.left < 0 || m.right > m.vw
      rows.push({ room, w, h, ...m })
      console.log(`${drill.padEnd(9)} ${`${w}x${h}`.padEnd(8)} ${m.shape.padEnd(7)} ${m.n} keys in ${m.rows} rows, min ${m.minW}x${m.minH}, ${m.left}..${m.right} of ${m.vw}${off ? '  OFF THE SCREEN' : ''}${m.wordOut.length ? `  word out: ${m.wordOut.join(', ')}` : ''}${m.meet.length ? `  meet: ${m.meet.length}` : ''}${m.page ? '  page scrolls sideways' : ''}${process.env.MORE ? `  | pads ${m.padsH}, console ${m.consoleH}${m.scrolls > 0 ? ` scrolls ${m.scrolls}` : ''}, instrument ${m.worldH}` : ''}`)
    }
  } catch (error) { console.log(`FAILED ${room}: ${String(error.message).slice(0, 200)}`); await page.screenshot({ path: `${out}/${tag}-failed-${drill}.png` }).catch(() => {}) }
  await ctx.close()
}
writeFileSync(`${out}/${tag}-${LANG}-sizes.json`, JSON.stringify(rows, null, 1))
await browser.close()
