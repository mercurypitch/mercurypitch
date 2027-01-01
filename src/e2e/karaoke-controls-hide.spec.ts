// ============================================================
// Karaoke Night's stage: controls that hide while a song plays
// ============================================================
//
// What needs a real browser, on a phone upright and on its side, a tablet, a
// computer and televisions of three sizes:
//   - with lyrics, the controls lie over them and go after 4 s (5 s on a
//     television), and no word moves by a pixel, going or coming back;
//   - no control covers another, and a finger has 44 px for each;
//   - while they are away, a touch on a line only brings them back; on a phone
//     held upright, Pause and the song's line stay and work at the first touch
//     (the wide stage's row goes whole: karaoke-lyrics-room.spec.ts);
//   - a remote's first arrow only brings them back, its focus where it was;
//   - without lyrics the finder is between the controls, and nothing goes;
//   - with motion off they fade where they stand;
//   - a sung line goes whole: neither the head, nor the pitch strip, nor the
//     window's edge cuts one.
// The rules themselves are in src/lib/stage-controls-hider.test.ts.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { away, controlsFit, FITS, here, openZenStage, playedTo, playTheLongLine, settled, STAGE, wordsAt, } from './helpers/karaoke-zen-stage'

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
})

/** The lines in sight that start above `edge`, a part of the stage or its top:
    what stands there would cut them. */
function linesCutAt(page: Page, edge: string | null): Promise<string[]> {
  return page.evaluate(
    ([sel, part]) => {
      const stage = document.querySelector<HTMLElement>(sel!)!
      const from =
        part === null
          ? 0
          : stage.querySelector(part!)!.getBoundingClientRect().bottom
      return [...stage.querySelectorAll<HTMLElement>('p')]
        .filter((line) => Number(getComputedStyle(line).opacity) > 0)
        .filter((line) => line.getBoundingClientRect().top < from)
        .map((line) => line.textContent ?? '')
    },
    [STAGE, edge],
  )
}

/** Sings a line with the microphone on, and expects every line to stand whole
    under the pitch strip or to be gone, the one being sung in full view. */
async function expectNoLineCut(page: Page): Promise<void> {
  const stage = page.locator(STAGE)
  await stage.locator('[data-tour="karaoke.mic"]').click()
  await expect(stage.locator('canvas')).toBeVisible()
  await playTheLongLine(page)

  expect(await linesCutAt(page, 'canvas')).toEqual([])
  await expect(
    stage.locator('p', { hasText: 'So take the long way home' }),
  ).toHaveCSS('opacity', '1')
}

async function expectNoWordMoves(page: Page): Promise<void> {
  const before = await wordsAt(page)
  const size = page.viewportSize()!
  expect(before[0]).toEqual([0, 0, size.width, size.height])
  expect(await linesCutAt(page, 'button')).toEqual([])
  await away(page)
  await settled(page)
  expect(await wordsAt(page)).toEqual(before)
  expect(await linesCutAt(page, null)).toEqual([])
}

