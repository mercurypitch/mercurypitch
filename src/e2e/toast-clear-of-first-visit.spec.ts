// ============================================================
// On a phone, a notice leaves the first visit's buttons in sight
// ============================================================
//
// The first visit has a card, a row of rooms and a row of doors at the
// window's foot, where a phone's notices stand. A notice let a tap through to
// the card's "Start singing", and hid it. The screen says now how much of the
// foot it takes (BeatMuseum, src/lib/foot-space.ts), and the notice stands on
// that, over the picture.
//
// The arches in the picture are buttons as well, and a notice may cross a
// small part of them.
//
// A canceled Google return raises the notice, as in
// toast-above-consent-banner.spec.ts: one the app raises with no cloud API.
// This build asks no cookie question, so the room it takes is said here, as
// in onboarding-viewports.spec.ts.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

/** What an arch may lose to a notice: a small part, never its middle. */
const ARCH_SHARE = 0.25

async function firstVisitWithNotice(
  page: Page,
  question: number,
): Promise<{ hall: Locator; notice: Locator }> {
  await page.addInitScript(() => {
    localStorage.setItem(
      'mp:gauthPending',
      JSON.stringify({ nonce: 'e2e-nonce', expiresAt: Date.now() + 600_000 }),
    )
  })
  await page.goto('/#gauth_error=access_denied&gauth_nonce=e2e-nonce')
  const hall = page.locator('[data-museum-onboarding]')
  await expect(hall).toBeVisible({ timeout: 15_000 })
  const notice = page
    .getByRole('alert')
    .filter({ hasText: 'Google sign-in was canceled' })
  await expect(notice).toBeVisible()
  if (question > 0) {
    await page.evaluate((space) => {
      document.documentElement.style.setProperty(
        '--consent-banner-space',
        `${space}px`,
      )
    }, question)
  }
  return { hall, notice }
}

/** The buttons and links a notice lies over, with the share it hides. */
async function covered(hall: Locator, notice: Locator): Promise<string[]> {
  const note = await notice.boundingBox()
  if (note === null) return ['no notice']
  return hall.evaluate(
    (root, { box, arch }) =>
      [...root.querySelectorAll('button, a')].flatMap((el) => {
        const own = el.getBoundingClientRect()
        const wide =
          Math.min(own.right, box.x + box.width) - Math.max(own.left, box.x)
        const tall =
          Math.min(own.bottom, box.y + box.height) - Math.max(own.top, box.y)
        if (own.width === 0 || wide <= 0 || tall <= 0) return []
        const share = (wide * tall) / (own.width * own.height)
        const allowed = el.hasAttribute('data-museum-bay') ? arch : 0
        const name = el.getAttribute('aria-label') ?? el.textContent ?? ''
        return share > allowed ? [`${name.trim()}: ${share.toFixed(2)}`] : []
      }),
    { box: note, arch: ARCH_SHARE },
  )
}

for (const { width, height, question } of [
  { width: 390, height: 844, question: 0 },
  { width: 375, height: 667, question: 0 },
  { width: 390, height: 844, question: 228 },
  { width: 375, height: 667, question: 228 },
]) {
  const over = question > 0 ? ' over the cookie question' : ''
  test(`a notice hides no control at ${width} by ${height}${over} @smoke`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    const { hall, notice } = await firstVisitWithNotice(page, question)
    await expect(
      hall.getByRole('button', { name: 'Start singing' }),
    ).toBeVisible()
    await expect.poll(() => covered(hall, notice)).toEqual([])
    await expect(notice).toBeInViewport({ ratio: 1 })
  })
}

// The card and the cookie question are taller together than this window.
test('a notice is seen whole in a low window @smoke', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 460 })
  const { notice } = await firstVisitWithNotice(page, 228)
  await expect(notice).toBeInViewport({ ratio: 1 })
})

// The same block has no box of its own on a wide screen, and a height read
// there would be the whole window's.
test('on a desktop the first visit takes no room from the notices @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('[data-museum-onboarding]')).toBeVisible({
    timeout: 15_000,
  })
  const taken = (): Promise<number> =>
    page.evaluate(
      () =>
        Number.parseFloat(
          document.documentElement.style.getPropertyValue(
            '--first-visit-space',
          ),
        ) || 0,
    )
  expect(await taken()).toBe(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(taken).toBeGreaterThan(200)
  expect(await taken()).toBeLessThan(500)
})
