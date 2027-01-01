// A song deleted in one tab: the other tab's list drops it at once and keeps the rest, and a song that plays there plays on.
import { expect, type Page, test } from '@playwright/test'
import { openSeededSong, playhead, RAIL_SONG } from './helpers/mixer-song'
import { dismissOverlays } from './helpers/ui'

const OTHER_SONG = {
  ...RAIL_SONG,
  name: 'The Song That Stays',
  fileHash: 'the-song-that-stays',
}

const card = (page: Page, name: string) =>
  page.locator('.uvr-session-result').filter({ hasText: name })

/** The Karaoke room's list of songs, in a tab of its own. */
async function openSongList(page: Page): Promise<void> {
  await page.goto('/#/karaoke')
  await dismissOverlays(page)
  await expect(card(page, RAIL_SONG.name)).toBeVisible({ timeout: 20_000 })
}

test('a song deleted in one tab leaves the other tab’s list, and plays on where it plays @smoke', async ({
  page,
  context,
}) => {
  test.setTimeout(90_000)
  await openSeededSong(page, { width: 1280, height: 900 })
  await page.evaluate(
    (song) =>
      (
        window as unknown as {
          __ppSongSeed: { seedSong: (input: unknown) => Promise<string> }
        }
      ).__ppSongSeed.seedSong(song),
    OTHER_SONG,
  )
  const [list, deleting] = [await context.newPage(), await context.newPage()]
  for (const tab of [list, deleting]) {
    await tab.setViewportSize({ width: 1280, height: 900 })
    await tab.addInitScript(() => {
      ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    })
    await openSongList(tab)
  }
  await page.bringToFront()
  await page.getByRole('button', { name: 'Play', exact: true }).first().click()
  await expect.poll(() => playhead(page)).toBeGreaterThan(0.5)

  await deleting.bringToFront()
  const song = card(deleting, RAIL_SONG.name)
  const more = song.getByRole('button', { name: 'More actions for this song' })
  // The menu closes when its button scrolls away.
  await more.scrollIntoViewIfNeeded()
  await more.click()
  await deleting.getByTestId('overflow-delete').click()
  await deleting.locator('.delete-confirm-delete').click()
  await expect(song).toHaveCount(0)

  // No reload: the list that stood open shows one song fewer.
  await expect(card(list, RAIL_SONG.name)).toHaveCount(0)
  await expect(card(list, OTHER_SONG.name)).toBeVisible()

  await page.bringToFront()
  const at = await playhead(page)
  await expect.poll(() => playhead(page)).toBeGreaterThan(at + 1)
  await expect(page.getByTestId('mixer-time-total')).toHaveText('0:30')
})
