// ============================================================
// Karaoke Night on its side: the words have the room
// ============================================================
//
// A tablet held sideways, with the browser's own bars, leaves the stage about
// 680 px. With the microphone on, the singer saw the line being sung and half
// of the next one (owner, 1 Jan 2027). What needs a real browser:
//   - while the controls are away the whole row is, and three whole lines can
//     be read from the one being sung on; two or three while the controls are
//     there;
//   - that line stands where it stood, to the pixel, and nothing covers it;
//   - a touch where the row was, or on the song's line at the foot, only
//     brings the row back, and a swipe from there leaves the song alone;
//   - the longest line in the largest letters still fits.
// The rest of the hiding is in karaoke-controls-hide.spec.ts.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { away, controlsFit, FITS, here, linesToRead, openZenStage, playedTo, settled, STAGE, WORDY_LINES, wordsAt, } from './helpers/karaoke-zen-stage'

test.use({
  serviceWorkers: 'block',
  launchOptions: {
    args: [
      '--mute-audio',
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
    ],
  },
  permissions: ['microphone'],
  hasTouch: true,
  isMobile: true,
})

// The first time the microphone is on, a notice says why the music got quieter,
// and the controls stay for as long as it does. Here it has been said.
test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    localStorage.setItem('sm-music-level-hint-seen', 'true')
  }),
)

/** The room the cookie question takes on a wide window, in px. */
const COOKIE_ROOM = 99

const line = (page: Page, words: string) =>
  page.locator(STAGE).locator('p', { hasText: words })

/** Sings the song's first line, for 15 s, with the microphone on or off. */
async function singWordy(page: Page, mic: boolean): Promise<void> {
  const stage = page.locator(STAGE)
  if (mic) {
    await stage.locator('[data-tour="karaoke.mic"]').click()
    await expect(stage.locator('canvas')).toBeVisible()
  }
  await line(page, WORDY_LINES[0]).click()
  await stage.getByRole('button', { name: 'Play' }).click()
  await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible()
  await settled(page)
}

/** The line being sung begins under the strip and ends above the row. */
async function expectSungLineClear(page: Page): Promise<void> {
  const stage = page.locator(STAGE)
  const sung = (await line(page, WORDY_LINES[0]).boundingBox())!
  const strip = (await stage.locator('canvas').boundingBox())!
  const seek = (await stage
    .getByRole('slider', { name: 'Playback position' })
    .boundingBox())!
  expect(sung.y).toBeGreaterThanOrEqual(strip.y + strip.height)
  expect(sung.y + sung.height).toBeLessThanOrEqual(seek.y)
}

for (const { width, height, shown, smoke } of [
  { width: 1280, height: 800, shown: 2, smoke: '' },
  { width: 1280, height: 680, shown: 2, smoke: ' @smoke' },
  { width: 1180, height: 820, shown: 3, smoke: '' },
  { width: 1180, height: 700, shown: 2, smoke: '' },
  { width: 1024, height: 768, shown: 3, smoke: ' @smoke' },
]) {
  test(`with the microphone on at ${width}x${height} ${shown} lines can be read with the controls there, 3 without, and none moves${smoke}`, async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width, height }, wordy: true })
    await singWordy(page, true)
    expect(await controlsFit(page)).toEqual(FITS)
    await expectSungLineClear(page)
    expect(await linesToRead(page)).toBeGreaterThanOrEqual(shown)
    const before = await wordsAt(page)

    await away(page)
    await settled(page)

    expect(await wordsAt(page)).toEqual(before)
    await expectSungLineClear(page)
    expect(await linesToRead(page)).toBeGreaterThanOrEqual(3)
  })
}

test('with the cookie question open nothing lies over the line being sung or over a control', async ({
  page,
}) => {
  await openZenStage(page, {
    viewport: { width: 1280, height: 680 },
    wordy: true,
  })
  await page.evaluate((room) => {
    document.documentElement.style.setProperty(
      '--consent-banner-space',
      `${room}px`,
    )
  }, COOKIE_ROOM)
  await singWordy(page, true)

  expect(await controlsFit(page)).toEqual(FITS)
  await expectSungLineClear(page)
  expect(await linesToRead(page)).toBeGreaterThanOrEqual(2)
  const seek = page
    .locator(STAGE)
    .getByRole('slider', { name: 'Playback position' })
    .locator('div')
    .first()
  await away(page)
  await settled(page)
  expect(await linesToRead(page)).toBeGreaterThanOrEqual(3)
  const track = (await seek.boundingBox())!
  expect(track.y + track.height).toBeLessThanOrEqual(680 - COOKIE_ROOM)
})