test.describe('with a finger', () => {
  test.use({ hasTouch: true, isMobile: true })

  for (const viewport of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
    { width: 568, height: 320 },
    { width: 844, height: 390 },
  ]) {
    test(`on a phone at ${viewport.width}x${viewport.height} the controls fit, go, and move no word @smoke`, async ({
      page,
    }) => {
      await openZenStage(page, { viewport })
      await playTheLongLine(page)
      expect(await controlsFit(page)).toEqual(FITS)
      await expectNoWordMoves(page)
    })
  }

  for (const viewport of [
    { width: 820, height: 1180 },
    { width: 1180, height: 820 },
  ]) {
    test(`on a tablet at ${viewport.width}x${viewport.height} the controls fit, and go`, async ({
      page,
    }) => {
      await openZenStage(page, { viewport })
      await playTheLongLine(page)
      expect(await controlsFit(page)).toEqual(FITS)
      await away(page)
    })
  }

  test('a touch on a line brings the controls back, and the song plays on from where it was @smoke', async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 390, height: 844 } })
    await playTheLongLine(page)
    await away(page)
    const line = page
      .locator(STAGE)
      .locator('p', { hasText: 'One more chorus before the landing bell' })

    await line.tap()
    await here(page)
    expect(await playedTo(page)).toBeLessThan(30)

    await line.tap()
    await expect.poll(() => playedTo(page)).toBeGreaterThanOrEqual(35)
  })

  test('Pause works at the first touch while the rest is away', async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 390, height: 844 } })
    await playTheLongLine(page)
    await away(page)

    await page.locator(STAGE).getByRole('button', { name: 'Pause' }).tap()

    await expect(
      page.locator(STAGE).getByRole('button', { name: 'Play' }),
    ).toBeVisible()
    await here(page)
  })

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    test(`a near miss beside Pause at ${viewport.width}x${viewport.height} is not a tap on the words behind it @smoke`, async ({
      page,
    }) => {
      await openZenStage(page, { viewport })
      await playTheLongLine(page)
      const box = (await page
        .locator(STAGE)
        .getByRole('button', { name: 'Pause' })
        .boundingBox())!

      for (const [x, y] of [
        [box.x - 5, box.y + 4],
        [box.x + box.width + 5, box.y + box.height - 4],
      ] as const) {
        await page.touchscreen.tap(x, y)
      }

      const at = await playedTo(page)
      expect([at >= 18, at < 29]).toEqual([true, true])
    })
  }

  test("upright, the song's line answers the first touch while the rest is away @smoke", async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 390, height: 844 } })
    await playTheLongLine(page)
    await away(page)
    await settled(page)
    const line = page
      .locator(STAGE)
      .getByRole('slider', { name: 'Playback position' })
    const box = (await line.boundingBox())!

    await page.touchscreen.tap(box.x + box.width * 0.75, box.y + box.height / 2)

    await expect.poll(() => playedTo(page)).toBeGreaterThanOrEqual(44)
    expect(await playedTo(page)).toBeLessThan(49)
  })

  for (const viewport of [
    { width: 320, height: 454 },
    { width: 390, height: 844 },
    { width: 568, height: 320 },
    { width: 844, height: 390 },
  ]) {
    test(`with the microphone on at ${viewport.width}x${viewport.height} the pitch strip cuts no line @smoke`, async ({
      page,
    }) => {
      await openZenStage(page, { viewport })
      await expectNoLineCut(page)
    })
  }

  test('the longest line in the largest letters begins under the pitch strip @smoke', async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 320, height: 568 } })
    const stage = page.locator(STAGE)
    await stage.locator('[data-tour="karaoke.mic"]').click()
    await expect(stage.locator('canvas')).toBeVisible()
    await playTheLongLine(page)
    const sung = stage.locator('p', { hasText: 'So take the long way home' })
    // As tall as a line of six rows in the app's large letters.
    await sung.evaluate((el) => {
      el.style.paddingBottom = '320px'
    })
    await page.setViewportSize({ width: 320, height: 560 })
    await settled(page)

    const strip = (await stage.locator('canvas').boundingBox())!
    const line = (await sung.boundingBox())!
    expect(line.y).toBeGreaterThanOrEqual(strip.y + strip.height)
  })

  test("the singer's level answers a finger @smoke", async ({ page }) => {
    await openZenStage(page, { viewport: { width: 390, height: 844 } })
    const level = page.locator(STAGE).getByRole('button', { name: /^Singer: / })
    const before = await level.getAttribute('aria-pressed')

    await level.tap()

    await expect(level).not.toHaveAttribute('aria-pressed', before ?? '')
  })

  test('on the lowest screen the line being sung stands clear of the controls @smoke', async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 320, height: 454 } })
    await playTheLongLine(page)
    const stage = page.locator(STAGE)
    const line = (await stage
      .locator('p', { hasText: 'So take the long way home' })
      .boundingBox())!
    const level = (await stage.getByTestId('mobile-music-level').boundingBox())!
    const back = (await stage
      .getByRole('button', { name: 'Back', exact: true })
      .boundingBox())!

    expect(line.y).toBeGreaterThanOrEqual(back.y + back.height)
    expect(line.y + line.height).toBeLessThanOrEqual(level.y)
  })

  test('turned in the middle of a line, the phone keeps that line in its place', async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 390, height: 844 } })
    await playTheLongLine(page)

    await page.setViewportSize({ width: 844, height: 390 })

    const line = page
      .locator(STAGE)
      .locator('p', { hasText: 'So take the long way home' })
    await expect
      .poll(async () => {
        const box = (await line.boundingBox())!
        // 39% of the height: two lines to come fit under it.
        return Math.abs(box.y + box.height / 2 - 152)
      })
      .toBeLessThan(20)
    await settled(page)
    expect(await controlsFit(page)).toEqual(FITS)
  })

  test('a song without lyrics keeps its controls: the finder stands between them @smoke', async ({
    page,
  }) => {
    await openZenStage(page, {
      viewport: { width: 390, height: 844 },
      noLyrics: true,
    })
    await page.locator(STAGE).getByRole('button', { name: 'Play' }).tap()
    await expect
      .poll(() => playedTo(page), { timeout: 15_000 })
      .toBeGreaterThanOrEqual(6)
    await here(page)
    await expect(
      page.locator(STAGE).getByRole('button', { name: 'Paste lyrics' }),
    ).toBeInViewport({ ratio: 1 })
  })
})

