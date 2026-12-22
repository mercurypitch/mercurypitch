// shots-rooms.mjs <baseUrl> <outDir> [normalized|pseudo]: Long note and Echo
// at 390 x 844 from a served store-contents bundle. Each room at rest, its
// level sheet, a take with its chips (Long note) or a run with its chip,
// Merc's lines and its result (Echo), the result, the microphone refused,
// Long note's picker with a note, each room's demo (its tooltips one by one,
// the fast-forward pill, the end card), and each room as a stop of the
// Warm-up. Every element is found by its test id, so the same steps run in
// the pseudo-language. Every shot writes its text and accessible names
// beside it.
//
// Shots of a moving thing (a tooltip over the demo, a chip over the take)
// are isolated: everything but the element is hidden for the shot, which
// is clipped to the element's box, so two runs compare the element alone.
//
// normalized: before each full shot, canvases are hidden and the numbers a
// take measures (its seconds, its steadiness, Echo's counts) are written
// as fixed ones, so a run of the base and one of the head compare their
// words' pixels alone.
import { mkdirSync, writeFileSync } from 'node:fs'
import { blocked, context, launch, log, settle } from './harness.mjs'

const [baseUrl, outDir, mode] = process.argv.slice(2)
const PSEUDO = mode === 'pseudo'
const NORMALIZED = mode === 'normalized'
mkdirSync(outDir, { recursive: true })
const browser = await launch()
const said = []
const NOW = Date.UTC(2026, 11, 18, 12, 0, 0)

const byTest = (page, id) => page.locator(`[data-testid="${id}"]`).first()
const MORE_TAB = '[data-testid="shell-dock"] [data-rail-item="more"]'
const SEEN = { mp_long_note_demo_seen: 'true', mp_echo_demo_seen: 'true' }

async function normalize(page) {
  await page.addStyleTag({ content: 'canvas{visibility:hidden!important}' })
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      n.data = n.data
        .replace(/^\d+\.\d s$/u, '9.4 s')
        .replace(/^Steadiness \d+$/u, 'Steadiness 80')
        .replace(/^\d+ of \d+$/u, '8 of 15')
        .replace(/^Accuracy \d+/u, 'Accuracy 80')
    }
  })
}

async function text(page, name, root = null) {
  const words = await page.evaluate((root) => {
    const top = root === null ? document.body : document.querySelector(root)
    const labels = [...document.querySelectorAll('[aria-label], [title]')].map(
      (el) =>
        `[${el.tagName.toLowerCase()}] ${el.getAttribute('aria-label') ?? ''}${el.getAttribute('title') ? ` (title: ${el.getAttribute('title')})` : ''}`,
    )
    const region = [...document.querySelectorAll('[aria-live]')].map((el) => `[live ${el.dataset.testid ?? ''}] ${el.textContent}`)
    return `${top?.innerText ?? ''}\n--- names ---\n${labels.join('\n')}\n--- live ---\n${region.join('\n')}`
  }, root)
  writeFileSync(`${outDir}/${name}.txt`, `${words}\n`)
}

