// ============================================================
// The count-in: four full seconds, and nothing moves when it ends
// ============================================================
//
// On the first visit and in the Voice Mirror the singer sees one screen: what
// to sing, 4, 3, 2, 1 over the canvas, then the take on that same canvas. The
// unit tests hold the order of things; only a browser knows how long a number
// stood on the screen and whether the canvas moved when the count gave way to
// the take. Read frame by frame, on the narrowest phone, where a line that
// comes or goes pushes the most.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { fakeMicArgs, FRESH_VISITOR_INIT, TONE_NOTE, writeToneWav, } from './helpers/tone-wav'

const TONE_WAV = writeToneWav()

test.use({
  launchOptions: { args: fakeMicArgs(TONE_WAV) },
  permissions: ['microphone'],
  viewport: { width: 320, height: 640 },
})

interface Frame {
  t: number
  /** The number over the canvas, or null once the take is on. */
  count: string | null
  /** Where the canvas stands on the page. */
  top: number
  height: number
  /** The number's box lies inside the canvas's. */
  inside: boolean
  /** The words on the screen round it. */
  says: string
}

/** Notes every frame that shows the take's canvas, from the first one on. */
async function watch(page: Page): Promise<void> {
  await page.evaluate(() => {
    const frames: Frame[] = []
    ;(window as unknown as { takeFrames: Frame[] }).takeFrames = frames
    const look = (): void => {
      const stage = document.querySelector<HTMLElement>('[data-take-stage]')
      if (stage !== null) {
        const box = stage.getBoundingClientRect()
        const over = stage.querySelector('[aria-live]')
        const inside = [...(over?.children ?? [])].every((child) => {
          const part = child.getBoundingClientRect()
          return part.top >= box.top && part.bottom <= box.bottom
        })
        frames.push({
          t: performance.now(),
          count: over?.textContent?.match(/\d/u)?.[0] ?? null,
          top: box.top + window.scrollY,
          height: box.height,
          inside,
          says:
            stage.closest<HTMLElement>('[data-beat], .mirror-panel')
              ?.innerText ?? '',
        })
      }
      requestAnimationFrame(look)
    }
    look()
  })
}

/** One count and the first second of its take, held to the rule. */
async function expectOneStillScreen(page: Page): Promise<void> {
  const read = async (): Promise<Frame[]> =>
    page.evaluate(
      () => (window as unknown as { takeFrames: Frame[] }).takeFrames,
    )
  await expect
    .poll(
      async () => {
        const seen = await read()
        const first = seen.findIndex((frame) => frame.count === '1')
        const take = seen.find((f, i) => i > first && f.count === null)
        return first >= 0 && take !== undefined
          ? seen[seen.length - 1].t - take.t
          : 0
      },
      { timeout: 15000 },
    )
    .toBeGreaterThan(1000)

  const seen = await read()
  const counting = seen.filter((frame) => frame.count !== null)
  expect([...new Set(counting.map((frame) => frame.count))]).toEqual([
    '4',
    '3',
    '2',
    '1',
  ])
  for (const number of ['4', '3', '2', '1']) {
    const shown = counting.filter((frame) => frame.count === number)
    const next = seen.find((frame) => frame.t > shown[shown.length - 1].t)
    // Up to 100 ms of grace, for the frames a busy machine drops.
    expect((next?.t ?? 0) - shown[0].t, number).toBeGreaterThan(900)
  }
  expect(counting.every((frame) => frame.inside)).toBe(true)
  expect(counting.every((frame) => frame.says !== '')).toBe(true)
  expect(
    counting.filter((frame) => /\bsing\b|your turn/iu.test(frame.says)),
  ).toEqual([])
  // The canvas is where it was, to the pixel, a second into the take.
  const end = counting[counting.length - 1]
  const running = seen.filter(
    (frame) => frame.t > end.t && frame.t < end.t + 1000,
  )
  expect(new Set(running.map((frame) => Math.round(frame.top)))).toEqual(
    new Set([Math.round(end.top)]),
  )
  expect(new Set(running.map((frame) => Math.round(frame.height)))).toEqual(
    new Set([Math.round(end.height)]),
  )
}

test('the first voiceprint counts 4, 3, 2, 1 and the take begins where it stands', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.addInitScript(FRESH_VISITOR_INIT)
  await page.goto('/')
  await page.getByRole('button', { name: 'Sing one note' }).click()
  await page
    .getByRole('button', { name: /Allow microphone|Start listening/ })
    .click()
  await expect(page.locator('[data-beat="first-light"] h1')).toContainText(
    TONE_NOTE,
    { timeout: 20000 },
  )
  await page.getByRole('button', { name: 'Keep going' }).click()
  await page.getByRole('button', { name: 'Find my twin' }).click()
  const ready = page.getByRole('button', { name: "I'm ready" })
  await expect(ready).toBeVisible({ timeout: 15000 })
  await watch(page)
  await ready.click()
  await expectOneStillScreen(page)
})

test('the Voice Mirror counts 4, 3, 2, 1 and the take begins where it stands', async ({
  page,
}) => {
  test.setTimeout(60000)
  // Live, the worker answers this address with the mirror's document
  // (src/worker.ts); the server the tests run on doesn't know it.
  await page.route('**/free-sing', async (route) => {
    const mirror = new URL('/mirror', route.request().url()).href
    await route.fulfill({ response: await route.fetch({ url: mirror }) })
  })
  await page.goto('/free-sing')
  await watch(page)
  await page.getByRole('button', { name: /Just sing/ }).click()
  await expectOneStillScreen(page)
})
