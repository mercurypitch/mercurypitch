// ============================================================
// Karaoke Night's stage: controls that hide while a song plays
// ============================================================
//
// What needs a real browser, on a phone upright and on its side, a tablet, a
// computer and televisions of three sizes:
//   - with lyrics, the controls lie over them and go after 4 s (5 s on a
//     television), and no word moves by a pixel, going or coming back;
//   - no control covers another, and a finger has 44 px for each;
//   - while they are away, a touch on a line only brings them back, and
//     Pause, which stays, works at the first touch;
//   - a remote's first arrow only brings them back, its focus where it was;
//   - without lyrics the finder is between the controls, and nothing goes;
//   - with motion off they fade where they stand;
//   - a sung line goes whole: neither the head, nor the pitch strip, nor the
//     window's edge cuts one.
// The rules themselves are in src/lib/stage-controls-hider.test.ts.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { writeToneWav } from './helpers/tone-wav'

const STAGE = '[data-testid="karaoke-mobile-stage"]'

const INVENTED_MANIFEST = {
  title: 'Late Ferry Home',
  artist: 'Odd Harbor',
  attribution: {
    text: 'Invented test track by Odd Harbor',
    url: 'https://example.invalid/late-ferry-home',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  stems: {
    vocal: '/demo/late-ferry-home/vocal.m4a',
    instrumental: '/demo/late-ferry-home/instrumental.m4a',
  },
  lyrics: '/demo/late-ferry-home/lyrics.lrc',
  durationSec: 60,
}

const INVENTED_LRC = [
  '[00:00.20]Last ferry out, the deck still warm from summer',
  '[00:04.00]You name the lights along the harbor wall',
  '[00:08.50]I hum the part I never could remember',
  '[00:13.00]You sing it back and keep the line in time',
  '[00:18.00]So take the long way home across the bay',
  '[00:29.00]Let the water keep the beat tonight',
  '[00:35.00]One more chorus before the landing bell',
  '[00:42.00]And your voice right next to mine',
].join('\n')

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

async function openZenStage(
  page: Page,
  options: {
    viewport: { width: number; height: number }
    tv?: boolean
    reducedMotion?: boolean
    /** The song has none: the stage shows the finder. */
    noLyrics?: boolean
  },
): Promise<void> {
  await page.setViewportSize(options.viewport)
  if (options.reducedMotion === true) {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  }
  const tone = writeToneWav(220, 60)

  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => {
      const url = route.request().url()
      if (url.includes('/api/')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: '{}',
        })
      }
      return route.abort()
    },
  )
  await page.route('**/api/demo-songs', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ songs: [INVENTED_MANIFEST] }),
    }),
  )
  await page.route('**/karaoke-demo-song.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(INVENTED_MANIFEST),
    }),
  )
  await page.route('**/demo/**/*.m4a', (route) =>
    route.fulfill({ path: tone, contentType: 'audio/wav' }),
  )
  await page.route('**/demo/**/lyrics.lrc', (route) =>
    options.noLyrics === true
      ? route.fulfill({ status: 404, body: '' })
      : route.fulfill({
          status: 200,
          contentType: 'text/plain; charset=utf-8',
          body: INVENTED_LRC,
        }),
  )

  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    localStorage.setItem('pitchperfect_onboarding_done', '1')
    localStorage.setItem('pitchperfect_kn_tour_offered', '1')
    // Clear any prior device override so non-TV tests stay clean.
    sessionStorage.removeItem('mp_device_override')
  })

  const query = new URLSearchParams({
    session: 'karaoke-night-demo',
    zen: '1',
  })
  if (options.tv === true) query.set('device', 'tv')

  await page.goto(`/karaoke-night?${query.toString()}`)

  const stage = page.locator(STAGE)
  await expect(stage).toBeVisible({ timeout: 25_000 })
  await expect(stage).toContainText(
    options.noLyrics === true ? 'No synced lyrics yet' : 'Last ferry out',
    { timeout: 20_000 },
  )
  await expect(stage.getByRole('button', { name: 'Play' })).toBeEnabled({
    timeout: 20_000,
  })
}

