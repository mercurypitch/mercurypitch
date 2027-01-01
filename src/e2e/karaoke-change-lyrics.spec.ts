// ============================================================
// Karaoke Night: other lyrics for the song on the stage
// ============================================================
//
// What needs a real browser: the way through two sheets and the header on a
// phone and on a tablet, the song playing on, and the store after a reload.
// LRCLIB is answered here; no lyrics are asked of the real one. Its route comes
// after openZenStage, whose own route for every other host would win.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { controlsFit, FITS, openZenStage, playedTo, STAGE, } from './helpers/karaoke-zen-stage'
import { openSeededSong } from './helpers/mixer-song'

test.use({ serviceWorkers: 'block', hasTouch: true, isMobile: true })

const LANTERNS = [
  '[00:00.50]Lanterns on the water',
  '[00:20.00]Every one has a name',
  '[00:40.00]None of them is mine',
].join('\n')

const RESULTS = [
  {
    id: 7,
    artistName: 'Odd Harbor',
    trackName: 'Lanterns',
    duration: 64,
    syncedLyrics: LANTERNS,
  },
  {
    id: 8,
    artistName: 'Odd Harbor',
    trackName: 'Late Ferry Home (live at the pier, the long evening version)',
    duration: 132,
    plainLyrics: 'The long evening version\nhas no times at all',
  },
]

const stage = (page: Page) => page.locator(STAGE)
const sheet = (page: Page) => page.getByTestId('change-lyrics-sheet')
const bar = (page: Page) => page.getByTestId('lyrics-trial')

async function openChange(page: Page): Promise<void> {
  await stage(page).getByRole('button', { name: 'More' }).click()
  await page.getByRole('button', { name: 'Change lyrics' }).click()
  await expect(sheet(page)).toBeVisible()
}

/** From the last result down to the ways to add one's own, in px. */
const roomUnderResults = (page: Page): Promise<number> =>
  sheet(page).evaluate((body) => {
    const rows = body.querySelectorAll('.sm-song-picker-row')
    const own = body.querySelector('.lu-root')!.parentElement!
    return (
      own.getBoundingClientRect().top -
      rows[rows.length - 1].getBoundingClientRect().bottom
    )
  })

for (const viewport of [
  { width: 1280, height: 680 },
  { width: 390, height: 844 },
]) {
  test(`at ${viewport.width}x${viewport.height} other lyrics are tried, left, kept and undone @smoke`, async ({
    page,
  }) => {
    const sent: string[] = []
    page.on('request', (request) => {
      if (request.method() !== 'GET') sent.push(request.url())
    })
    await openZenStage(page, { viewport })
    await page.route('https://lrclib.net/**', (route) =>
      route.fulfill({ json: RESULTS }),
    )
    await stage(page).getByRole('button', { name: 'Play' }).click()
    await expect(
      stage(page).getByRole('button', { name: 'Pause' }),
    ).toBeVisible()
    sent.length = 0

    // Tried: on the stage at once, and the song plays on.
    await openChange(page)
    await expect(sheet(page)).toContainText('Timed · 4 s longer')
    await expect(sheet(page)).toContainText('Not timed · 1:12 longer')
    expect(await roomUnderResults(page)).toBeGreaterThanOrEqual(0)
    await sheet(page).getByText('Lanterns', { exact: true }).click()
    await expect(sheet(page)).toBeHidden()
    await expect(stage(page)).toContainText('Lanterns on the water')
    await expect(stage(page)).not.toContainText('Last ferry out')
    await expect(bar(page)).toContainText('Lanterns · Odd Harbor')
    expect(await controlsFit(page)).toEqual(FITS)
    const at = await playedTo(page)
    await expect.poll(() => playedTo(page)).toBeGreaterThan(at)

    // Left: the song's own are back, and the results to pick another from.
    // Closed there, the song still has its own.
    await bar(page).getByRole('button', { name: 'Old lyrics' }).click()
    await expect(sheet(page)).toBeVisible()
    await expect(stage(page)).toContainText('Last ferry out')
    await expect(bar(page)).toHaveCount(0)
    await expect(sheet(page)).not.toContainText('In use')
    await sheet(page)
      .getByRole('button', { name: 'Close', exact: true })
      .click()
    await expect(sheet(page)).toBeHidden()
    await expect(stage(page)).toContainText('Last ferry out')

    // Kept: once the bar has gone they are stored, so also after a reload at
    // that very moment. The results say so.
    await openChange(page)
    await sheet(page).getByText('Lanterns', { exact: true }).click()
    await bar(page).getByRole('button', { name: 'Keep these' }).click()
    await expect(bar(page)).toHaveCount(0)
    await page.reload()
    await expect(stage(page)).toContainText('Lanterns on the water', {
      timeout: 20_000,
    })

    await openChange(page)
    await expect(sheet(page).locator('[aria-current=true]')).toContainText(
      'LanternsIn use · Timed',
    )
    await sheet(page)
      .getByRole('button', { name: 'Close', exact: true })
      .click()
    await expect(sheet(page)).toBeHidden()

    // Undone in one tap.
    await stage(page).getByRole('button', { name: 'More' }).click()
    await page.getByRole('button', { name: 'Bring back' }).click()
    await expect(stage(page)).toContainText('Last ferry out')
    await expect(stage(page)).not.toContainText('Lanterns on the water')

    expect(sent.filter((url) => !url.includes('/events'))).toEqual([])
  })
}