test.describe('at a desk', () => {
  for (const viewport of [
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ]) {
    test(`at ${viewport.width}x${viewport.height} the controls fit, go without moving a word, and come back with the mouse @smoke`, async ({
      page,
    }) => {
      await openZenStage(page, { viewport })
      await playTheLongLine(page)
      expect(await controlsFit(page)).toEqual(FITS)
      await expectNoWordMoves(page)

      await page.mouse.move(400, 400)
      await page.mouse.move(440, 400)
      await here(page)
    })
  }

  test('with motion off they fade where they stand', async ({ page }) => {
    await openZenStage(page, {
      viewport: { width: 390, height: 844 },
      reducedMotion: true,
    })
    await playTheLongLine(page)
    await away(page)
    await settled(page)

    const head = page
      .locator(STAGE)
      .getByRole('button', { name: 'Back', exact: true })
      .locator('..')
    expect(
      await head.evaluate((el) => {
        const style = getComputedStyle(el)
        return {
          opacity: style.opacity,
          moved: new DOMMatrix(style.transform).m42,
          lasts: style.transitionDuration.split(', ')[0],
        }
      }),
    ).toEqual({ opacity: '0', moved: 0, lasts: '0.12s' })
  })
})

test.describe('on a television', () => {
  test('with the microphone on the pitch strip cuts no line', async ({
    page,
  }) => {
    await openZenStage(page, {
      viewport: { width: 1920, height: 1080 },
      tv: true,
    })
    await expectNoLineCut(page)
  })

  for (const viewport of [
    { width: 960, height: 540 },
    { width: 1280, height: 720 },
    { width: 1920, height: 1080 },
  ]) {
    test(`at ${viewport.width}x${viewport.height} the controls go after 5 s, and the first arrow only brings them back @smoke`, async ({
      page,
    }) => {
      await openZenStage(page, { viewport, tv: true })
      await playTheLongLine(page)
      expect(await controlsFit(page)).toEqual(FITS)
      const back = page
        .locator(STAGE)
        .getByRole('button', { name: 'Back', exact: true })
      await back.focus()
      await page.keyboard.press('Shift')
      await expectNoWordMoves(page)
      await expect(back).toBeFocused()

      await page.keyboard.press('ArrowDown')

      await here(page)
      await expect(back).toBeFocused()
    })
  }
})
