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

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { fakeMicArgs, writeToneWav } from './helpers/tone-wav'

test.use({
  launchOptions: { args: fakeMicArgs(writeToneWav()) },
  permissions: ['microphone'],
})

const span = (lowMidi: number, highMidi: number) => ({
  lowMidi,
  highMidi,
  semitones: highMidi - lowMidi,
  qualifyingMidis: Array.from(
    { length: highMidi - lowMidi + 1 },
    (_, i) => lowMidi + i,
  ),
})

/** Two octaves, a tenor. */
const TENOR = {
  ...span(48, 72),
  lowNote: 'C3',
  highNote: 'C5',
  voiceHint: 'Tenor',
}

/** The voice type with the longest name, and a twin with a long one. */
const MEZZO = {
  ...span(57, 82),
  lowNote: 'A3',
  highNote: 'A#5',
  voiceHint: 'Mezzo-soprano',
}

/** Opens a run as src/lib/mirror/checkpoint.ts keeps it, at its twin. */
async function openTwin(page: Page, range: typeof TENOR): Promise<Locator> {
  await page.addInitScript(
    (json) => localStorage.setItem('mirror.checkpoint.v1', json),
    JSON.stringify({
      savedAt: Date.now(),
      glides: [[], []],
      hold: [],
      targets: [50, 53, 57, 60, 64],
      range,
    }),
  )
  const portrait = page.waitForResponse((r) =>
    /\/legends\/[\w-]+\.webp$/.test(r.url()),
  )
  await page.goto('/mirror#twin')
  const reveal = page.getByTestId('twin-reveal')
  await expect(reveal).toHaveAttribute('data-done', 'on', { timeout: 20000 })
  expect((await portrait).status()).toBe(200)
  return reveal
}

for (const [screen, width, height] of [
  ['phone', 390, 844],
  ['computer', 1440, 900],
] as const) {
  test(`the twin's card stands on a ${screen} with its way on, and goes with it @smoke`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    const reveal = await openTwin(page, TENOR)
    const words = reveal.getByRole('heading', { level: 1 })
    await expect(words).toHaveText(/^You and .+\sshare 2\d tenor notes$/)
    await expect(words).toBeFocused()
    const go = page.getByTestId('twin-reveal-go')
    await expect(go).toHaveAccessibleDescription(
      'Five short notes to sing back (about a minute).',
    )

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

test('the longest words fit on low and narrow screens @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 280 })
  const reveal = await openTwin(page, MEZZO)
  const words = reveal.getByRole('heading', { level: 1 })
  await expect(words).toHaveText(/\sshare 25 mezzo-soprano notes$/)

  // What a browser's own bars leave of two phones on their side, a small one
  // without, about what the cookie banner leaves of that, and a small window.
  for (const [width, height, size] of [
    [640, 280, '26px'],
    [667, 325, '26px'],
    [568, 320, '26px'],
    [680, 600, '30px'],
    [568, 240, '22px'],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(words).toHaveCSS('font-size', size)
    for (const part of [words, ...(await reveal.getByRole('button').all())])
      await expect(part).toBeInViewport({ ratio: 1 })
  }

  // The range is not seen there, and still read out.
  const range = reveal.getByText(/^A3 to /)
  await expect(range).toBeVisible()
  expect((await range.boundingBox())?.height).toBeLessThan(2)

  // A browser on half of a phone's screen: no room beside the card.
  await page.setViewportSize({ width: 412, height: 340 })
  await expect(reveal).toHaveAttribute('data-wide', 'off')
  for (const button of await reveal.getByRole('button').all())
    await expect(button).toBeInViewport({ ratio: 1 })
})