for (const viewport of [
  { width: 1280, height: 680 },
  { width: 390, height: 844 },
]) {
  test(`at ${viewport.width}x${viewport.height} the results stand on an opaque sheet, readable, with a file's button whole under a long list @smoke`, async ({
    page,
  }) => {
    await openZenStage(page, { viewport })
    await page.route('https://lrclib.net/**', (route) =>
      route.fulfill({
        json: Array.from({ length: 12 }, (_, i) => ({
          ...RESULTS[0],
          id: 20 + i,
          trackName: `Lanterns ${i}`,
        })),
      }),
    )
    await openChange(page)
    await expect(sheet(page)).toContainText('Lanterns 11')

    const look = await sheet(page).evaluate((body) => {
      const panel = body.closest('[role=dialog]')!
      const own = [...body.querySelectorAll('.lu-drop, .lu-chip')]
      const small = [...body.querySelectorAll('*')].filter(
        (el) =>
          [...el.childNodes].some(
            (n) => n.nodeType === 3 && n.textContent!.trim() !== '',
          ) &&
          el.getClientRects().length > 0 &&
          Number.parseFloat(getComputedStyle(el).fontSize) < 13,
      )
      const reached = (el: Element) => {
        const box = el.getBoundingClientRect()
        return [box.top + 2, box.bottom - 2].every((y) => {
          const hit = document.elementFromPoint((box.left + box.right) / 2, y)
          return hit !== null && el.contains(hit)
        })
      }
      return {
        ground: getComputedStyle(panel).backgroundColor,
        small: small.map((el) => el.textContent),
        own: own.map(reached),
        close: reached(body.querySelector('button[aria-label]')!),
      }
    })
    expect(look).toEqual({
      ground: 'rgb(24, 12, 40)',
      small: [],
      own: [true, true, true],
      close: true,
    })
  })
}

// The cookie question's height on a phone, as ConsentBanner.tsx publishes it.
for (const { width, height, cookies } of [
  { width: 320, height: 568, cookies: 192 },
  { width: 375, height: 667, cookies: 174 },
]) {
  test(`at ${width}x${height} every result is in reach over the cookie question, the paste box open or not @smoke`, async ({
    page,
  }) => {
    await openZenStage(page, { viewport: { width, height } })
    await page.route('https://lrclib.net/**', (route) =>
      route.fulfill({ json: RESULTS }),
    )
    await page.evaluate((px) => {
      document.documentElement.style.setProperty(
        '--consent-banner-space',
        `${px}px`,
      )
    }, cookies)
    await openChange(page)
    await expect(sheet(page)).toContainText('Lanterns')

    const inReach = () =>
      sheet(page).evaluate((body) =>
        [...body.querySelectorAll('.sm-song-picker-row, input, .lu-chip')]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            el.scrollIntoView({ block: 'center' })
            const box = el.getBoundingClientRect()
            const hit = document.elementFromPoint(
              (box.left + box.right) / 2,
              (box.top + box.bottom) / 2,
            )
            return hit !== null && el.contains(hit)
          }),
      )
    expect(await inReach()).not.toContain(false)
    await sheet(page).getByRole('button', { name: 'Paste lyrics' }).click()
    await expect(sheet(page).locator('.lu-paste-area')).toBeVisible()
    expect(await inReach()).not.toContain(false)
  })
}