test('the longest line in the largest letters stands whole between the strip and the controls', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('sm-zen-lyrics-size', 'bigger')
  })
  await openZenStage(page, {
    viewport: { width: 1280, height: 680 },
    wordy: true,
  })
  const stage = page.locator(STAGE)
  await stage.locator('[data-tour="karaoke.mic"]').click()
  await expect(stage.locator('canvas')).toBeVisible()
  await line(page, WORDY_LINES[3]).click()
  await stage.getByRole('button', { name: 'Play' }).click()
  await settled(page)

  const sung = (await line(page, WORDY_LINES[3]).boundingBox())!
  const strip = (await stage.locator('canvas').boundingBox())!
  const words = (await wordsAt(page))[0]!
  const size = await line(page, WORDY_LINES[3]).evaluate((el) =>
    Number.parseFloat(getComputedStyle(el).fontSize),
  )
  expect(sung.height).toBeGreaterThan(size * 1.22 * 2.5)
  expect(sung.y).toBeGreaterThanOrEqual(strip.y + strip.height)
  expect(sung.x + sung.width).toBeLessThanOrEqual(words[2]!)
  expect(await linesToRead(page)).toBeGreaterThanOrEqual(1)
})

/** Where a finger lands on the song's line once it lies at the foot, and on the
    lower edge of a button whose row is away. */
for (const viewport of [
  { width: 1280, height: 680 },
  { width: 844, height: 390 },
]) {
  test(`at ${viewport.width}x${viewport.height} a touch where the row was brings it back and does nothing else @smoke`, async ({
    page,
  }) => {
    // Three times the 4 s until the controls go.
    test.setTimeout(60_000)
    await openZenStage(page, { viewport, wordy: true })
    await singWordy(page, false)
    const stage = page.locator(STAGE)
    const pause = stage.getByRole('button', { name: 'Pause' })
    const row = pause.locator('..').locator('..')
    const mic = stage.locator('[data-tour="karaoke.mic"]')
    const lowerEdge = async (button: Locator) => {
      const box = (await button.boundingBox())!
      return { x: box.x + box.width / 2, y: box.y + box.height - 4 }
    }
    const fingers = [
      await lowerEdge(pause),
      await lowerEdge(mic),
      { x: viewport.width * 0.8, y: viewport.height - 14 },
    ]
    for (const { x, y } of fingers) {
      await away(page)
      await settled(page)
      await expect(row).toHaveCSS('opacity', '0')
      const at = await playedTo(page)

      await page.touchscreen.tap(x, y)

      await here(page)
      await settled(page)
      await expect(pause).toBeVisible()
      await expect(mic).toHaveAttribute('aria-pressed', 'false')
      const now = await playedTo(page)
      expect(now).toBeGreaterThanOrEqual(at)
      expect(now).toBeLessThan(at + 4)
    }
    await pause.tap()
    await expect(stage.getByRole('button', { name: 'Play' })).toBeVisible()
  })
}

test('a swipe up from the foot leaves the song where it is', async ({
  page,
}) => {
  await openZenStage(page, {
    viewport: { width: 1280, height: 680 },
    wordy: true,
  })
  await singWordy(page, false)
  await away(page)
  await settled(page)
  const seek = page
    .locator(STAGE)
    .getByRole('slider', { name: 'Playback position' })
  const box = (await seek.boundingBox())!
  expect(box.y + box.height / 2).toBeGreaterThan(680 - 24)
  const at = await playedTo(page)

  const finger = await page.context().newCDPSession(page)
  const x = box.x + box.width * 0.8
  const touch = (type: string, y?: number) =>
    finger.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: y === undefined ? [] : [{ x, y }],
    })
  await touch('touchStart', 680 - 14)
  for (let y = 650; y > 500; y -= 15) await touch('touchMove', y)
  await touch('touchEnd')

  await here(page)
  await settled(page)
  const now = await playedTo(page)
  expect(now).toBeGreaterThanOrEqual(at)
  expect(now).toBeLessThan(at + 4)
})
