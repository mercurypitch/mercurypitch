// ============================================================
// The Ear Quiz in a real browser: finite, on one screen, and a way on
// ============================================================
//
// EarQuizApp.test.tsx answers all 26 questions by their sound. What only a
// browser can say is here: that a round fits a phone with nothing to scroll,
// that each pad stands under the sound it answers for, that the instrument is
// drawn whole in its place and its words large enough to read, that nothing
// stands over a button, and where the result's two ways on lead and come back
// to.
//
// The page's clock is run by hand, so three minutes of listening take a few
// seconds, and the sound's clock goes with it.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

test.use({
  viewport: { width: 390, height: 664 },
  isMobile: true,
  hasTouch: true,
  contextOptions: { reducedMotion: 'reduce' },
})

/** Runs the page's clock by hand. The sound's own clock goes by it: one that
 *  stood still while seconds pass is stopped and waited for (quiz-audio.ts). */
async function clockByHand(page: Page): Promise<void> {
  await page.clock.install()
  await page.addInitScript(() => {
    Object.defineProperty(BaseAudioContext.prototype, 'currentTime', {
      get: () => performance.now() / 1000,
    })
  })
}

/** Opens the page on the result of a quiz finished in this tab before, as a
 *  reload does. The numbers are its answers (quiz-keep.ts). */
async function openResult(page: Page): Promise<void> {
  await page.goto('/ear-quiz')
  await page.evaluate(() =>
    sessionStorage.setItem(
      'earQuiz.finished.v1',
      '111101101101-11101101-111010',
    ),
  )
  await page.reload()
  await expect(page.locator('[data-screen="result"]')).toBeVisible()
  await expect(page.getByTestId('ear-quiz-card')).toBeVisible()
}

/** Production's Worker answers a drill's address with the app's shell
 *  (src/worker.ts). The e2e server has no such rule. */
async function serveDrills(page: Page): Promise<void> {
  await page.route('**/exercises/*', async (route) => {
    const shell = await route.fetch({
      url: new URL('/', route.request().url()).href,
    })
    await route.fulfill({ response: shell })
  })
}

/** Which of these buttons have something else at their middle, once scrolled
 *  to: a layout that lets two blocks meet, or a bar over them. */
const covered = (page: Page, ids: readonly string[]) =>
  page.evaluate(
    (names) =>
      names.filter((name) => {
        const button = document.querySelector(`[data-testid="${name}"]`)
        if (button === null) return true
        button.scrollIntoView({ block: 'center' })
        const { left, right, top, bottom } = button.getBoundingClientRect()
        const at = document.elementFromPoint(
          (left + right) / 2,
          (top + bottom) / 2,
        )
        return !button.contains(at)
      }),
    ids,
  )

const beat = (page: Page): Promise<string | null> =>
  page.locator('main').getAttribute('data-beat')

/** Runs the clock until the question on the stage is due its answer. */
async function hearOut(page: Page): Promise<void> {
  while ((await beat(page)) !== 'answer') await page.clock.runFor(400)
}

/** Answers `questions`, always with the first pad, and waits out the last. */
async function playRound(page: Page, questions: number): Promise<void> {
  for (let n = 0; n < questions; n++) {
    await hearOut(page)
    await page
      .getByTestId(/^ear-quiz-pad-/)
      .first()
      .tap()
  }
  while ((await beat(page)) === 'reveal') await page.clock.runFor(400)
}

/** What the page says in English, drawn or to a screen reader: every line
 *  with a word that no other language of the quiz has. */
const englishIn = (page: Page): Promise<string[]> =>
  page.locator('main').evaluate((main) => {
    const lines = [...main.querySelectorAll('*')].flatMap((el) => [
      el.getAttribute('aria-label') ?? '',
      ...[...el.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? ''),
    ])
    return lines.filter((line) =>
      /\b(?:the|of|which|your?|was|by|round|note|click)\b/iu.test(line),
    )
  })