// In the app's own Karaoke tab a small tablet has the stage upright and the
// mixer on its side. The mixer has no "Keep these", and its editors are open on
// the song's own lyrics.
test('a tablet turned to the mixer has the song its own lyrics, and no editor of theirs over kept ones @smoke', async ({
  page,
}) => {
  const upright = { width: 744, height: 1133 }
  const onItsSide = { width: 1133, height: 744 }
  await page.route('https://lrclib.net/**', (route) =>
    route.fulfill({ json: RESULTS }),
  )
  await openSeededSong(page, onItsSide)
  const mixer = page.getByTestId('mixer-zen')
  await page
    .locator('input[type=file][accept*=".lrc"]')
    .first()
    .setInputFiles({
      name: 'own.lrc',
      mimeType: 'text/plain',
      buffer: Buffer.from('[00:01.00]Last ferry out\n[00:04.00]Nobody waves'),
    })
  const words = page.locator('button[title="Edit word timings"]:visible')
  const save = page.getByRole('button', { name: /^Save/ })
  await words.first().click()
  await expect(save.first()).toBeVisible()

  await page.setViewportSize(upright)
  await openChange(page)
  await sheet(page).getByText('Lanterns', { exact: true }).click()
  await expect(stage(page)).toContainText('Lanterns on the water')

  // Turned in the middle of it: the song's own are back, as they were left.
  await page.setViewportSize(onItsSide)
  await expect(mixer).toBeVisible()
  await expect(page.locator('body')).toContainText('Last')
  await expect(page.locator('body')).not.toContainText('Lanterns')
  await expect(save.first()).toBeVisible()

  await page.setViewportSize(upright)
  await openChange(page)
  await sheet(page).getByText('Lanterns', { exact: true }).click()
  await bar(page).getByRole('button', { name: 'Keep these' }).click()
  await expect(stage(page).getByRole('button', { name: 'More' })).toBeFocused()
  await page.setViewportSize(onItsSide)
  await expect(mixer).toBeVisible()
  await expect(page.locator('body')).toContainText('Lanterns')
  await expect(save).toHaveCount(0)
})

test('a reload in the middle of a trial leaves the song its own lyrics @smoke', async ({
  page,
}) => {
  await openZenStage(page, { viewport: { width: 1280, height: 680 } })
  await page.route('https://lrclib.net/**', (route) =>
    route.fulfill({ json: RESULTS }),
  )
  await openChange(page)
  await sheet(page).getByText('Lanterns', { exact: true }).click()
  await expect(stage(page)).toContainText('Lanterns on the water')

  await page.reload()

  await expect(stage(page)).toContainText('Last ferry out', { timeout: 20_000 })
})

test('with no answer from LRCLIB the sheet says so and still takes a file @smoke', async ({
  page,
}) => {
  await openZenStage(page, { viewport: { width: 390, height: 844 } })
  await page.route('https://lrclib.net/**', (route) => route.abort())
  await openChange(page)
  await expect(sheet(page)).toContainText('LRCLIB could not be reached.')

  await sheet(page)
    .locator('input[type=file]')
    .setInputFiles({
      name: 'lanterns.lrc',
      mimeType: 'text/plain',
      buffer: Buffer.from(LANTERNS),
    })

  await expect(stage(page)).toContainText('Lanterns on the water')
  await expect(bar(page)).toContainText('lanterns')
})
