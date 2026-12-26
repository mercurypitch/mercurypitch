// ============================================================
// A notice never lies over the buttons of an open question
// ============================================================
//
// A phone's notices stand at the foot of the window (Notifications.module.css),
// and that is where a tall question has its buttons. Found on 26 Dec 2026 at
// 320x568 in WebKit: without a connection, "Can't reach Mercury Pitch's
// servers" lay over the lower half of both buttons of "Clear Settings &
// Practice?" for nine seconds. While a question is open the notices stand at
// the top (REQ-TMV-006). At 320x568 that frees the buttons of Settings and of
// the crash screen; the other cases were clear before, and hold the place.
//
// The plan's questions are screens with Back and Not now at their top, and are
// not marked: there a notice stays at the foot.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { settledPlanSeed } from './helpers/plan-seed'

/** The longest notice the app shows by itself, as it is (api-fetch.ts). */
const NOTICE =
  "Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update."

async function boot(page: Page, path: string): Promise<void> {
  await page.addInitScript((plan) => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    localStorage.setItem('pitchperfect_onboarding_done', '1')
    localStorage.setItem('pitchperfect_welcome_version', '99.0.0')
    localStorage.setItem(plan.key, plan.value)
    for (const tab of ['home', 'singing', 'settings', 'progress'])
      localStorage.setItem(`pitchperfect_page_tour_offered_${tab}`, 'true')
    // Signed in: the question is at its longest.
    const exp = Math.floor(Date.now() / 1000) + 3600
    const body = btoa(JSON.stringify({ sub: 'u1', provider: 'google', exp }))
    localStorage.setItem('mp:authToken', `header.${body}.signature`)
  }, settledPlanSeed())
  await page.goto(path)
}

/** Raise the notice the way the app does, and hand it over. */
async function raise(page: Page): Promise<Locator> {
  await page.evaluate((message) => {
    const { mpNotices } = window as unknown as {
      mpNotices: { show: (message: string, type: string) => void }
    }
    mpNotices.show(message, 'warning')
  }, NOTICE)
  const notice = page.getByRole('status').filter({ hasText: NOTICE })
  await expect(notice).toBeVisible()
  // It slides in: measured once it stands.
  await notice.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map(async (a) => a.finished))
  })
  return notice
}

/** The notice stands above every button of `question`, and all of it shows. */
async function clearOf(page: Page, question: Locator): Promise<void> {
  const notice = await raise(page)
  const foot = await notice.evaluate((el) => el.getBoundingClientRect().bottom)
  const buttons = await question.getByRole('button').all()
  expect(buttons.length).toBeGreaterThanOrEqual(2)
  for (const button of buttons) {
    await expect(button).toBeInViewport({ ratio: 1 })
    const top = await button.evaluate((el) => el.getBoundingClientRect().top)
    expect(foot).toBeLessThanOrEqual(top)
  }
  await expect(notice).toBeInViewport({ ratio: 1 })
}

for (const [name, viewport] of [
  ['the smallest phone', { width: 320, height: 568 }],
  ['a phone on its side', { width: 844, height: 390 }],
] as const) {
  test.describe(`on ${name}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true })

    test('a reset in Settings @smoke', async ({ page }) => {
      await boot(page, '/#/settings/account')
      await page.getByTestId('danger-zone-toggle').tap()
      await page.getByTestId('danger-clear-settings-btn').tap()
      const question = page.getByTestId('danger-clear-settings-box')
      await expect(question).toContainText('What your account keeps comes back')
      await clearOf(page, question)

      // Answered, the notices are back at the foot.
      await page.getByTestId('danger-clear-settings-cancel-btn').tap()
      const notice = page.getByRole('status').filter({ hasText: NOTICE })
      const top = (await notice.boundingBox())?.y ?? Number.NaN
      expect(top).toBeGreaterThan(viewport.height / 2)
    })

    test('the shared confirm dialog', async ({ page }) => {
      await boot(page, '/')
      await page.waitForFunction(() => {
        const { __pp } = window as unknown as {
          __pp?: { appStore?: { showLibrary: () => void } }
        }
        __pp?.appStore?.showLibrary()
        return __pp?.appStore !== undefined
      })
      await page.locator('.action-btn.delete-btn').first().tap()
      await clearOf(page, page.getByRole('alertdialog'))
    })
  })
}

/** The area of `button` that `notice` lies over, in square pixels. */
async function covered(notice: Locator, button: Locator): Promise<number> {
  const a = await notice.boundingBox()
  const b = await button.boundingBox()
  if (a === null || b === null) return Number.NaN
  const wide = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
  const tall = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
  return Math.max(0, wide) * Math.max(0, tall)
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test.describe(`on the plan at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true })

    test('Back and Not now stay free @smoke', async ({ page }) => {
      await boot(page, '/#/plan')
      await page.getByRole('button', { name: 'Skip' }).tap()
      await expect(page.locator('[data-question="q2"]')).toBeVisible()
      const notice = await raise(page)
      for (const name of ['Back', 'Not now'])
        expect(
          await covered(
            notice,
            page.getByRole('button', { name, exact: true }),
          ),
          name,
        ).toBe(0)
    })
  })
}

test.describe('on the crash screen', () => {
  test.use({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    isMobile: true,
    serviceWorkers: 'block',
  })

  test('its reset', async ({ page }) => {
    await page.route(/assets\/ProgressRoute.*\.js/, async (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: "throw new Error('boom')",
      }),
    )
    await boot(page, '/#/progress')
    await page.getByRole('button', { name: 'Reset App Data' }).last().tap()
    const question = page.getByTestId('crash-reset-ask').last()
    await expect(question).toContainText('What your account keeps comes back')
    await question.getByRole('button').last().scrollIntoViewIfNeeded()
    await clearOf(page, question)
  })
})