/** How a round sits on the screen, in whole px. */
const layout = (page: Page) =>
  page.evaluate(() => {
    const box = (el: Element | null) => el?.getBoundingClientRect() ?? null
    const middle = (el: Element): number => {
      const { left, right } = el.getBoundingClientRect()
      return (left + right) / 2
    }
    /** What each pad answers for: how far off its middle it may stand. */
    const sounds = new Map<string, { at: number; within: number }>()
    // A click's rod by its number, and a tune's orb in its first row.
    for (const rod of document.querySelectorAll<SVGElement>('[data-rod]')) {
      sounds.set(rod.dataset.rod ?? '', { at: middle(rod), within: 2 })
    }
    for (const orb of document.querySelectorAll<SVGElement>('[data-row="1"]')) {
      const note = orb.querySelector('circle')
      if (note === null) continue
      sounds.set(orb.dataset.note ?? '', { at: middle(note), within: 2 })
    }
    const pads = [
      ...document.querySelectorAll<HTMLElement>(
        '[data-testid^="ear-quiz-pad-"]',
      ),
    ]
    // Two strings meet in one lens, so each stands over its own half: inside
    // its pad, and not at its middle.
    const strings = document.querySelectorAll<SVGElement>('[data-string]')
    for (const [i, string] of strings.entries()) {
      const within = (box(pads[i])?.width ?? 0) / 2
      sounds.set(`${i + 1}`, { at: middle(string), within })
    }
    const instrument = document.querySelector('[data-instrument]')
    const frame = box(instrument?.parentElement ?? null)
    const scale = (box(instrument)?.width ?? 0) / 390
    const rod = box(document.querySelector('[data-rod="6"]'))
    const root = document.documentElement
    return {
      scrolls: root.scrollHeight - root.clientHeight,
      sideways: root.scrollWidth - root.clientWidth,
      padsOffTheirSounds: pads.filter((pad) => {
        const sound = sounds.get(pad.dataset.testid?.split('-').pop() ?? '')
        return !sound || Math.abs(middle(pad) - sound.at) > sound.within
      }).length,
      /** Words on the drawing under 12 px as they reach the eye. */
      tooSmall: [...(instrument?.querySelectorAll('text') ?? [])].filter(
        (text) => parseFloat(getComputedStyle(text).fontSize) * scale < 12,
      ).length,
      // A rod's light and the rail under it end inside the drawing's frame:
      // the rail stands 24 of the drawing's px under the rod's own foot.
      rodCut:
        frame !== null && rod !== null
          ? rod.bottom + 16 > frame.bottom || rod.top < frame.top
          : false,
    }
  })

const FITS = {
  scrolls: 0,
  sideways: 0,
  padsOffTheirSounds: 0,
  tooSmall: 0,
  rodCut: false,
}

test('plays 26 questions on one screen each and ends in a result to pass on @smoke', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const thrown: string[] = []
  page.on('pageerror', (error) => thrown.push(error.message))
  await clockByHand(page)
  await page.goto('/ear-quiz')
  await page.getByTestId('ear-quiz-start').tap()

  for (const [round, questions, stage] of [
    ['tones', 12, 'pair-lens'],
    ['clicks', 8, 'grid-rods'],
    ['tune', 6, 'tune-rows'],
  ] as const) {
    await expect(page.locator('main')).toHaveAttribute('data-round', round)
    await expect(page.locator(`[data-instrument="${stage}"]`)).toBeVisible()
    await hearOut(page)
    expect(await layout(page), round).toEqual(FITS)
    await playRound(page, questions)
    if (round !== 'tune') await page.getByTestId('ear-quiz-next').tap()
  }

  await expect(page.locator('[data-screen="result"]')).toBeVisible()
  await expect(page.getByTestId('ear-quiz-card')).toBeVisible()
  await expect(page.getByTestId('ear-quiz-share')).toBeEnabled()
  await expect(page.getByTestId(/^ear-reading-/)).toHaveCount(3)
  // A reading's words stand on their mark, or against the end of the track.
  const off = await page.evaluate(() =>
    [...document.querySelectorAll('[data-track]')].map((track) => {
      const says = track.previousElementSibling?.getBoundingClientRect()
      const mark = track.querySelector('[data-mark]')?.getBoundingClientRect()
      const { left, right } = track.getBoundingClientRect()
      if (says === undefined || mark === undefined) return 0
      if (says.left - left < 1 || right - says.right < 1) return 0
      return Math.round(
        Math.abs((says.left + says.right - mark.left - mark.right) / 2),
      )
    }),
  )
  expect(off).toEqual([0, 0, 0])

  await page.getByTestId('ear-quiz-copy').tap()
  await expect(page.getByText(/^Link copied\./)).toBeVisible()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/\/ear-quiz\?ear=\d+c-\d+ms-\dn&utm_source=ear-quiz/)
  expect(thrown).toEqual([])
})

