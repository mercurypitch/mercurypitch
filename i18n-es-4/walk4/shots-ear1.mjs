// shots-lab.mjs <baseUrl> <outDir> <native|pseudo|web|wide>: the Ear Lab's drill
// shells and kit at 390 x 844 from a served bundle, state by state, with every
// word each state shows or says logged beside its shot. The same script, clock,
// fake microphone and random numbers for every bundle, so two runs compare
// pixel for pixel and line for line. "pseudo" first picks the pseudo-language
// on the Developer screen (the all-contents build). "wide" is the web at
// 1440 x 900, where the room draws what a phone's width hides: the console's
// note, and the pendulums of a running calibration. ONLY=a,b runs those steps.
//
// Math.random gives the same run of numbers to each burst of calls (calls less
// than 4 ms apart), so a trial draws the same question whatever else on the
// page drew a number before it, and the answers here decide right and wrong.
import { writeFileSync, mkdirSync } from 'node:fs'
import { launch, context, settle, blocked, log } from './harness.mjs'

const [baseUrl, outDir, mode] = process.argv.slice(2)
const PSEUDO = mode === 'pseudo'
const DRILL = { Leap: 'leap', Echo: 'echo', Bassline: 'bassline', 'The Grid': 'the-grid', 'The Desk': 'desk-colour', Span: 'span' }
mkdirSync(outDir, { recursive: true })
const browser = await launch()
const said = []
const NOW = Date.UTC(2026, 11, 18, 12, 0, 0)

