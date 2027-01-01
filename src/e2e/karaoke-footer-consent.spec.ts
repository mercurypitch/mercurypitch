// ============================================================
// Karaoke Night's footer stands clear of the cookie question
// ============================================================
//
// The footer is the last thing on the page, and the question lies over the
// window's foot until it is answered. So the music credits, the studio, Voice
// Mirror and the account were under it, however far somebody scrolled. The
// e2e build ships no Google tag: the question is stood in for by the room it
// publishes while open (ConsentBanner.tsx, CONSENT_SPACE_VAR).

import { expect, test } from '@playwright/test'

/** The question's room in px at these widths. */
const SIZES = [
  { width: 320, height: 568, room: 192 },
  { width: 844, height: 390, room: 99 },
  { width: 1440, height: 900, room: 99 },
]

for (const { width, height, room } of SIZES) {
  test(`every link of the footer can be reached at ${width}x${height} @smoke`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/karaoke-night')
    const footer = page.locator('.kn-footer')
    await expect(footer.getByRole('link').first()).toBeAttached()
    await page.evaluate((px) => {
      document.documentElement.style.setProperty(
        '--consent-banner-space',
        `${px}px`,
      )
    }, room)

    await expect
      .poll(async () =>
        footer.evaluate((foot) => {
          window.scrollTo(0, document.documentElement.scrollHeight)
          const ends = [...foot.querySelectorAll('a, button')].map(
            (control) => control.getBoundingClientRect().bottom,
          )
          return Math.round(Math.max(...ends))
        }),
      )
      .toBeLessThanOrEqual(height - room)
  })
}
