// shots.mjs <baseUrl> <outDir>: the onboarding's screens and First note's
// room at 390 x 844 from a served store-contents bundle. Every request to a
// host other than 127.0.0.1 is refused and listed. The same script, the same
// seed and the same fake microphone for every bundle, so two runs compare
// pixel for pixel.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire('/home/user/wt/i18n-es-1/package.json')
const { chromium } = require('@playwright/test')

const [baseUrl, outDir] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
const EXE = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
const WAV = '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-1/tools/a3.wav'
const blocked = new Map()
const log = []

const browser = await chromium.launch({
  executablePath: EXE,
  args: [
    '--disable-webgl',
    '--disable-3d-apis',
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-audio-capture=${WAV}`,
    '--autoplay-policy=no-user-gesture-required',
    '--font-render-hinting=none',
  ],
})

/** A seeded Math.random, the same for every run. */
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

/** The test build's console handle counts log lines, so it is hidden. */
const HIDE = `[data-testid="portable-console-handle"]{visibility:hidden!important}
*{caret-color:transparent!important}`

async function context({ mic, storage = {} }) {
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
  await ctx.addInitScript(seeded)
  await ctx.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, value)
    }
  }, storage)
  const page = await ctx.newPage()
  page.on('pageerror', (error) => log.push(`pageerror: ${error.message}`))
  return { ctx, page }
}

async function settle(page, ms = 1200) {
  await page.waitForTimeout(ms)
  // The offline notice comes and goes on its own clock: wait it out.
  await page
    .locator('[data-testid="notice-pill"]')
    .waitFor({ state: 'detached', timeout: 15000 })
    .catch(() => log.push('notice pill still up'))
  await page.addStyleTag({ content: HIDE })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
}

async function shot(page, name) {
  await settle(page)
  await page.screenshot({ path: `${outDir}/${name}.png` })
  const said = await page
    .locator('[data-testid="onboarding-said"], [data-testid="first-note-said"]')
    .first()
    .textContent({ timeout: 500 })
    .catch(() => null)
  log.push(`${name}: ${said ?? ''}`)
}

const byId = (page, id) => page.locator(`[data-testid="${id}"]`).first()
const tap = (page, id) => byId(page, id).click({ force: true })

async function toSing(page) {
  await page.goto(baseUrl)
  await page.waitForTimeout(2500)
  await page
    .locator('[data-testid="shell-dock"]')
    .getByText('Sing', { exact: true })
    .first()
    .click()
  await page.waitForTimeout(2500)
}

async function step(label, run) {
  try {
    await run()
  } catch (error) {
    log.push(`FAILED ${label}: ${String(error.message).slice(0, 200)}`)
  }
}

// 1. The first beat: the ask, the skip question, a note named, the range.
await step('first beat and range', async () => {
  const { ctx, page } = await context({ mic: true })
  await toSing(page)
  await byId(page, 'native-onboarding').waitFor()
  await page.waitForTimeout(4000)
  await shot(page, 'onb-01-first-note-ask')
  await tap(page, 'onboarding-mic')
  await byId(page, 'onboarding-find-range').waitFor({ timeout: 20000 })
  await page.waitForTimeout(1500)
  await shot(page, 'onb-03-note-named')
  // Not now sits in a top bar that is inert while it is away; it is asked
  // the way a tap asks it once the bar is back.
  const reachable = await page
    .waitForFunction(
      () => {
        for (
          let at = document.querySelector('[data-testid="onboarding-not-now"]');
          at !== null;
          at = at.parentElement
        ) {
          if (at.inert) return false
        }
        return true
      },
      null,
      { timeout: 15000 },
    )
    .then(() => true)
    .catch(() => false)
  if (!reachable) log.push('Not now was still in an inert bar: clicked in the page')
  await page.evaluate(() =>
    document.querySelector('[data-testid="onboarding-not-now"]').click(),
  )
  await page.locator('[role="alertdialog"]').waitFor()
  await shot(page, 'onb-02-skip-ask')
  await tap(page, 'confirm-cancel')
  await page.waitForTimeout(1200)
  await tap(page, 'onboarding-find-range')
  await page.waitForTimeout(2500)
  await shot(page, 'onb-04-range-ask')
  await tap(page, 'onboarding-mic')
  await page.waitForTimeout(16000)
  await shot(page, 'onb-05-range-held-note')
  await ctx.close()
})

// 2. Skip for now: Merc's word, then the sung line's ask.
await step('skip to the line', async () => {
  const { ctx, page } = await context({ mic: true })
  await toSing(page)
  await byId(page, 'native-onboarding').waitFor()
  await page.waitForTimeout(3000)
  await tap(page, 'onboarding-mic')
  await byId(page, 'onboarding-skip').waitFor({ timeout: 20000 })
  await tap(page, 'onboarding-skip')
  await byId(page, 'onboarding-sung-line').waitFor({ timeout: 20000 })
  await page.waitForTimeout(2500)
  await shot(page, 'onb-06-line-ask')
  await ctx.close()
})

// 3. A refused mic, then the way on without it.
await step('mic refused', async () => {
  const { ctx, page } = await context({ mic: false })
  await toSing(page)
  await byId(page, 'native-onboarding').waitFor()
  await page.waitForTimeout(3000)
  await tap(page, 'onboarding-mic')
  await byId(page, 'onboarding-without-mic').waitFor({ timeout: 20000 })
  await page.waitForTimeout(1500)
  await shot(page, 'onb-07-mic-refused')
  await ctx.close()
})

// 4. A range kept on this phone before: See my voice, and the reveal.
await step('reveal from a kept range', async () => {
  const kept = JSON.stringify([
    {
      id: 'kept-before',
      summary: {
        lowMidi: 40,
        highMidi: 67,
        semitones: 27,
        accuracy: null,
        steadiness: null,
      },
      twin: 'Paul Robeson',
      source: 'onboarding',
      takenAt: '2026-10-18T09:00:00.000Z',
      madeBy: 'anonymous',
    },
  ])
  const { ctx, page } = await context({
    mic: true,
    storage: { 'mercurypitch.voiceprints.v1': kept },
  })
  await toSing(page)
  await byId(page, 'native-onboarding').waitFor()
  await page.waitForTimeout(3000)
  await tap(page, 'onboarding-mic')
  await byId(page, 'onboarding-see-saved').waitFor({ timeout: 20000 })
  await page.waitForTimeout(1500)
  await shot(page, 'onb-08-note-named-range-kept')
  const saved = byId(page, 'onboarding-see-saved')
  if ((await saved.count()) > 0) {
    await tap(page, 'onboarding-see-saved')
    await page.waitForTimeout(6000)
    await shot(page, 'onb-09-reveal')
  } else {
    log.push('no See my voice for a kept range on the first beat')
  }
  await ctx.close()
})

// 5. First note's room: at rest, its Songs sheet and its help.
await step('First note room', async () => {
  const { ctx, page } = await context({
    mic: true,
    storage: {
      'mp:native-onboarding': 'done',
      mp_first_note_demo_seen: 'true',
    },
  })
  await toSing(page)
  await tap(page, 'sing-exercise-browse')
  await page.waitForTimeout(1500)
  await page
    .locator('[data-testid="sing-exercise-card"]', { hasText: 'First note' })
    .first()
    .click({ force: true })
  await byId(page, 'first-note-mic').waitFor({ timeout: 20000 })
  await page.waitForTimeout(4000)
  await shot(page, 'fn-01-room')
  await tap(page, 'first-note-songs')
  await byId(page, 'first-note-songs-sheet').waitFor()
  await page.waitForTimeout(1500)
  await shot(page, 'fn-02-songs-sheet')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1200)
  const help = page.locator('[aria-label="How First note works"]').first()
  if ((await help.count()) > 0) {
    await help.click({ force: true })
    await byId(page, 'first-note-help-sheet').waitFor()
    await page.waitForTimeout(1500)
    await shot(page, 'fn-03-help-sheet')
  } else {
    log.push('no help button by its label')
  }
  await ctx.close()
})

await browser.close()
log.push(
  `refused hosts: ${[...blocked].map(([host, n]) => `${host} (${n})`).join(', ') || 'none'}`,
)
writeFileSync(`${outDir}/log.txt`, `${log.join('\n')}\n`)
console.log(log.join('\n'))