function bursts() {
  let last = -1e9
  let a = 0
  Math.random = () => {
    const now = performance.now()
    if (now - last > 4) a = 0x2f6b1d3
    last = now
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()
const beat = (page) => page.evaluate(() => document.querySelector('[data-testid="ear-stage"]')?.getAttribute('data-beat') ?? null)
async function until(page, test, ms = 30000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    if (await test()) return true
    await page.waitForTimeout(50)
  }
  return false
}
const untilBeat = (page, ...beats) => until(page, async () => beats.includes(await beat(page)), 45000)

/** Every word on the page's top layer, what it says to a screen reader, its
 *  names, titles and spoken values, and the words drawn in its pictures. */
async function words(page) {
  return page.evaluate(() => {
    const top = [...document.querySelectorAll('[role="dialog"]')].filter((d) => getComputedStyle(d).visibility !== 'hidden' && d.textContent.trim() !== '').pop() ?? document.querySelector('[data-testid="ear-stage"]') ?? document.querySelector('[data-testid="merc-bench"]') ?? document.body
    const flat = (t) => (t ?? '').replace(/\s+/gu, ' ').trim()
    const attrs = (name) => [...top.querySelectorAll(`[${name}]`)].map((el) => flat(el.getAttribute(name))).filter(Boolean)
    return JSON.stringify({
      text: flat(top.textContent),
      names: attrs('aria-label'),
      titles: attrs('title'),
      values: attrs('aria-valuetext'),
      drawn: [...top.querySelectorAll('svg text')].map((t) => flat(t.textContent)).filter(Boolean),
    })
  })
}
async function shot(page, name) {
  await settle(page, 1200)
  await page.screenshot({ path: `${outDir}/${name}.png` })
  said.push(`${name}: ${await words(page)}`)
}
/** One element's own box, for a state that moves around it. */
async function shotOf(page, name, selector) {
  await page.locator(selector).first().screenshot({ path: `${outDir}/${name}.png` }).catch((e) => log.push(`${name}: ${e.message.slice(0, 120)}`))
}

const MORE_TAB = PSEUDO ? '[data-testid="shell-dock"] [data-rail-item="more"]' : '[aria-label="More"]'
/** More, Developer, the pseudo-language's row, and back. */
async function toPseudo(page) {
  await page.locator(MORE_TAB).first().click()
  await page.waitForTimeout(1200)
  await page.locator('[data-more-item="developer"]').first().click()
  await page.waitForTimeout(2000)
  const row = page.locator('[aria-label="Language preview"] button, [aria-label="Language preview"] [role="radio"], [aria-label="Language preview"] label').filter({ hasText: 'brackets' }).first()
  await row.scrollIntoViewIfNeeded()
  await row.click()
  await page.waitForTimeout(3000)
  for (let i = 0; i < 3; i += 1) {
    const back = page.locator('[data-testid="shell-pushed-back"]').last()
    if (await back.isVisible().catch(() => false)) { await back.click(); await page.waitForTimeout(800) }
  }
}

/** The Ear Lab's bench, in the app. */
async function lab(storage = {}) {
  const { ctx, page } = await context(browser, { mic: true, now: NOW, storage: { 'mp:native-onboarding': 'done', ...storage } })
  await ctx.addInitScript(bursts)
  await page.goto(baseUrl)
  await page.waitForTimeout(2500)
  await settle(page, 200)
  if (PSEUDO) await toPseudo(page)
  await page.locator('[data-testid="shell-dock"] .mp-rail__item').nth(2).click()
  await page.waitForTimeout(2500)
  // VIEW=1024x1366: a tablet, once the shell has opened the lab as a phone.
  if (process.env.VIEW) {
    const [width, height] = process.env.VIEW.split('x').map(Number)
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(1500)
  }
  return { ctx, page }
}
/** A station's sheet, by its place on the bench; then a drill's row, by its
 *  name on the sheet. */
async function station(page, n, row) {
  await page.locator('[data-testid="merc-station"]').nth(n).click()
  await page.waitForTimeout(1500)
  if (row === undefined) return
  const rows = page.locator('[data-testid="merc-station-row"]')
  said.push(`station ${n} rows: ${JSON.stringify(await rows.evaluateAll((els) => els.map((el) => el.textContent.replace(/\s+/gu, ' ').trim())))}`)
  await page.locator(`[data-testid="merc-station-row"][data-drill="${DRILL[row]}"]`).first().click()
}
const PADS = '[data-testid="ear-stage-console"] button[data-merc="pad"]'
/** Wait for the question, press the pad at `i`, and wait for the verdict. */
async function press(page, i) {
  await untilBeat(page, 'answer', 'done')
  if ((await beat(page)) === 'done') return 'done'
  const pads = page.locator(`${PADS}:not([disabled])`)
  await pads.nth(i).click({ force: true })
  await untilBeat(page, 'reveal', 'done')
  // A right answer moves on by itself; a miss parks on Next, which may come
  // only once the room has played the two again.
  let parked = false
  await until(page, async () => {
    parked = await byId(page, 'merc-next').isVisible().catch(() => false)
    return parked || (await beat(page)) !== 'reveal'
  }, 20000)
  return parked ? 'missed' : 'right'
}
const next = async (page) => { await byId(page, 'merc-next').click({ force: true }) }

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
async function step(label, run) {
  if (ONLY !== null && !ONLY.includes(label)) return
  try { await run() } catch (error) { log.push(`FAILED ${label}: ${String(error.message).slice(0, 300)}`) }
}

if (mode === 'native' || mode === 'pseudo') {
  await step('bench', async () => {
    const { ctx, page } = await lab()
    await shot(page, 'bench')
    await ctx.close()
  })

  // A station's sheet: how its answers are taken.
  await step('station', async () => {
    const { ctx, page } = await lab()
    await station(page, 2)
    await shot(page, 'station-shape')
    await ctx.close()
  })

  // The calibration: its name over the sheet, then a verdict on a track.
  await step('calibration', async () => {
    const { ctx, page } = await lab()
    await byId(page, 'merc-calibrate').click()
    await page.waitForTimeout(2500)
    await shot(page, 'calibration-before')
    said.push(`calibration room: ${await page.evaluate(() => document.querySelector('[data-testid="ear-stage"]')?.textContent.replace(/\s+/gu, ' ').trim())}`)
    await byId(page, 'merc-calibration-begin').click()
    let verdict = await press(page, 0)
    if (verdict === 'right') verdict = await press(page, 1)
    said.push(`calibration verdict: ${verdict}`)
    await shot(page, 'calibration-verdict')
    await ctx.close()
  })

  // A practice run on a staircase: which tone plays, the question, a miss,
  // and the run line with its trace.
  await step('hairline', async () => {
    const { ctx, page } = await lab()
    await byId(page, 'merc-today-start').click()
    const heard = []
    await until(page, async () => {
      const text = ((await byId(page, 'merc-status').textContent().catch(() => '')) ?? '').trim()
      if (text !== '' && heard.at(-1) !== text) heard.push(text)
      return (await beat(page)) === 'answer'
    }, 40000)
    said.push(`hairline while it sounds: ${JSON.stringify(heard)}`)
    await shot(page, 'hairline-answer')
    const misses = []
    // Pad 0 and pad 1 by turns: the question is the same each time, so one of
    // them misses and the staircase turns.
    for (let i = 0; i < 9 && misses.length < 3; i += 1) {
      const verdict = await press(page, i % 2)
      if (verdict === 'done') break
      if (verdict === 'missed') {
        misses.push(i)
        await shot(page, `hairline-miss-${misses.length}`)
        if (misses.length < 3) await next(page)
      }
    }
    said.push(`hairline misses at: ${JSON.stringify(misses)}`)
    await ctx.close()
  })

  // Leap, rated: a miss, the plate after twelve rounds, and the pair practice
  // its plate offers, with a miss there ("You named ...").
  await step('leap', async () => {
    const { ctx, page } = await lab()
    await station(page, 2, 'Leap')
    let shown = false
    for (let i = 0; i < 14; i += 1) {
      const verdict = await press(page, 0)
      if (verdict === 'done') break
      if (verdict === 'missed') {
        if (!shown) { shown = true; await shot(page, 'leap-miss') }
        await next(page)
      } else await untilBeat(page, 'playing', 'listen', 'answer', 'done')
      await page.waitForTimeout(300)
    }
    await untilBeat(page, 'done')
    await page.waitForTimeout(2500)
    await shot(page, 'leap-plate')
    const practise = byId(page, 'merc-slip-practise')
    if (await practise.isVisible().catch(() => false)) {
      await practise.click()
      for (let i = 0; i < 6; i += 1) {
        const verdict = await press(page, i % 2)
        if (verdict === 'missed') { await shot(page, 'leap-practice-miss'); break }
        if (verdict === 'done') break
      }
    } else log.push('leap: no pair practice offered')
    await ctx.close()
  })

  // Echo: the ladder, the strip as it fills, and a slip.
  await step('echo', async () => {
    const { ctx, page } = await lab()
    await station(page, 2, 'Echo')
    await untilBeat(page, 'answer')
    await shot(page, 'echo-answer')
    const n = Number(((await page.locator('[data-testid="ear-phrase-strip"] [data-count]').first().textContent()) ?? '').replace(/[^0-9 ]/gu, ' ').trim().split(/\s+/u).at(-1))
    said.push(`echo notes: ${n}`)
    const count = await page.evaluate((selector) => [...document.querySelectorAll(selector)].filter((el) => /^[1-8]/u.test(el.textContent.trim())).length, PADS)
    said.push(`echo rungs: ${count}`)
    const rung = async (i) => { await page.evaluate(({ selector, i }) => [...document.querySelectorAll(selector)].filter((el) => /^[1-8]/u.test(el.textContent.trim()))[i]?.click(), { selector: PADS, i }); await page.waitForTimeout(250) }
    for (let i = 0; i < n - 1; i += 1) await rung(count - 1)
    await shot(page, 'echo-strip')
    await rung(count - 1)
    await untilBeat(page, 'reveal')
    // The phrase plays again on a miss; the shot is taken once it is parked.
    await until(page, () => byId(page, 'merc-next').isVisible().catch(() => false), 20000)
    await shot(page, 'echo-slip')
    await ctx.close()
  })

  // Bassline: the tonic held under the line.
  await step('bassline', async () => {
    const { ctx, page } = await lab()
    await station(page, 3, 'Bassline')
    await untilBeat(page, 'answer')
    await shot(page, 'bassline-answer')
    await ctx.close()
  })

  // The Grid's "?" sheet: which click it plays.
  await step('grid', async () => {
    const { ctx, page } = await lab()
    await station(page, 4, 'The Grid')
    await untilBeat(page, 'answer', 'listen')
    await byId(page, 'merc-help-open').click()
    await page.waitForTimeout(1500)
    await shot(page, 'grid-help')
    await ctx.close()
  })
  // A right answer moves on after the hold, so the stored hold is set to its
  // longest (ten seconds) and the shot is taken inside it: Leap's, then
  // Echo's, whose ladder says it matched. The question is the same each time:
  // Leap's fourth is its fifth pad, and Echo's phrase is Do Re Mi Do.
  const longHold = { mercurypitch_ear_reveal_hold_ms: '10000' }
  const rungs = async (page, picks) => {
    for (const i of picks) {
      await page.evaluate(({ selector, i }) => [...document.querySelectorAll(selector)].filter((el) => /^[1-8]/u.test(el.textContent.trim()))[i]?.click(), { selector: PADS, i })
      await page.waitForTimeout(250)
    }
  }
  await step('right', async () => {
    const { ctx, page } = await lab(longHold)
    await station(page, 2, 'Leap')
    await untilBeat(page, 'answer')
    await page.locator(`${PADS}:not([disabled])`).nth(4).click({ force: true })
    await untilBeat(page, 'reveal')
    await page.waitForTimeout(1500)
    await shot(page, 'leap-right')
    said.push(`leap-right, still on its verdict: ${await beat(page)}`)
    await ctx.close()
  })
  await step('echo-right', async () => {
    const { ctx, page } = await lab(longHold)
    await station(page, 2, 'Echo')
    const names = []
    await until(page, async () => {
      const name = await page.locator('[data-instrument="bead-ladder"]').first().getAttribute('aria-label').catch(() => null)
      if (name !== null && names.at(-1) !== name) names.push(name)
      return (await beat(page)) === 'answer'
    }, 45000)
    said.push(`echo's ladder while it sounds: ${JSON.stringify(names)}`)
    await rungs(page, [0, 1, 2, 0])
    await untilBeat(page, 'reveal')
    await page.waitForTimeout(1500)
    await shot(page, 'echo-right')
    said.push(`echo-right, still on its verdict: ${await beat(page)}`)
    await ctx.close()
  })

  // Answering by voice: the station's sheet with it picked, and Echo's strip
  // as the mic fills it.
  await step('sung', async () => {
    const { ctx, page } = await lab()
    await station(page, 2)
    await page.locator('[data-testid="merc-station-voice"] [role="radio"]').nth(1).click()
    await page.waitForTimeout(800)
    await shot(page, 'station-shape-sung')
    await page.locator(`[data-testid="merc-station-row"][data-drill="${DRILL['Echo']}"]`).first().click()
    await untilBeat(page, 'answer')
    await page.waitForTimeout(400)
    said.push(`echo sung, as the mic opens: ${await words(page)}`)
    await until(page, () => byId(page, 'merc-next').isVisible().catch(() => false), 30000)
    await shot(page, 'echo-sung')
    await ctx.close()
  })

  // The rooms that open at rest in every build: the Desk's drills, from its
  // own landing, and a sung run while the microphone's prompt is up.
  await step('desk', async () => {
    const { ctx, page } = await lab()
    const stations = page.locator('[data-testid="merc-station"]')
    for (let i = 0; i < await stations.count(); i += 1) {
      await stations.nth(i).click()
      await page.waitForTimeout(1500)
      const row = page.locator(`[data-testid="merc-station-row"][data-drill="${DRILL['The Desk']}"]`).first()
      if (await row.isVisible().catch(() => false)) { await row.click(); break }
      await page.keyboard.press('Escape')
      await page.waitForTimeout(900)
    }
    const lead = page.locator('[data-testid="ear-stage"] button[data-merc="lead"]')
    await until(page, () => lead.first().isEnabled().catch(() => false), 40000)
    for (const [i, name] of [[0, 'desk-color-rest'], [2, 'desk-critique-rest']]) {
      await lead.nth(i).click()
      await page.waitForTimeout(2500)
      await shot(page, name)
      await page.locator('[data-testid="ear-stage"] button').first().click()
      await page.waitForTimeout(2500)
    }
    await ctx.close()
  })
  for (const [drill, name] of [['Echo', 'echo-mic-prompt'], ['Span', 'span-mic-prompt']]) {
    await step(name, async () => {
      const { ctx, page } = await lab()
      await page.evaluate(() => { navigator.mediaDevices.getUserMedia = () => new Promise(() => {}) })
      await station(page, 2)
      await page.locator('[data-testid="merc-station-voice"] [role="radio"]').nth(1).click()
      await page.waitForTimeout(800)
      await page.locator(`[data-testid="merc-station-row"][data-drill="${DRILL[drill]}"]`).first().click()
      await page.waitForTimeout(3000)
      await shot(page, name)
      await ctx.close()
    })
  }

  // A practice run that never turns ends at its sixty trials with nothing to
  // read: its first pad misses every time.
  await step('stopped', async () => {
    const { ctx, page } = await lab()
    await byId(page, 'merc-today-start').click()
    let trials = 0
    for (; trials < 62; trials += 1) {
      const verdict = await press(page, 0)
      if (verdict === 'done') break
      if (trials === 30) await shot(page, 'hairline-ceiling')
      if (verdict === 'missed') await next(page)
      await page.waitForTimeout(100)
    }
    await untilBeat(page, 'done')
    await page.waitForTimeout(2500)
    said.push(`hairline ended after ${trials} trials`)
    await shot(page, 'hairline-stopped')
    await ctx.close()
  })
} else {
  // A lesson's link opens a drill on its set, at rest: Begin with what the
  // set asks, and the sentences about it.
  const seen = {
    pitchperfect_onboarding_done: '1',
    pitchperfect_welcome_version: '0.9.37',
    pitchperfect_survey_dismissed: '1',
    pitchperfect_focus_mode: 'false',
  }
  for (const slug of ['perfect-or-tritone', 'major-or-dominant-seventh', 'three-four-or-six-eight', 'quarters-halves-and-eighths', 'te-or-ti']) {
    await step(slug, async () => {
      const { ctx, page } = await context(browser, { mic: true, now: NOW, storage: seen })
      await ctx.addInitScript(bursts)
      await ctx.addInitScript(() => { window.E2E_TEST_MODE = true })
      if (mode === 'wide') await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(`${baseUrl}exercises/${slug}`)
      await byId(page, 'ear-stage').waitFor({ timeout: 45000 })
      await page.waitForTimeout(3500)
      await shot(page, `web-${slug}`)
      if (slug === 'perfect-or-tritone') {
        await page.locator('[data-testid="ear-stage-console"] [data-merc="lead"]').first().click()
        for (let i = 0; i < 14; i += 1) {
          const verdict = await press(page, 0)
          if (verdict === 'done') break
          if (verdict === 'missed') await next(page)
          else await untilBeat(page, 'playing', 'listen', 'answer', 'done')
          await page.waitForTimeout(300)
        }
        await untilBeat(page, 'done')
        await page.waitForTimeout(2500)
        await shot(page, `web-${slug}-plate`)
      }
      await ctx.close()
    })
  }
  // The Path opens a staircase at rest: its practice run and its calibration.
  await step('path-hairline', async () => {
    const { ctx, page } = await context(browser, { mic: true, now: NOW, storage: { ...seen, mp_path_free_roam: 'true' } })
    await ctx.addInitScript(bursts)
    await ctx.addInitScript(() => { window.E2E_TEST_MODE = true })
      if (mode === 'wide') await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${baseUrl}#/path`)
    await page.waitForTimeout(5000)
    await page.locator('button[aria-label^="Week 4:"]').first().evaluate((el) => el.click())
    await page.waitForTimeout(1500)
    await page.locator('button', { hasText: 'Ear Lab \u00b7 Hairline' }).first().evaluate((el) => el.click())
    await byId(page, 'ear-stage').waitFor({ timeout: 45000 })
    await page.waitForTimeout(3500)
    await shot(page, 'web-path-hairline')
    await ctx.close()
  })
  // A calibration in a wide room: its terms under Begin, behind the sheet,
  // then the three pendulums beside a running trial's verdict.
  if (mode === 'wide') await step('calibration', async () => {
    const { ctx, page } = await context(browser, { mic: true, now: NOW, storage: seen })
    await ctx.addInitScript(bursts)
    await ctx.addInitScript(() => { window.E2E_TEST_MODE = true })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${baseUrl}#/ear-lab`)
    await byId(page, 'merc-calibrate').waitFor({ timeout: 45000 })
    await page.waitForTimeout(3000)
    await byId(page, 'merc-calibrate').click()
    await page.waitForTimeout(2500)
    await shot(page, 'web-calibration-before')
    const stage = () => page.evaluate(() => {
      const root = document.querySelector('[data-testid="ear-stage"]')
      return JSON.stringify([root?.textContent.replace(/\s+/gu, ' ').trim(), ...[...(root?.querySelectorAll('[role="img"]') ?? [])].map((el) => el.getAttribute('aria-label'))])
    })
    said.push(`the calibration's room: ${await stage()}`)
    await byId(page, 'merc-calibration-begin').click()
    let verdict = await press(page, 0)
    if (verdict === 'right') verdict = await press(page, 1)
    said.push(`calibration verdict: ${verdict}`)
    await shot(page, 'web-calibration-verdict')
    said.push(`the calibration's room, running: ${await stage()}`)
    await ctx.close()
  })
}

writeFileSync(`${outDir}/log${ONLY ? '-' + ONLY.join('-') : ''}.txt`, [...said, '', `blocked: ${JSON.stringify([...blocked])}`, ...log].join('\n') + '\n')
console.log(`${said.length} lines said; log: ${JSON.stringify(log)}; blocked: ${JSON.stringify([...blocked])}`)
await browser.close()
