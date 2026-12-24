// ============================================================
// A score after the first verse of an example song: on a real page
// ============================================================
//
// Sung with the microphone on, an example song stops once its first verse is
// over and says how it went (src/features/karaoke-night/FirstVerse.tsx). The
// unit tests have when it stops, for whom, and each answer. What a browser has
// to show, with a real clock, a real microphone and the real judge:
//
// - a voice on the song's note is scored high, the song waits under the card,
//   the verse can be sung again with that score to beat, after "Keep going"
//   the song plays on from there, and the score is kept;
// - a microphone that hears the song itself gets no score, and is told why;
// - the card fits every window it opens in, with no answer out of reach;
// - the next visit opens on that score, its button on the first screen.
//
// The demo's vocal is a tone here (localKaraokeDemo), and so is the singer.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { localKaraokeDemo } from './helpers/karaoke-demo'
import { fakeMicArgs, writeStepsWav, writeToneWav } from './helpers/tone-wav'

// The song holds 220 Hz. This is 31 cents over it: in tune, as a person is,
// and too far off to be the song coming back out of the speakers.
const SINGER_WAV = writeToneWav(224, 4)

test.use({
  // Route the demo's audio in the page itself, not behind a worker's back.
  serviceWorkers: 'block',
  launchOptions: { args: fakeMicArgs(SINGER_WAV) },
})

const PHONE = { width: 390, height: 844 }
const DESKTOP = { width: 1440, height: 900 }
/** Where the page keeps the best verse of each song (verse-best.ts). */
const BEST_KEY = 'pitchperfect_kn_verse_best'
/** The verse as it is timed in the song the demo stands in for. */
const LYRICS = [
  '[00:15.84]Here is the first line',
  '[00:23.10]Here is the second',
  '[00:38.00]Here is the last of the verse',
  '[00:47.82]Here is the next verse',
].join('\n')

const card = (page: Page): Locator => page.getByTestId('first-verse')
const answer = (page: Page, name: string): Locator =>
  card(page).getByRole('button', { name })
const stage = (page: Page): Locator => page.getByTestId('karaoke-mobile-stage')
const pause = (page: Page): Locator =>
  stage(page).getByRole('button', { name: 'Pause' })
const mark = (page: Page): Locator => page.getByTestId('scrubber-mark')

