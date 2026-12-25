// ============================================================
// From the first run to a room that is a page of its own
// ============================================================
//
// Karaoke Night and the Voice Mirror are documents of their own. Closed before
// the way there was over, the first run set Home's tour chip loading; WebKit
// dropped it as the page was leaving, the app took that for a stale build, and its
// reload led to Home instead of the room (25 Dec 2026). Chromium drops
// nothing, so the report WebKit's drop ends in is made here, and the room's
// page answers late.

import { expect, test } from '@playwright/test'
import { settledPlanSeed } from './helpers/plan-seed'
import { openNavTab } from './helpers/ui'

const LATE_MS = 2_000

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

for (const [name, press, path] of [
  ['Karaoke Night', '[data-room="karaoke"]', '/karaoke-night'],
  ['the Voice Mirror', 'button:has-text("Voice Mirror")', '/mirror'],
]) {
  test(`${name} opens from the first run, and Back is the app @smoke`, async ({
    page,
  }) => {
    // Arrange: the Map, as a sign-in comes back to it with the plan settled.
    await page.addInitScript((plan) => {
      if (sessionStorage.getItem('e2e.page-rooms') === '1') return
      sessionStorage.setItem('e2e.page-rooms', '1')
      localStorage.setItem('pitchperfect_onboarding_resume', 'map')
      localStorage.setItem(plan.key, plan.value)
      // The press on the room, and nothing after it.
      window.addEventListener(
        'click',
        () => {
          // Read on the room's page: Playwright answers nothing about a page
          // that is on its way out.
          window.addEventListener('pagehide', () =>
            sessionStorage.setItem(
              'e2e.first-run-stood',
              String(document.querySelector('[data-beat="map"]') !== null),
            ),
          )
          setTimeout(() => {
            window.dispatchEvent(
              new Event('vite:preloadError', { cancelable: true }),
            )
          }, 20)
        },
        { once: true },
      )
    }, settledPlanSeed())
    await page.route(`**${path}`, async (route) => {
      await new Promise((answered) => setTimeout(answered, LATE_MS))
      await route.continue()
    })
    await page.goto('/')
    const room = page.locator('[data-beat="map"]').locator(press)
    await expect(room).toBeVisible({ timeout: 15_000 })

    // Act
    await room.tap()

    // Assert
    await expect(page).toHaveURL(new RegExp(path, 'u'), { timeout: 15_000 })
    expect(
      await page.evaluate(() => sessionStorage.getItem('e2e.first-run-stood')),
    ).toBe('true')
    await page.goBack()
    await expect(page).toHaveURL(/\/#\//u)
    // The app's own menu answers a press, so nothing lies over it.
    await openNavTab(page, 'tab-singing')
    await expect(page.locator('[data-beat]')).toHaveCount(0)
  })
}