test('a small phone keeps its pads still and its words readable, whatever Merc says', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 560 })
  await clockByHand(page)
  await page.goto('/ear-quiz')
  await page.getByTestId('ear-quiz-start').tap()
  const first = page.getByTestId(/^ear-quiz-pad-/).first()

  // A miss comes soon to somebody who always taps the first pad, and its
  // verdict is the longest thing he says.
  let missed = false
  for (let n = 0; n < 12 && !missed; n++) {
    await hearOut(page)
    // The page's clock is turned by hand here, so this comes sooner than the
    // browser lets go of the pad tapped last, which is drawn a little smaller.
    await expect(first).toHaveCSS('transform', 'none')
    const before = await first.boundingBox()
    await first.tap()
    // Past the drawing's own reveal, where its words are.
    await page.clock.runFor(1_000)
    expect(await first.boundingBox()).toEqual(before)
    expect(await layout(page)).toEqual(FITS)
    missed = (await first.getAttribute('data-look')) === 'picked-wrong'
  }
  expect(missed).toBe(true)
})

const COOKIE_BAR = '#mp-consent-root > section'

/** This build has no Google tag and mounts no cookie bar, so one of its size
 *  stands in its root (cookie-bar.test.ts holds the rule to the real one). */
async function putUpCookieBar(page: Page): Promise<void> {
  await page.evaluate(() => {
    const root = document.createElement('div')
    root.id = 'mp-consent-root'
    const bar = document.createElement('section')
    bar.style.cssText = 'position: fixed; inset: auto 16px 16px; height: 139px'
    root.append(bar)
    document.body.append(root)
  })
  await expect(page.locator(COOKIE_BAR)).toHaveCount(1)
}

test('on a small phone the cookie bar steps aside once Start is tapped', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 560 })
  await clockByHand(page)
  await page.goto('/ear-quiz')
  await putUpCookieBar(page)
  const bar = page.locator(COOKIE_BAR)
  await expect(bar).toBeVisible()
  // It takes the page's face, and has none of its own.
  await expect(bar).toHaveCSS('font-family', /Inter/)

  await page.getByTestId('ear-quiz-start').tap()
  await expect(page.locator('main')).toHaveAttribute('data-round', 'tones')
  await expect(bar).toBeHidden()

  await playRound(page, 12)
  // The reading, the next rule and the way on are on one screen.
  await expect(page.getByTestId('ear-quiz-next')).toBeInViewport({ ratio: 1 })
  await expect(bar).toBeHidden()
})

test('and is back for the result', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 560 })
  await openResult(page)
  await putUpCookieBar(page)
  await expect(page.locator(COOKIE_BAR)).toBeVisible()
})

test('a language chosen on the result says the same result in it', async ({
  page,
}) => {
  await openResult(page)

  await page
    .getByRole('group', { name: 'Language' })
    .getByRole('button', { name: 'Español' })
    .tap()

  // The page loads again, and comes back to the result and not to the start.
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(page.locator('[data-screen="result"]')).toBeVisible()
  await expect(page.getByTestId('ear-quiz-card')).toBeVisible()
  expect(await englishIn(page)).toEqual([])
})

// Wide enough for two columns, and with no height for them.
for (const [width, height] of [
  [844, 390],
  [915, 412],
  [960, 475],
]) {
  test(`a phone on its side, ${width} by ${height}, has every button of the result in the clear`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await openResult(page)
    expect(
      await covered(page, [
        'ear-quiz-share',
        'ear-quiz-copy',
        'ear-quiz-drill',
        'ear-quiz-lab',
        'ear-quiz-again',
      ]),
    ).toEqual([])

    await page.goto('/ear-quiz?ear=9c-60ms-3n')
    const start = await page.getByTestId('ear-quiz-start').boundingBox()
    expect((start?.y ?? Infinity) + (start?.height ?? 0)).toBeLessThan(height)
  })
}

test('a browser with no Web Audio is told so by Start, and stays on the page', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'AudioContext')
    Reflect.deleteProperty(window, 'webkitAudioContext')
  })
  await page.goto('/ear-quiz')
  await page.getByTestId('ear-quiz-start').tap()
  await expect(page.getByTestId('ear-quiz-practical')).toHaveText(
    /cannot make the quiz's sounds/,
  )
  await expect(page.getByTestId('ear-quiz-start')).toBeVisible()
})

