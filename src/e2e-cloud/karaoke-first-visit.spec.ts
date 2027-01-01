// ============================================================
// Karaoke Night's first visit, with the launch gift on offer
// ============================================================
//
// Somebody signed out and without a song sees two ways to a first one. Both
// buttons have to stand above the cookie question on a small phone, where it
// takes the foot of the screen. This build has no tags to ask for, so the
// question's measured height stands in for it here. The gift needs an API to
// offer it, so this lives in the cloud suite (playwright.cloud.config.ts).

import { expect, test } from '@playwright/test'

/** The cookie question with the gap under it, as measured at each width. */
const PHONES = [
  { width: 320, height: 640, question: 192 },
  { width: 390, height: 844, question: 174 },
]

for (const { question, ...viewport } of PHONES)
  test(`both ways to a first song are free at ${viewport.width} px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.route('**/cloud/api/**', (route) =>
      route.fulfill({ status: 401, json: {} }),
    )
    await page.route('**/cloud/api/billing/promo/featured', (route) =>
      route.fulfill({
        json: {
          promo: {
            code: 'E2E-LAUNCH',
            credits: 5,
            expiresAt: '2099-01-01T23:59:59.000Z',
            offer: null,
          },
        },
      }),
    )
    await page.goto('/karaoke')
    const visit = page.getByTestId('kn-first-visit')
    for (const name of ['Create my free account', 'Choose a song']) {
      const button = visit.getByRole('button', { name })
      await expect(button).toBeVisible()
      const box = (await button.boundingBox())!
      expect(box.y + box.height, name).toBeLessThanOrEqual(
        viewport.height - question,
      )
      await button.click({ trial: true })
    }
  })
