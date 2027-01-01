// ============================================================
// The language a page of the website opens in, in a real browser
// ============================================================
//
// The Ear Quiz, Break a glass and Voice Mirror are offered in every language
// they are written in (src/lib/i18n/page-languages.ts), and no other page is in
// any. What only a finished build in a browser can say is here: which files a visitor
// asks for, what they read while those are on their way, and where they never
// come, and that a choice in the row opens the page in it. Every word of the
// quiz's rounds in another language is ear-quiz.spec.ts's.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

/** What comes with another language than English, and with nothing else. */
const WORDS =
  /\/assets\/(i18n-[a-z]{2}-|page-words-|service-words-|mark-table-)[^/]*\.js$/u

const IN_ENGLISH = 'How sharp is your ear?'
const IN_SPANISH = '¿Tienes buen oído?'

/** The kinds of files of words this page asks for from here on, each once. */
function wordsAskedFor(page: Page): Set<string> {
  const asked = new Set<string>()
  page.on('request', (request) => {
    const kind = WORDS.exec(request.url())?.[1]
    if (kind !== undefined) asked.add(kind)
  })
  return asked
}

const title = (page: Page) => page.getByRole('heading', { level: 1 }).first()

/** How this document came to be here: `navigate`, or `reload` after one. */
const cameBy = (page: Page): Promise<string> =>
  page
    .evaluate(
      () =>
        performance.getEntriesByType(
          'navigation',
        )[0] as PerformanceNavigationTiming,
    )
    .then((entry) => entry.type)

test.describe('a browser in Spanish', () => {
  test.use({ locale: 'es-ES' })

  test('opens a page that offers Spanish in it, with no other language’s words @smoke', async ({
    page,
  }) => {
    const asked = wordsAskedFor(page)

    await page.goto('/ear-quiz')

    await expect(title(page)).toHaveText(IN_SPANISH)
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page).toHaveTitle(`${IN_SPANISH} | MercuryPitch Ear Quiz`)
    expect([...asked].sort()).toEqual([
      'i18n-es-',
      'mark-table-',
      'page-words-',
      'service-words-',
    ])
  })

  test('opens a page in English alone in English, and loads nothing for it', async ({
    page,
  }) => {
    const asked = wordsAskedFor(page)

    await page.goto('/drum-night')

    await expect(page.getByRole('button').first()).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    expect([...asked]).toEqual([])
  })

  for (const [path, headline, tab] of [
    ['/glass', 'Rompe un cristal con la voz', 'Rompe un cristal con la voz'],
    ['/mirror', 'Conoce tu voz gemela.', 'Conoce tu voz gemela'],
    [
      '/vocal-range-test',
      'Encuentra tu rango vocal.',
      'Encuentra tu rango vocal',
    ],
  ] as const) {
    test(`opens ${path} in it from the first line to the tab’s title`, async ({
      page,
    }) => {
      await page.goto(path)

      await expect(title(page)).toHaveText(headline)
      await expect(page).toHaveTitle(`${tab} | MercuryPitch`)
      await expect(page.locator('html')).toHaveAttribute('lang', 'es')
      await expect(page.getByRole('group', { name: /Idioma/u })).toBeVisible()
    })
  }

  test('opens a friend’s link in the visitor’s language, whoever sent it', async ({
    page,
  }) => {
    await page.goto('/ear-quiz?ear=9c-60ms-3n')

    await expect(title(page)).toHaveText('¿Tienes un oído mejor que este?')
  })

  test('is not kept waiting by slow words: English first, then Spanish where it stands', async ({
    page,
  }) => {
    let arrive = (): void => undefined
    const slow = new Promise<void>((resolve) => {
      arrive = resolve
    })
    await page.route(/\/i18n-es-[^/]*\.js$/u, async (route) => {
      await slow
      await route.continue()
    })

    await page.goto('/ear-quiz', { waitUntil: 'commit' })
    await expect(title(page)).toHaveText(IN_ENGLISH)
    arrive()

    await expect(title(page)).toHaveText(IN_SPANISH)
    expect(await cameBy(page)).toBe('navigate')
  })

  test('reads the whole page in English where the words never arrive', async ({
    page,
  }) => {
    await page.route(/\/i18n-es-[^/]*\.js$/u, (route) => route.abort())

    await page.goto('/ear-quiz')

    await expect(title(page)).toHaveText(IN_ENGLISH)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(/^Ear Quiz: /u)
    // The page is whole, so nothing loads it again for the missing file.
    await page.getByTestId('ear-quiz-start').tap()
    await expect(page.locator('main')).toHaveAttribute('data-round', 'tones')
    expect(await cameBy(page)).toBe('navigate')
  })
})

test('an English browser loads nothing of another language, whatever the page offers @smoke', async ({
  page,
}) => {
  const asked = wordsAskedFor(page)

  await page.goto('/ear-quiz')
  await expect(page.getByRole('group', { name: 'Language' })).toBeVisible()

  await expect(title(page)).toHaveText(IN_ENGLISH)
  expect([...asked]).toEqual([])
})

test('a choice in the row opens the page in it, here and the next time', async ({
  page,
}) => {
  await page.goto('/ear-quiz')
  const row = page.getByRole('group', { name: /Language/u })
  await expect(row.getByRole('button')).toHaveText([
    'Match this browser (English)',
    'English',
    'Español',
    'Deutsch',
    'Français',
    'Italiano',
    'Hrvatski',
  ])

  await row.getByRole('button', { name: 'Español' }).tap()
  await expect(title(page)).toHaveText(IN_SPANISH)
  await expect(row.getByRole('button', { pressed: true })).toHaveText('Español')

  // A page in English alone stays whole in it, and keeps the choice.
  await page.goto('/drum-night')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.goto('/ear-quiz')
  await expect(title(page)).toHaveText(IN_SPANISH)

  await row
    .getByRole('button', { name: 'Usar el de este navegador (English)' })
    .tap()
  await expect(title(page)).toHaveText(IN_ENGLISH)
})

for (const width of [360, 390, 1440]) {
  test(`the row fits a screen ${width} px wide, each language a thumb can hit`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/ear-quiz')
    const row = page.getByRole('group', { name: 'Language' })
    await row.scrollIntoViewIfNeeded()

    const sizes = await row.getByRole('button').evaluateAll((buttons) =>
      buttons.map((button) => {
        const { width: across, height } = button.getBoundingClientRect()
        return Math.min(across, height)
      }),
    )
    const sideways = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    )

    expect(sizes.length).toBe(7)
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44)
    expect(sideways).toBe(0)
  })
}