async function shot(page, name) {
  await settle(page, 600)
  if (NORMALIZED) await normalize(page)
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${outDir}/${name}.png` })
  await text(page, name)
  said.push(name)
}

/** The element alone, everything else hidden, clipped to its box. */
async function isolated(page, name, selector, pad = 6) {
  const el = page.locator(selector).first()
  const box = await el.boundingBox()
  if (box === null) {
    log.push(`no box for ${name}`)
    return
  }
  const style = await page.addStyleTag({
    content: `body *{visibility:hidden!important;transition:none!important;animation:none!important} ${selector}, ${selector} *{visibility:visible!important}`,
  })
  await page.waitForTimeout(150)
  const again = (await el.boundingBox()) ?? box
  await page.screenshot({
    path: `${outDir}/${name}.png`,
    clip: {
      x: Math.max(0, Math.floor(again.x - pad)),
      y: Math.max(0, Math.floor(again.y - pad)),
      width: Math.min(390, Math.ceil(again.width + 2 * pad)),
      height: Math.ceil(again.height + 2 * pad),
    },
  })
  await style.evaluate((node) => node.remove())
  const words = await el.evaluate((node) => `${node.textContent}\n(aria-label: ${node.getAttribute('aria-label') ?? ''})`)
  writeFileSync(`${outDir}/${name}.txt`, `${words}\n`)
  said.push(`${name}: ${words.split('\n')[0]}`)
}

async function open(options = {}) {
  const { ctx, page } = await context(browser, {
    mic: options.mic ?? true,
    now: NOW,
    storage: { 'mp:native-onboarding': 'done', ...(options.storage ?? {}) },
  })
  await page.goto(baseUrl)
  await page.waitForTimeout(2500)
  if (PSEUDO) await toPseudo(page)
  return { ctx, page }
}

/** More, Developer, the pseudo-language's row, and back to the rooms. */
async function toPseudo(page) {
  await settle(page, 200)
  await page.locator(MORE_TAB).first().click()
  await page.waitForTimeout(1200)
  await page.locator('[data-more-item="developer"]').first().click()
  await page.waitForTimeout(2000)
  const row = page
    .locator('[aria-label="Language preview"] button, [aria-label="Language preview"] [role="radio"], [aria-label="Language preview"] label')
    .filter({ hasText: 'brackets' })
    .first()
  await row.scrollIntoViewIfNeeded()
  await row.click()
  await page.waitForTimeout(3000)
  for (let i = 0; i < 3; i += 1) {
    const back = page.locator('[data-testid="shell-pushed-back"]').last()
    if (await back.isVisible().catch(() => false)) {
      await back.click()
      await page.waitForTimeout(800)
    }
  }
}

/** The Sing tab, the picker, and a room by its id. */
async function room(page, id, wait = 4000) {
  await page.locator('[data-testid="shell-dock"] .mp-rail__item').nth(1).click()
  await page.waitForTimeout(2500)
  const browse = byTest(page, 'sing-exercise-browse')
  if (await browse.isVisible().catch(() => false)) await browse.click({ force: true })
  else await byTest(page, 'sing-exercise-door').click({ force: true })
  await page.waitForTimeout(1500)
  const card = page.locator(`[data-testid="sing-exercise-card"][data-exercise="${id}"]`).first()
  await card.scrollIntoViewIfNeeded()
  await card.click({ force: true })
  await page.waitForTimeout(wait)
}

async function closeSheet(page) {
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1200)
}

/**
 * Each new text an element shows, isolated as it comes, up to `max`
 * shots or `ms` milliseconds: `${prefix}-1`, `${prefix}-2`, ...
 */
async function follow(page, selector, prefix, { max = 8, ms = 20000, still = 350, until = null } = {}) {
  const seen = []
  const end = Date.now() + ms
  let last = null
  while (Date.now() < end && seen.length < max) {
    const now = await page
      .locator(selector)
      .first()
      .evaluate((el) => (getComputedStyle(el).visibility === 'hidden' ? null : el.textContent))
      .catch(() => null)
    if (now !== null && now !== '' && now !== last) {
      last = now
      await page.waitForTimeout(still)
      seen.push(now)
      await isolated(page, `${prefix}-${seen.length}`, selector)
    }
    if (until !== null && (await until())) break
    await page.waitForTimeout(80)
  }
  return seen
}

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null
async function step(label, run) {
  if (ONLY !== null && !ONLY.includes(label)) return
  try {
    await run()
  } catch (error) {
    log.push(`FAILED ${label}: ${String(error.message).slice(0, 300)}`)
  }
}

const mic = (page, prefix) => byTest(page, `${prefix}-mic`).getAttribute('aria-label')

// 1. Long note at rest with no note yet, its level sheet, a take, its
// chips, the result and its Pick another note, and the picker after it.
await step('ln-take', async () => {
  const { ctx, page } = await open({ storage: SEEN })
  await room(page, 'long-note-lantern')
  await shot(page, 'ln-rest')
  said.push(`ln mic at rest: ${await mic(page, 'long-note')}`)
  await byTest(page, 'long-note-level').click()
  await page.waitForTimeout(1500)
  await shot(page, 'ln-level')
  await closeSheet(page)
  await byTest(page, 'long-note-mic').click()
  await page.waitForTimeout(300)
  said.push(`ln mic opening: ${await mic(page, 'long-note')}`)
  const chips = await follow(page, '[data-testid="long-note-chip"]', 'ln-chip', { max: 6, ms: 16000 })
  said.push(`ln chips: ${JSON.stringify(chips)}`)
  said.push(`ln mic in the hold: ${await mic(page, 'long-note')}`)
  said.push(`ln tag title in the hold: ${await byTest(page, 'long-note-note').getAttribute('title')}`)
  await text(page, 'ln-hold')
  await byTest(page, 'long-note-mic').click()
  await byTest(page, 'long-note-again').waitFor({ timeout: 20000 })
  await page.waitForTimeout(2500)
  await shot(page, 'ln-result')
  await isolated(page, 'ln-result-card', '[data-testid="long-note-result"]')
  await isolated(page, 'ln-result-line', '[data-testid="long-note-line"]')
  // Pick another note: the button after the result's Again and Done.
  const pick = page.locator('[data-testid="long-note-again"]').locator('xpath=../following-sibling::button[1]')
  said.push(`ln pick: ${await pick.textContent()}`)
  await pick.click()
  await page.waitForTimeout(2500)
  await shot(page, 'ln-picker')
  said.push(`ln mic with a note: ${await mic(page, 'long-note')}`)
  await ctx.close()
})

// 2. Long note with the microphone refused.
await step('ln-blocked', async () => {
  const { ctx, page } = await open({ storage: SEEN, mic: false })
  await room(page, 'long-note-lantern')
  await byTest(page, 'long-note-mic').click()
  await page.waitForTimeout(4000)
  await shot(page, 'ln-blocked')
  await ctx.close()
})

// 3. Long note's demo on a first visit: its tooltips, its fast-forward
// pill and its end card.
await step('ln-demo', async () => {
  const { ctx, page } = await open()
  await room(page, 'long-note-lantern', 1000)
  const fast = page.locator('[data-testid="long-note-demo-fast"]').first()
  let fastShot = false
  const tips = await follow(page, '[data-testid="long-note-demo-tip"]', 'ln-tip', {
    max: 9,
    ms: 40000,
    until: async () => {
      if (!fastShot && (await fast.isVisible().catch(() => false))) {
        fastShot = true
        await isolated(page, 'ln-fast', '[data-testid="long-note-demo-fast"]', 2)
      }
      return byTest(page, 'long-note-demo-end').isVisible().catch(() => false)
    },
  })
  said.push(`ln tips: ${JSON.stringify(tips)}`)
  await byTest(page, 'long-note-demo-end').waitFor({ timeout: 60000 })
  await page.waitForTimeout(1500)
  await isolated(page, 'ln-demo-end', '[data-testid="long-note-demo-end"]')
  await ctx.close()
})

// 4. Echo at rest, its level sheet, a run: the turn's chip, Merc's lines
// between phrases, and the result.
await step('echo-run', async () => {
  const { ctx, page } = await open({ storage: SEEN })
  await room(page, 'echo-stars')
  await shot(page, 'echo-rest')
  said.push(`echo mic at rest: ${await mic(page, 'echo')}`)
  await byTest(page, 'echo-level').click()
  await page.waitForTimeout(1500)
  await shot(page, 'echo-level')
  await closeSheet(page)
  await byTest(page, 'echo-mic').click()
  await page.waitForTimeout(300)
  said.push(`echo mic opening: ${await mic(page, 'echo')}`)
  await page.waitForTimeout(1200)
  said.push(`echo mic after: ${await mic(page, 'echo')}`)
  const result = byTest(page, 'echo-result')
  const chips = []
  const lines = []
  let lastLine = null
  const end = Date.now() + 90000
  while (Date.now() < end && !(await result.isVisible().catch(() => false))) {
    const chip = await byTest(page, 'echo-chip').textContent().catch(() => null)
    if (chip !== null && chip !== '' && !chips.includes(chip)) {
      chips.push(chip)
      await page.waitForTimeout(250)
      await isolated(page, `echo-chip-${chips.length}`, '[data-testid="echo-chip"]')
      said.push(`echo mic in the turn: ${await mic(page, 'echo')}`)
    }
    const line = await byTest(page, 'echo-bubble').textContent().catch(() => null)
    if (line !== null && line !== '' && line !== lastLine && lines.length < 8) {
      lastLine = line
      lines.push(line)
      await page.waitForTimeout(250)
      await isolated(page, `echo-line-${lines.length}`, '[data-testid="echo-bubble"]')
    }
    await page.waitForTimeout(100)
  }
  said.push(`echo chips: ${JSON.stringify(chips)}`)
  said.push(`echo lines: ${JSON.stringify(lines)}`)
  await page.waitForTimeout(3000)
  await shot(page, 'echo-result')
  await isolated(page, 'echo-result-head', '[data-testid="echo-result"]')
  const detail = page.locator('[data-testid="echo-result-detail"]')
  if (await detail.isVisible().catch(() => false)) await isolated(page, 'echo-result-detail', '[data-testid="echo-result-detail"]')
  else log.push('no result detail')
  await isolated(page, 'echo-result-line', '[data-testid="echo-bubble"]')
  await ctx.close()
})

// 5. Echo with the microphone refused.
await step('echo-blocked', async () => {
  const { ctx, page } = await open({ storage: SEEN, mic: false })
  await room(page, 'echo-stars')
  await byTest(page, 'echo-mic').click()
  await page.waitForTimeout(4000)
  await shot(page, 'echo-blocked')
  await ctx.close()
})

// 6. Echo's demo on a first visit: its tooltips and its end card.
await step('echo-demo', async () => {
  const { ctx, page } = await open()
  await room(page, 'echo-stars', 1000)
  const tips = await follow(page, '[data-testid="echo-demo-tip"]', 'echo-tip', {
    max: 8,
    ms: 50000,
    until: () => byTest(page, 'echo-demo-end').isVisible().catch(() => false),
  })
  said.push(`echo tips: ${JSON.stringify(tips)}`)
  await byTest(page, 'echo-demo-end').waitFor({ timeout: 60000 })
  await page.waitForTimeout(1500)
  await isolated(page, 'echo-demo-end', '[data-testid="echo-demo-end"]')
  await ctx.close()
})

// 7. The Warm-up: Long note and Echo as its third and fourth stops, and
// Echo's stop sung through to the path's card.
await step('routine', async () => {
  const { ctx, page } = await open({ storage: SEEN })
  await room(page, 'warm-up-path', 4000)
  await byTest(page, 'warm-up-start').click({ force: true })
  await page.waitForTimeout(5000)
  for (const [prefix, name] of [['lip', 'skip'], ['ng', 'skip'], ['long-note', 'ln-stop'], ['echo', 'echo-stop']]) {
    const skip = byTest(page, `${prefix}-skip-stop`)
    await skip.waitFor({ timeout: 20000 })
    await page.waitForTimeout(1500)
    if (name !== 'skip') {
      await shot(page, name)
      await isolated(page, `${name}-chip`, `[data-testid="${prefix}-chip"]`)
      said.push(`${name} mic: ${await mic(page, prefix)}`)
    }
    if (prefix === 'echo') break
    await skip.click({ force: true })
    await page.waitForTimeout(2500)
    const next = byTest(page, 'warm-up-next')
    if (await next.isVisible().catch(() => false)) {
      await next.click({ force: true })
      await page.waitForTimeout(4000)
    }
  }
  await byTest(page, 'echo-mic').click()
  await byTest(page, 'echo-result').waitFor({ timeout: 90000 })
  await byTest(page, 'warm-up-card').waitFor({ timeout: 30000 })
  await page.waitForTimeout(2500)
  await isolated(page, 'warm-echo-card', '[data-testid="warm-up-card"]')
  await ctx.close()
})

writeFileSync(
  `${outDir}/log${ONLY ? '-' + ONLY.join('-') : ''}.txt`,
  [...said, '', `blocked: ${JSON.stringify([...blocked])}`, ...log].join('\n') + '\n',
)
console.log(said.join('\n'))
console.log('blocked', [...blocked], log)
await browser.close()
