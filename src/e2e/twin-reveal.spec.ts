// ============================================================
// The voice twin's reveal, drawn by a real browser on the built page
// ============================================================
//
// The unit tests stand in for the card's engine: jsdom has no canvas. Here the
// page fetches the reveal's own files, prints the card with the singer's
// portrait and draws it. Nobody sings for it: the Voice Mirror keeps a run as
// its twin comes up, and a reload there goes back to it, so a kept run opens
// the reveal at its end. Without a graphics card, as in CI, that end is the
// flat picture, which every browser without WebGL 2 shows as well.

import { expect, test } from '@playwright/test'
import { fakeMicArgs, writeToneWav } from './helpers/tone-wav'

test.use({
  launchOptions: { args: fakeMicArgs(writeToneWav()) },
  permissions: ['microphone'],
})

/** A run as src/lib/mirror/checkpoint.ts keeps it: two octaves, a tenor. */
const keptRun = () => ({
  savedAt: Date.now(),
  glides: [[], []],
  hold: [],
  targets: [50, 53, 57, 60, 64],
  range: {
    lowMidi: 48,
    highMidi: 72,
    lowNote: 'C3',
    highNote: 'C5',
    semitones: 24,
    qualifyingMidis: Array.from({ length: 25 }, (_, i) => 48 + i),
    voiceHint: 'Tenor',
  },
})

for (const [screen, width, height] of [
  ['phone', 390, 844],
  ['computer', 1440, 900],
] as const) {
  test(`the twin's card stands on a ${screen} with its way on, and goes with it @smoke`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.addInitScript(
      (json) => localStorage.setItem('mirror.checkpoint.v1', json),
      JSON.stringify(keptRun()),
    )
    const portrait = page.waitForResponse((r) =>
      /\/legends\/[\w-]+\.webp$/.test(r.url()),
    )
    await page.goto('/mirror#twin')

    const reveal = page.getByTestId('twin-reveal')
    await expect(reveal).toHaveAttribute('data-done', 'on', { timeout: 20000 })
    expect((await portrait).status()).toBe(200)
    const words = reveal.getByRole('heading', { level: 1 })
    await expect(words).toHaveText(/^You and .+\sshare 2\d tenor notes$/)
    await expect(words).toBeFocused()

    // Somebody is on the card: its picture weighs far more than the night
    // behind it, in the same place (297 KB against 84 on the phone).
    const card = page.getByTestId('twin-reveal-card').locator('canvas').first()
    const clip = (await card.boundingBox()) ?? undefined
    const drawn = await page.screenshot({ clip })
    const night = await page.screenshot({
      clip,
      style: 'canvas { opacity: 0 }',
    })
    expect(drawn.byteLength).toBeGreaterThan(2 * night.byteLength)

    // Everything to tap is on the screen, and nothing runs over its side.
    const go = page.getByTestId('twin-reveal-go')
    for (const button of await reveal.getByRole('button').all())
      await expect(button).toBeInViewport({ ratio: 1 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0)

    await go.click()
    await expect(page.getByText('Task 3 of 3')).toBeVisible({ timeout: 15000 })
    await expect(reveal).toHaveCount(0)
  })
}