/** What the page counts, and what goes wrong on it, as it happens. */
function listenTo(page: Page): { events: string[]; errors: string[] } {
  const events: string[] = []
  const errors: string[] = []
  page.on('console', (message) => {
    const text = message.text()
    if (text.startsWith('[kn-funnel]'))
      events.push(text.replace('[kn-funnel]', '').trim())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return { events, errors }
}

/** The demo on stage, sung with the microphone on, a few seconds short of the
    end of its first verse. */
async function singTheVerse(
  page: Page,
  viewport: { width: number; height: number },
  song: { lyrics: string; stem?: string } = { lyrics: LYRICS },
): Promise<{ events: string[]; errors: string[] }> {
  const heard = listenTo(page)
  await page.context().grantPermissions(['microphone'])
  await page.setViewportSize(viewport)
  await localKaraokeDemo(page)
  const { lyrics, stem } = song
  if (stem !== undefined)
    await page.route('**/demo/**/*.m4a', (route) =>
      route.fulfill({ path: stem, contentType: 'audio/wav' }),
    )
  await page.route('**/demo/**/lyrics.lrc', (route) =>
    route.fulfill({ body: lyrics, contentType: 'text/plain' }),
  )
  await page.goto('/karaoke-night')
  await page
    .locator('.kn-hero')
    .getByRole('button', { name: /^Sing (this song|it again)$/ })
    .click()
  const ask = page.getByTestId('mic-ask')
  await ask
    .getByRole('button', { name: 'Turn on my mic' })
    .click({ timeout: 20_000 })
  await expect(ask).toHaveCount(0, { timeout: 15_000 })
  await expect(pause(page)).toBeVisible()
  await expect(mark(page)).toBeVisible()
  await toTheLastLine(page)
  return heard
}

async function toTheLastLine(page: Page): Promise<void> {
  await stage(page).getByText('Here is the last of the verse').click()
}

test('a verse sung is scored, sung again and gone on from, at 390x844 @smoke', async ({
  page,
}) => {
  // The end of the verse, sung twice: most of the usual 30 seconds is song.
  test.setTimeout(60_000)
  const { events, errors } = await singTheVerse(page, PHONE)

  await expect(card(page)).toBeVisible({ timeout: 20_000 })
  await expect(card(page)).toHaveAccessibleName('First verse')
  await expect(card(page)).toHaveAccessibleDescription(/^(9\d|100)% in tune/)
  // The song waits where the verse ended.
  await expect(pause(page)).toHaveCount(0)
  await expect(stage(page)).toContainText(/0:4[56]/)

  await answer(page, 'Sing it again').click()
  await expect(card(page)).toHaveCount(0)
  await expect(pause(page)).toBeVisible()
  // Five seconds before its first line, as the song was counted in.
  await expect(stage(page)).toContainText(/0:1[0-3]/)
  await expect(
    page.getByRole('button', { name: 'Toggle your microphone' }),
  ).toHaveAttribute('aria-pressed', 'true')

  await toTheLastLine(page)
  await expect(card(page)).toBeVisible({ timeout: 20_000 })
  await expect(card(page)).toContainText(/(Up from|Your best is) (9\d|100)%/)

  await answer(page, 'Keep going').click()
  await expect(card(page)).toHaveCount(0)
  await expect(pause(page)).toBeVisible()
  await expect(stage(page)).toContainText(/0:4[6-9]/)
  // It said so once: no mark to look forward to any more.
  await expect(mark(page)).toHaveCount(0)

  expect(events.filter((name) => /verse|first_score/.test(name))).toEqual([
    'karaoke_verse_scored',
    'karaoke_first_score',
    'karaoke_verse_again',
    'karaoke_verse_on',
  ])
  // Kept for the next visit, which opens on it (the test at the end).
  expect(
    await page.evaluate((key) => localStorage.getItem(key), BEST_KEY),
  ).toMatch(/^\[\["karaoke-night-demo",(9\d|100)\]\]$/)
  expect(errors).toEqual([])
})

test('a microphone that hears the song gets no score, and is told so, at 390x844', async ({
  page,
}) => {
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
  const { events, errors } = await singTheVerse(page, PHONE)

  await expect(
    page.getByText('I hear the song more than you. Headphones fix that.'),
  ).toBeVisible({ timeout: 20_000 })
  await expect(card(page)).toHaveCount(0)
  await expect(pause(page)).toBeVisible()
  expect(events.filter((name) => /verse|first_score/.test(name))).toEqual([
    'karaoke_verse_song_heard',
  ])
  expect(errors).toEqual([])
})

/** Whether a tap at the middle of `target` reaches it. */
async function onTop(target: Locator): Promise<boolean> {
  return target.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const hit = document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2,
    )
    return hit !== null && (el === hit || el.contains(hit))
  })
}

const LONG_LINE =
  'Here is the last of the verse but one, and it is as long as they come'
/** Its verse ends a third over the singer's one note, so the card has a best
    line to name, and it takes two rows on a phone. */
const TWO_NOTES = {
  lyrics: LYRICS.replace(
    'Here is the last of the verse',
    `${LONG_LINE}\n[00:42.00]Here is one on another note`,
  ),
  stem: writeStepsWav(
    [
      { hz: 220, seconds: 42 },
      { hz: 277, seconds: 18 },
    ],
    0,
  ),
}

/** The card in every window it opens in: all of it to be seen and its answers in
    reach, with no scroll. `look` has what else it shows at that size. */
