// ============================================================
// Karaoke Night's footer stands clear of the cookie question
// ============================================================
//
// The footer is the last thing on the page, and the question lies over the
// window's foot until it is answered. So the music credits, the studio, Voice
// Mirror and the account were under it, however far somebody scrolled. The
// e2e build ships no Google tag: the question is stood in for by the room it
// publishes while open (ConsentBanner.tsx, CONSENT_SPACE_VAR).

import { devices, expect, test } from '@playwright/test'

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

// The microphone of voice control floats in the window's bottom left corner,
// over the question while that is open. On a phone it lay on "Account &
// credits", with and without the question, and so did the confirm-email card.
for (const { width, height, room, space } of [
  { width: 320, height: 568, room: 192, space: '--consent-banner-space' },
  { width: 360, height: 640, room: 174, space: '--consent-banner-space' },
  { width: 390, height: 844, room: 0, space: '--consent-banner-space' },
  { width: 390, height: 844, room: 190, space: '--verify-banner-space' },
]) {
  test(`the microphone covers nothing in the footer at ${width}x${height} with ${room}px of ${space} @smoke`, async ({
    page,
  }) => {
    // The microphone glides to its new place otherwise, and a first look would
    // find it still on its way.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto('/karaoke-night')
    const pill = page.getByTestId('voice-control-pill')
    await expect(pill).toBeVisible()
    await page.evaluate(
      ([name, px]) => {
        document.documentElement.style.setProperty(name, px)
      },
      [space, `${room}px`] as const,
    )
    await expect
      .poll(async () =>
        pill.evaluate((el) => innerHeight - el.getBoundingClientRect().bottom),
      )
      .toBeGreaterThanOrEqual(room)

    await expect
      .poll(async () =>
        page.locator('.kn-footer').evaluate((foot, px) => {
          window.scrollTo(0, document.documentElement.scrollHeight)
          const over = document
            .querySelector('[data-testid="voice-control-pill"]')
            ?.getBoundingClientRect()
          if (over === undefined) return ['no microphone']
          return [...foot.querySelectorAll('a, button')]
            .filter((control) => {
              const box = control.getBoundingClientRect()
              return (
                box.bottom > innerHeight - px ||
                (box.left < over.right &&
                  box.right > over.left &&
                  box.top < over.bottom &&
                  box.bottom > over.top)
              )
            })
            .map((control) => control.textContent)
        }, room),
      )
      .toEqual([])
  })
}

// On an iPhone a picked song waits for our servers, and the microphone goes to
// the page's end, after the footer: then it is what the question must not cover.
test.describe('while a picked song waits on an iPhone', () => {
  test.use({ userAgent: devices['iPhone 13'].userAgent })

  for (const { width, height, room } of SIZES.slice(0, 2)) {
    test(`the microphone at the page's end can be reached at ${width}x${height} @smoke`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/karaoke-night')
      await page.locator('.kn-file-input').setInputFiles({
        name: 'Made up.mp3',
        mimeType: 'audio/mpeg',
        buffer: Buffer.from('made up'),
      })
      await expect(page.locator('.kn-picked')).toBeVisible()
      await page.evaluate((px) => {
        document.documentElement.style.setProperty(
          '--consent-banner-space',
          `${px}px`,
        )
      }, room)
      const pill = page.getByTestId('voice-control-pill')
      await expect(pill).toHaveCSS('position', 'static')

      await expect
        .poll(async () =>
          pill.evaluate((el) => {
            window.scrollTo(0, document.documentElement.scrollHeight)
            return Math.round(el.getBoundingClientRect().bottom)
          }),
        )
        .toBeLessThanOrEqual(height - room)
      // And it lies on no link there.
      const foot = await page.locator('.kn-footer').boundingBox()
      const mic = await pill.boundingBox()
      expect(foot!.y + foot!.height).toBeLessThanOrEqual(mic!.y)
    })
  }
})
