// ============================================================
// Lyrics for a badly named file: the closest song, one tap away
// ============================================================
//
// "Metalica - Enter Sandman karaoke" has one record at LRCLIB under exactly
// those words, by another band, and the stage used to sing it unasked. Now
// the name is read, the song it comes closest to is offered as one row, and a
// tap searches with it. Driven in a browser because the row has to be on
// screen and tappable where it is drawn: the phone's stage and Jam's panel.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { writeToneWav } from './helpers/tone-wav'
import { dismissOverlays } from './helpers/ui'

interface SongSeed {
  seedSong: (input: {
    name: string
    fileHash: string
    vocalWavBase64: string
  }) => Promise<string>
}

const TONE = readFileSync(writeToneWav(330, 12)).toString('base64')

const record = (id: number, artistName: string, trackName: string) => ({
  id,
  artistName,
  trackName,
  plainLyrics: 'la la la',
  syncedLyrics: '[00:01.00]la la la\n[00:05.00]la la',
})

/** What LRCLIB answers here; every other question finds nothing. */
const ANSWERS: Record<string, unknown[]> = {
  'Metalica Enter Sandman': [record(1, 'Karaoke Box', 'Enter Sandman')],
  'Enter Sandman': [record(2, 'Metallica', 'Enter Sandman')],
  'Metallica - Enter Sandman': [record(2, 'Metallica', 'Enter Sandman')],
}

/** The app with one song in its library, and a LRCLIB of our own. Gives the
 *  song's id and the questions asked so far. */
async function withSong(
  page: Page,
  name: string,
): Promise<{ id: string; asked: string[] }> {
  const asked: string[] = []
  // This server only: nothing else a stage opens with may be waited for.
  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    async (route) => {
      const url = new URL(route.request().url())
      if (url.hostname !== 'lrclib.net') return route.abort()
      const question = url.searchParams.get('q') ?? ''
      asked.push(question)
      return route.fulfill({
        json: ANSWERS[question] ?? [],
        headers: { 'Access-Control-Allow-Origin': '*' },
      })
    },
  )
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.goto('/')
  await dismissOverlays(page)
  await page.waitForFunction(
    () =>
      (window as unknown as { __ppSongSeed?: unknown }).__ppSongSeed !==
      undefined,
  )
  const id = await page.evaluate(
    (song) =>
      (window as unknown as { __ppSongSeed: SongSeed }).__ppSongSeed.seedSong(
        song,
      ),
    { name, fileHash: `lyrics-by-name-${name}`, vocalWavBase64: TONE },
  )
  return { id, asked }
}

test.describe('on a phone', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  })

  test('the closest song is one tap from its lyrics', async ({ page }) => {
    const { id, asked } = await withSong(
      page,
      'Metalica - Enter Sandman karaoke',
    )
    await page.goto(`/#/karaoke/session/${id}/mixer`)
    await dismissOverlays(page)

    const closest = page.getByTestId('closest-song')
    await expect(closest).toContainText('Metallica · Enter Sandman', {
      timeout: 20_000,
    })
    expect(asked.length).toBeLessThanOrEqual(4)
    const box = await closest.boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(44)
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(390)

    await closest.tap()
    await expect.poll(() => asked.at(-1)).toBe('Metallica - Enter Sandman')
    const found = page.getByRole('button', { name: /Enter Sandman/ })
    await expect(found.first()).toBeVisible()
    await expect(closest).toHaveCount(0)
    await expect(page.locator('.sm-song-picker-input')).toHaveValue(
      'Metallica - Enter Sandman',
    )
  })
})

test('Jam offers the closest song too', async ({ page }) => {
  await withSong(page, 'Metalica - Enter Sandman karaoke')
  await page.goto('/#/jam')
  await dismissOverlays(page)
  await page.getByRole('button', { name: 'Create Room' }).click()
  await page.getByRole('button', { name: 'Choose a drill or a song' }).click()
  await page
    .getByRole('button', { name: /Enter Sandman/ })
    .first()
    .click()
  const closest = page.getByTestId('closest-song')
  await expect(closest).toContainText('Metallica · Enter Sandman')
  await closest.click()
  await expect(page.locator('li', { hasText: 'Enter Sandman' })).toBeVisible()
})
