// bench.mjs <url> <outDir> <tag>: the Ear Lab's stations at each width: the bench's own width, where
// a station's icon and name stand, words cut or over an edge, and a picture of the stations.
import { launch, context, settle, LANG } from '../../i18n-es-4/walk4/harness.mjs'
const [, , url, out, tag] = process.argv
const SIZES = (process.env.SIZES ?? '320x568,320x693,360x640,375x667,384x800,390x844,667x375').split(',').map((s) => s.split('x').map(Number))
const browser = await launch()
const { ctx, page } = await context(browser, { storage: { 'mp:native-onboarding': 'done' } })
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(3500)
await settle(page, 200)
await page.locator('[data-testid="shell-dock"] [data-rail-item="ear"], [data-testid="shell-dock"] [data-rail-item="ear-lab"]').first().click()
await page.locator('[data-testid="merc-station"]').first().waitFor({ timeout: 20000 })
await page.waitForTimeout(900)
if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS })
for (const [w, h] of SIZES) {
  await page.setViewportSize({ width: w, height: h })
  await page.waitForTimeout(400)
  await page.locator('[data-testid="merc-station"]').first().scrollIntoViewIfNeeded()
  await page.evaluate(() => document.querySelector('[data-testid="merc-station"]').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(250)
  const m = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-testid="merc-station"]')].map((c) => {
      const r = c.getBoundingClientRect()
      const bad = []
      const walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) {
        const el = walk.currentNode.parentElement
        const range = document.createRange(); range.selectNodeContents(walk.currentNode)
        for (const q of range.getClientRects()) if (q.width > 0 && (q.left < r.left - 0.5 || q.right > r.right + 0.5 || q.bottom > r.bottom + 0.5)) bad.push(`over: ${walk.currentNode.textContent.slice(0, 24)}`)
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') bad.push(`cut: ${walk.currentNode.textContent.slice(0, 24)}`)
      }
      return { id: c.dataset.faculty, w: Math.round(r.width), h: Math.round(r.height), top: getComputedStyle(c.querySelector('[class*="stationTop"]')).flexDirection, bad: [...new Set(bad)] }
    })
    const bench = document.querySelector('[data-testid="merc-station"]').closest('[class*="_bench_"], [class*="bench"]')
    return { bench: bench ? `${bench.className.toString().slice(0, 30)} ${Math.round(bench.getBoundingClientRect().width)}` : '?', cards, page: document.documentElement.scrollWidth > innerWidth }
  })
  console.log(`${w}x${h} bench ${m.bench}, ${m.cards[0].top}, card ${m.cards[0].w}x${m.cards.map((c) => c.h).join('/')}${m.page ? ' page scrolls sideways' : ''} ${m.cards.flatMap((c) => c.bad.map((b) => `${c.id} ${b}`)).join('; ')}`)
  await page.screenshot({ path: `${out}/${tag}-${LANG}-${w}x${h}-bench.png` })
}
await ctx.close()
await browser.close()
