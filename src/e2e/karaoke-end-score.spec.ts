// ============================================================
// The score at the end of a song: on a real page
// ============================================================
//
// A song sung to its end shows a score, or says why it has none. The unit
// tests have the judge (src/lib/whose-voice.ts) and what the mixer does with
// its answer. What a browser has to show, with a real clock, a real
// microphone and the real judge:
//
// - a voice on the song's note is scored high at the end;
// - a microphone that hears the song itself gets no score, and is told why;
// - that card fits every window it opens in, over whatever is on stage.
//
// The demo's vocal is a tone here (localKaraokeDemo), and so is the singer.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { localKaraokeDemo } from './helpers/karaoke-demo'
import { fakeMicArgs, writeToneWav } from './helpers/tone-wav'

// The song holds 220 Hz. This is 31 cents over it: in tune, as a person is,
// and too far off to be the song coming back out of the speakers.
const SINGER_WAV = writeToneWav(224, 4)
// Headless Chromium plays it at twice the speed (14 s in 6.7, 23 Dec 2026), and
// a busy runner hears fewer moments of it still: at 9 s it was too short to
// judge on a loaded desktop.
const SONG_SEC = 20

test.use({
  // Route the demo's audio in the page itself, not behind a worker's back.
  serviceWorkers: 'block',
  launchOptions: { args: fakeMicArgs(SINGER_WAV) },
})

const PHONE = { width: 390, height: 844 }

const card = (page: Page): Locator =>
  page.getByRole('dialog', { name: 'Karaoke score' })
const stage = (page: Page): Locator => page.getByTestId('karaoke-mobile-stage')

/** The demo on stage with the microphone on, played to its end. */
async function singToTheEnd(page: Page): Promise<{ errors: string[] }> {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.context().grantPermissions(['microphone'])
  await page.setViewportSize(PHONE)
  await localKaraokeDemo(page, SONG_SEC)
  await page.goto('/karaoke-night')
  await page
    .locator('.kn-hero')
    .getByRole('button', { name: 'Sing this song' })
    .click()
  await page
    .getByTestId('mic-ask')
    .getByRole('button', { name: 'Turn on my mic' })
    .click({ timeout: 20_000 })
  await expect(card(page)).toBeVisible({ timeout: 40_000 })
  return { errors }
}

test('a song sung to its end is scored, at 390x844 @smoke', async ({
  page,
}) => {
  test.setTimeout(75_000)
  const { errors } = await singToTheEnd(page)

  await expect(card(page)).toContainText(/(9\d|100)%/)
  await expect(card(page)).toContainText('pitch accuracy')
  await expect(card(page)).not.toContainText('No score')
  expect(errors).toEqual([])
})

/** Whether a tap at the middle of `target` reaches it. */
const onTop = (target: Locator): Promise<boolean> =>
  target.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const hit = document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2,
    )
    return hit !== null && (el === hit || el.contains(hit))
  })

/** Two frames on, a new window has its layout. Then the card is full grown. */
const standing = (target: Locator): Promise<void> =>
  target.evaluate(async (el) => {
    await new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(done)),
    )
    await Promise.all(el.getAnimations().map((growth) => growth.finished))
  })

test.describe('on a touch screen', () => {
  // A phone on its side keeps the stage. A window that short gets the desktop
  // mixer with a mouse, and nobody sings there.
  test.use({ hasTouch: true, isMobile: true })

  test('a song the speakers sang has no score, and the card says why in every window', async ({
    page,
  }) => {
    test.setTimeout(75_000)
    // The song's own note into the microphone, as the speakers would send it.
    await page.addInitScript(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const ctx = new AudioContext()
        const out = ctx.createMediaStreamDestination()
        for (const [harmonic, level] of [
          [1, 0.4],
          [2, 0.16],
          [3, 0.08],
        ]) {
          const tone = new OscillatorNode(ctx, { frequency: 220 * harmonic })
          tone.connect(new GainNode(ctx, { gain: level })).connect(out)
          tone.start()
        }
        return Promise.resolve(out.stream)
      }
    })
    const { errors } = await singToTheEnd(page)

    await expect(card(page)).toContainText('No score this time')
    await expect(card(page)).toHaveAccessibleDescription(
      'The microphone heard the song more than you. Headphones fix that.',
    )
    await expect(card(page)).not.toContainText('%')

    const close = card(page).getByRole('button', { name: 'Close', exact: true })
    for (const size of [
      { width: 1440, height: 900 },
      { width: 1024, height: 690 },
      { width: 844, height: 390 },
      { width: 667, height: 375 },
      { width: 360, height: 640 },
      { width: 320, height: 568 },
      PHONE,
    ]) {
      const where = `${size.width}x${size.height}`
      await page.setViewportSize(size)
      // From the stage to the mixer the card is mounted anew, and grows again.
      await expect(async () => {
        await standing(card(page))
        const box = (await card(page).boundingBox())!
        expect(box.x, where).toBeGreaterThanOrEqual(0)
        expect(box.y, where).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width, where).toBeLessThanOrEqual(size.width)
        expect(box.y + box.height, where).toBeLessThanOrEqual(size.height)
        // Nothing of it needs a scroll to be seen.
        expect(
          await card(page).evaluate((el) => el.scrollHeight - el.clientHeight),
          where,
        ).toBeLessThanOrEqual(0)
        const hit = (await close.boundingBox())!
        expect(hit.height, where).toBeGreaterThanOrEqual(44)
        expect(await onTop(close), where).toBe(true)
      }).toPass({ timeout: 5_000 })
    }

    await close.click()
    await expect(card(page)).toHaveCount(0)
    await expect(stage(page)).toBeVisible()
    expect(errors).toEqual([])
  })
})