test('the drill comes back to the result it was opened from', async ({
  page,
}) => {
  await serveDrills(page)
  await openResult(page)
  const name = await page.getByRole('heading', { level: 1 }).innerText()
  await page.getByTestId('ear-quiz-drill').tap()
  await expect(
    page.getByRole('button', { name: /^Practice run/ }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/ear-lab#\/ear-lab$/u)
  // One press: the drill is one entry in the history.
  await page.goBack()
  await expect(page.locator('[data-screen="result"]')).toBeVisible()
  expect(await page.getByRole('heading', { level: 1 }).innerText()).toBe(name)
})

test('nothing on the start moves when the lens arrives', async ({ page }) => {
  let arrive = (): void => undefined
  const asked = new Promise<void>((resolve) => {
    arrive = resolve
  })
  await page.route(/\/QuizStage-[^/]+\.js/u, async (route) => {
    await asked
    await route.continue()
  })
  await page.goto('/ear-quiz', { waitUntil: 'domcontentloaded' })
  await expect(page.getByTestId('ear-quiz-start')).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  const places = (): Promise<number[]> =>
    page
      .locator('main :is(h1, h2), .entry-faq')
      .evaluateAll((parts) => parts.map((el) => el.getBoundingClientRect().top))
  await expect(page.locator('[data-instrument]')).toHaveCount(0)
  const before = await places()
  expect(before.length).toBeGreaterThan(2)

  arrive()
  await expect(page.locator('[data-instrument]')).toBeVisible()
  expect(await places()).toEqual(before)
})

test("a friend's link opens on their ear, with Start on a phone's first screen @smoke", async ({
  page,
}) => {
  await page.goto('/ear-quiz?ear=9c-60ms-3n')

  await expect(page.getByRole('heading', { level: 1 }).first()).toHaveText(
    'Can you beat this ear?',
  )
  await expect(page.getByTestId('ear-quiz-challenge')).toContainText(
    'About 9 cents',
  )
  const start = await page.getByTestId('ear-quiz-start').boundingBox()
  expect((start?.y ?? Infinity) + (start?.height ?? 0)).toBeLessThan(664)
})

// Its words are loaded before the first frame, and the Ear Lab's instruments
// come in a file of their own later: all three of them find theirs there.
test.describe('for somebody who reads Spanish', () => {
  test.use({ locale: 'es-ES' })

  test('is in Spanish to the third round, the drawings as well', async ({
    page,
  }) => {
    await clockByHand(page)
    await page.goto('/ear-quiz')
    await page.getByTestId('ear-quiz-start').tap()

    for (const [round, questions, drawn] of [
      ['tones', 12, /más agudo/u],
      ['clicks', 8, /uno de estos cuatro, a destiempo.*(?:antes|tarde)/su],
      ['tune', 6, /ha (?:subido|bajado)/u],
    ] as const) {
      await expect(page.locator('main')).toHaveAttribute('data-round', round)
      await hearOut(page)
      expect(await englishIn(page), round).toEqual([])
      await page
        .getByTestId(/^ear-quiz-pad-/)
        .first()
        .tap()
      // Past the drawing's own reveal, where its words are.
      await page.clock.runFor(1_000)
      await expect(page.locator('[data-instrument]')).toHaveText(drawn)
      expect(await englishIn(page), `${round}, answered`).toEqual([])
      if (round === 'tune') break
      await playRound(page, questions - 1)
      expect(await englishIn(page), `after ${round}`).toEqual([])
      await page.getByTestId('ear-quiz-next').tap()
    }
  })
})

for (const { slug, drill, pad } of [
  { slug: 'which-tone-is-higher', drill: 'Hairline', pad: /The first/ },
  { slug: 'which-click-is-off', drill: 'The Grid', pad: /Third/ },
  { slug: 'tap-the-tune-back', drill: 'Span', pad: /\bDo$/ },
]) {
  test(`the result's way on, /exercises/${slug}, opens ${drill} ready to run, with no welcome over it`, async ({
    page,
  }) => {
    await serveDrills(page)
    await page.goto(`/exercises/${slug}`)

    const practice = page.getByRole('button', { name: /^Practice run/ })
    await expect(practice).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(
      page.getByRole('dialog', { name: 'Welcome to MercuryPitch' }),
    ).toHaveCount(0)

    // No account and nothing to set up: the tap is the first question.
    await practice.tap()
    await expect(page.getByRole('button', { name: pad })).toBeVisible()
  })
}