/** Until every fade and glide of the stage is over, and the words stand still. */
function settled(page: Page): Promise<void> {
  return page.evaluate(async (sel) => {
    const stage = document.querySelector<HTMLElement>(sel)!
    const words = stage.querySelector('p')!
    const frame = (): Promise<number> =>
      new Promise((resolve) => requestAnimationFrame(resolve))
    let still = 0
    let last = Number.NaN
    while (still < 12) {
      await frame()
      const moving = stage
        .getAnimations({ subtree: true })
        .some((a) => a instanceof CSSTransition && a.playState === 'running')
      const top = words.getBoundingClientRect().top
      still = !moving && top === last ? still + 1 : 0
      last = top
    }
  }, STAGE)
}

/** Where the song is, in seconds. */
const playedTo = async (page: Page): Promise<number> =>
  Number(
    await page
      .locator(STAGE)
      .getByRole('slider', { name: 'Playback position' })
      .getAttribute('aria-valuenow'),
  )

/** Plays from a line that is sung for 11 s, so no scroll falls into a
    comparison of before and after. */
async function playTheLongLine(page: Page): Promise<void> {
  const stage = page.locator(STAGE)
  await stage.locator('p', { hasText: 'So take the long way home' }).click()
  await stage.getByRole('button', { name: 'Play' }).click()
  await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible()
  await settled(page)
}

const away = (page: Page): Promise<void> =>
  expect(page.locator(STAGE)).toHaveAttribute('data-controls-hidden', 'true', {
    timeout: 8000,
  })
const here = (page: Page): Promise<void> =>
  expect(page.locator(STAGE)).not.toHaveAttribute(
    'data-controls-hidden',
    'true',
  )

/** Where every line of the song stands, and the box they scroll in. */
function wordsAt(page: Page): Promise<number[][]> {
  return page.evaluate((sel) => {
    const lines = [...document.querySelectorAll<HTMLElement>(`${sel} p`)]
    return [lines[0]!.parentElement!, ...lines].map((el) => {
      const r = el.getBoundingClientRect()
      return [r.left, r.top, r.width, r.height]
    })
  }, STAGE)
}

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

interface StageFit {
  /** Pairs of controls that lie over one another. */
  covering: string[]
  /** Controls past the window's edge. */
  outside: string[]
  /** Controls smaller than a finger's 44 px. */
  small: string[]
  /** Controls whose middle something else takes the touch of. */
  buried: string[]
}

/** How the head's and the foot's controls fit, with their names. */
function controlsFit(page: Page): Promise<StageFit> {
  return page.evaluate((sel) => {
    const stage = document.querySelector<HTMLElement>(sel)!
    const parts = [
      ...stage.querySelectorAll<HTMLElement>('button, [role="slider"]'),
    ].filter((el) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && getComputedStyle(el).visibility !== 'hidden'
    })
    const name = (el: HTMLElement): string =>
      el.getAttribute('aria-label') ?? el.textContent?.trim() ?? ''
    const box = (el: HTMLElement): DOMRect => el.getBoundingClientRect()
    const covering: string[] = []
    for (const [i, a] of parts.entries()) {
      for (const b of parts.slice(i + 1)) {
        if (a.contains(b) || b.contains(a)) continue
        const [p, q] = [box(a), box(b)]
        const wide = Math.min(p.right, q.right) - Math.max(p.left, q.left)
        const high = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
        if (wide > 0.5 && high > 0.5) covering.push(`${name(a)} / ${name(b)}`)
      }
    }
    return {
      covering,
      outside: parts
        .filter((el) => {
          const r = box(el)
          return (
            r.left < 0 ||
            r.top < 0 ||
            r.right > innerWidth ||
            r.bottom > innerHeight
          )
        })
        .map(name),
      small: parts
        .filter((el) => Math.min(box(el).width, box(el).height) < 43.5)
        .map(name),
      buried: parts
        .filter((el) => {
          const r = box(el)
          const top = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          )
          return !el.matches(':disabled') && !el.contains(top)
        })
        .map(name),
    }
  }, STAGE)
}

const FITS: StageFit = { covering: [], outside: [], small: [], buried: [] }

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

  test('on its side, the line answers where the finger came down, though it is shorter with the controls back @smoke', async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width: 844, height: 390 } })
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
