// ============================================================
// The Ear Quiz, offered inside the app: the plan and the Ear Lab
// ============================================================
//
// The rules of the offer are the unit tests' (quiz-offer.test.ts,
// QuizOffer.test.tsx, PlanScreen.test.tsx). What needs a browser is here: the
// way from a real visitor's four questions to the quiz's own page and Back,
// an offer that was closed staying closed over a reload, the quiz played in a
// tab of its own ending the offer in the one it was opened from, and the way
// to a quiz that is slow to answer.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { dismissOverlays, openNavTab } from './helpers/ui'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

/** Opens First Light on its questions once, as a sign-in comes back to them. */
async function openOnQuestions(page: Page): Promise<void> {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('e2e.quiz-offer.questions') === '1') return
    sessionStorage.setItem('e2e.quiz-offer.questions', '1')
    localStorage.setItem('pitchperfect_onboarding_resume', 'questions')
  })
  await page.goto('/')
}

/** Answers First Light's questions, up to the plan's screen. */
async function toThePlan(page: Page, plays: string): Promise<Locator> {
  await openOnQuestions(page)
  const questions = page.locator('[data-beat="questions"]').first()
  await expect(questions.getByText('Question 1 of 4')).toBeVisible({
    timeout: 15_000,
  })
  await questions.getByRole('button', { name: plays, exact: true }).tap()
  await expect(questions.getByText('Question 2 of 4')).toBeVisible()
  await questions.getByRole('button', { name: 'Skip', exact: true }).tap()
  await questions.getByRole('button', { name: 'Skip this one' }).tap()
  await questions.getByRole('button', { name: 'Skip to my plan' }).tap()
  return questions
}

test('stands beside the ear exercise of a new plan, and Back from it is past the welcome @smoke', async ({
  page,
}) => {
  const questions = await toThePlan(page, 'Ear training')

  await expect(questions.locator('[data-kind="start"]')).toHaveAttribute(
    'data-dest',
    'earLab',
  )
  await page.getByTestId('plan-ear-quiz').click()
  await expect(page).toHaveURL(/\/ear-quiz$/u)
  await expect(page.getByTestId('ear-quiz-start')).toBeVisible()

  await page.goBack()
  await expect(page).not.toHaveURL(/ear-quiz/u)
  await expect(page.locator('[data-beat]')).toHaveCount(0)
})

test('is a row in the Ear Lab that stays closed once closed @smoke', async ({
  page,
}) => {
  await page.goto('/')
  await dismissOverlays(page)
  await openNavTab(page, 'tab-ear-lab')
  const offer = page.getByTestId('ear-quiz-offer')
  await expect(offer.getByRole('link')).toHaveAttribute('href', '/ear-quiz')
  await page.getByTestId('ear-quiz-offer-close').click()
  await expect(offer).toHaveCount(0)

  await page.reload()
  await openNavTab(page, 'tab-ear-lab')
  await expect(page.getByTestId('merc-bench')).toBeVisible()
  await expect(offer).toHaveCount(0)
})

test('leaves the Ear Lab once the quiz was played in a tab beside it @smoke', async ({
  page,
}) => {
  await page.goto('/')
  await dismissOverlays(page)
  await openNavTab(page, 'tab-ear-lab')
  const offer = page.getByTestId('ear-quiz-offer')
  const opening = page.context().waitForEvent('page')
  await offer.getByRole('link').click({ modifiers: ['ControlOrMeta'] })
  const beside = await opening
  await expect(beside.getByTestId('ear-quiz-start')).toBeVisible()
  await expect(offer).toBeVisible()

  // What the quiz keeps at its end (EarQuizApp.test.tsx plays it through).
  await beside.evaluate(() =>
    localStorage.setItem('mercurypitch_ear_quiz_offer', 'played'),
  )
  await expect(offer).toHaveCount(0)
})

// Out of the first run the quiz's link once led to Home (maff, 25 Dec 2026).
// WebKit drops the loads under way the moment a page is left, the app took
// that for a stale build and reloaded, and the reload cancelled the link while
// the quiz was slow to answer. Chromium drops nothing, so the report WebKit's
// drop ends in is made here, and the quiz answers late.
test.describe('a quiz that is slow to answer', () => {
  const LATE_MS = 2_000

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.addEventListener(
        'click',
        (event) => {
          const link = (event.target as Element).closest(
            'a[href="/ear-quiz"], [data-testid="plan-ear-quiz"]',
          )
          if (link === null) return
          // Read on the quiz's page: Playwright answers nothing about a page
          // that is on its way out.
          window.addEventListener('pagehide', () =>
            sessionStorage.setItem('offer-stood', String(link.isConnected)),
          )
          setTimeout(() => {
            window.dispatchEvent(
              new Event('vite:preloadError', { cancelable: true }),
            )
          }, 20)
        },
        true,
      )
    })
    await page.route('**/ear-quiz', async (route) => {
      await new Promise((answered) => setTimeout(answered, LATE_MS))
      await route.continue()
    })
  })

  /** Presses the offer: it stands until the quiz is there, and Back is the app. */
  async function opens(page: Page, offer: Locator) {
    await offer.tap()
    await expect(page).toHaveURL(/\/ear-quiz$/u, { timeout: 15_000 })
    await expect(page.getByTestId('ear-quiz-start')).toBeVisible()
    expect(
      await page.evaluate(() => sessionStorage.getItem('offer-stood')),
    ).toBe('true')

    await page.goBack()
    await expect(page).not.toHaveURL(/ear-quiz|#\/plan/u)
    // The app's own menu answers a press, so nothing lies over it.
    await openNavTab(page, 'tab-singing')
    await expect(page.locator('[data-beat], [data-plan-layer]')).toHaveCount(0)
  }

  for (const [form, plays] of [
    ['card', 'Ear training'],
    ['line', 'Singing'],
  ]) {
    test(`opens from the ${form} of the first run's plan @smoke`, async ({
      page,
    }) => {
      await toThePlan(page, plays)
      await opens(page, page.getByTestId('plan-ear-quiz'))
    })
  }

  test('opens from the plan inside the app @smoke', async ({ page }) => {
    await page.goto('/')
    await dismissOverlays(page)
    await page.evaluate(() =>
      localStorage.setItem(
        'pitchperfect_plan_v1',
        JSON.stringify({
          v: 1,
          status: 'answered',
          choices: { q1: 'ear', q2: null, q3: [], q4: [] },
          at: '2020-01-01T00:00:00.000Z',
          via: 'layer',
        }),
      ),
    )
    await page.goto('/#/plan')
    await page.reload()
    const layer = page.locator('[data-plan-layer]')
    await expect(layer).toBeVisible({ timeout: 15_000 })
    await opens(page, layer.getByTestId('plan-ear-quiz'))
  })

  test('opens from the Ear Lab @smoke', async ({ page }) => {
    await page.goto('/')
    await dismissOverlays(page)
    await openNavTab(page, 'tab-ear-lab')
    await opens(page, page.getByTestId('ear-quiz-offer').getByRole('link'))
  })
})