async function inEveryWindow(
  page: Page,
  look: (
    size: { width: number; height: number },
    where: string,
  ) => Promise<void>,
): Promise<void> {
  for (const size of [
    DESKTOP,
    { width: 1280, height: 720 },
    { width: 1024, height: 690 },
    PHONE,
    // The same phone, with its browser's own bars up.
    { width: 390, height: 664 },
    { width: 360, height: 640 },
    { width: 320, height: 568 },
    { width: 844, height: 390 },
    { width: 667, height: 375 },
  ]) {
    // A first visit may not have answered the cookie bar yet: without it, and
    // with the room it takes in a window of this width (lib/foot-space.ts).
    for (const bar of [0, size.width <= 460 ? 158 : 84]) {
      const where = `${size.width}x${size.height} over a ${bar} px bar`
      await page.setViewportSize(size)
      await page.evaluate((space) => {
        document.documentElement.style.setProperty(
          '--consent-banner-space',
          `${space}px`,
        )
      }, bar)
      await expect(card(page), where).toBeVisible()
      const box = (await card(page).boundingBox())!
      expect(box.x, where).toBeGreaterThanOrEqual(0)
      expect(box.y, where).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, where).toBeLessThanOrEqual(size.width)
      expect(box.y + box.height, where).toBeLessThanOrEqual(size.height - bar)
      expect(
        await card(page).evaluate((el) => el.scrollHeight - el.clientHeight),
        where,
      ).toBeLessThanOrEqual(0)
      for (const name of [
        'Back to the songs',
        'Sing it again',
        'Keep going',
        'Keep this take',
      ]) {
        const target = answer(page, name)
        const hit = (await target.boundingBox())!
        expect(hit.height, `${name} at ${where}`).toBeGreaterThanOrEqual(44)
        expect(await onTop(target), `${name} at ${where}`).toBe(true)
      }
      await look({ width: size.width, height: size.height - bar }, where)
    }
  }
}

test('the card fits every window, its answers in reach', async ({ page }) => {
  // The page has a score to stand against, too: all a card can hold.
  await page.addInitScript(
    (key) => localStorage.setItem(key, '[["karaoke-night-demo",30]]'),
    BEST_KEY,
  )
  const { errors } = await singTheVerse(page, DESKTOP, TWO_NOTES)
  await expect(card(page)).toBeVisible({ timeout: 20_000 })
  const best = card(page).getByText(LONG_LINE, { exact: true })
  await expect(best).toBeVisible()

  await inEveryWindow(page, async (room, where) => {
    // The score is one to see.
    const ring = card(page).locator('svg[viewBox="0 0 120 120"]')
    expect((await ring.boundingBox())!.width, where).toBeGreaterThanOrEqual(80)
    // The best line gives way last, over the bar of a small phone.
    if (room.height >= 550 || room.width > 460)
      await expect(best, where).toBeVisible()
  })

  // No room on the device for the take: that is said where the best line was,
  // and the button is still there to try again.
  await page.evaluate(() => {
    navigator.storage.estimate = async () =>
      Promise.resolve({ usage: 1, quota: 1 })
  })
  await answer(page, 'Keep this take').click()
  const why = card(page).getByRole('alert')
  await expect(why).toHaveText(
    'This device does not have enough local space for the take.',
  )
  await inEveryWindow(page, async (_, where) => {
    await expect(why, where).toBeVisible()
    expect(await onTop(why), where).toBe(true)
  })
  expect(errors).toEqual([])
})

test('a singer who comes back finds their score to beat, at 390x844 @smoke', async ({
  page,
}) => {
  const { events, errors } = listenTo(page)
  await page.setViewportSize(PHONE)
  await localKaraokeDemo(page)
  await page.addInitScript(
    (key) => localStorage.setItem(key, '[["karaoke-night-demo",62]]'),
    BEST_KEY,
  )
  const heading = page.getByRole('heading', { level: 1 })

  // The vocal remover's visitors came to split a song.
  await page.goto('/vocal-remover')
  await expect(heading).toContainText('Vocal remover')

  await page.goto('/karaoke-night')
  await expect(heading).toHaveText('You sang 62%. Beat it?')
  const again = page.getByRole('button', { name: 'Sing it again' })
  await expect(again).toBeEnabled()
  // Ahead of the rail, which leads this page otherwise and is still filling.
  const top = async (locator: Locator): Promise<number> =>
    (await locator.boundingBox())!.y
  expect(await top(again)).toBeLessThan(await top(page.locator('.kn-rail')))
  await expect(again).toBeInViewport({ ratio: 1 })
  await again.click()
  await expect(page.getByTestId('mic-ask')).toBeVisible({ timeout: 20_000 })

  expect(events.filter((name) => name.includes('back'))).toEqual([
    'karaoke_back_view',
    'karaoke_back_sing',
  ])
  expect(errors).toEqual([])
})
