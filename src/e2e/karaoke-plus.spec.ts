// ============================================================
// Karaoke Night's plus: the next song, added while one plays
// ============================================================
//
// What needs a real browser and a finger, on an upright phone:
//   - a song is added in three taps, the one on stage plays on, and the new
//     one comes next with its singer, and plays;
//   - the sheet's close button lies where the plus was, with lyrics behind it
//     and without, and no word moves as the sheet opens and closes;
//   - the plus works at the first touch while the other controls are away,
//     and a double tap is one press, whatever comes up under the finger;
//   - a name half typed stays, under the same keyboard, as the next song comes
//     on behind it, and a song added after the last note comes at once;
//   - the row and the sheet fit phones from 320 px, 44 px for a finger.
// The list's own rules are in src/tests/karaoke-playlist-store.tonight.test.ts.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { away, controlsFit, FITS, here, openZenStage, playedTo, playTheLongLine, settled, STAGE, wordsAt, } from './helpers/karaoke-zen-stage'

test.use({
  serviceWorkers: 'block',
  hasTouch: true,
  isMobile: true,
  launchOptions: { args: ['--mute-audio'] },
})

const SHEET = '[data-testid="tonight-sheet"]'
const PHONE = { width: 390, height: 844 }

const plus = (page: Page): Locator => page.getByTestId('stage-plus')
const sheet = (page: Page): Locator => page.locator(SHEET)
const closeButton = (page: Page): Locator =>
  sheet(page).getByRole('button', { name: 'Close', exact: true })

/** The song on the card before it starts. The stage's own head names it too. */
const nextUp = (page: Page): Locator => page.locator('h2[class*="songTitle"]')

/** Until nothing in the sheet slides or opens any more, and a tap in the place
 *  of the last one counts again: for 400 ms it is the second of a double tap
 *  (TonightSheet.tsx). */
const sheetStands = (page: Page): Promise<void> =>
  sheet(page).evaluate(async (el) => {
    await Promise.all([
      new Promise((done) => setTimeout(done, 400)),
      ...el.getAnimations({ subtree: true }).map((a) => a.finished),
    ])
  })

test('a song added while one plays comes next with its singer, and nothing else changes @smoke', async ({
  page,
}) => {
  await openZenStage(page, {
    viewport: PHONE,
    library: ['Paper Lanterns - Night Tram'],
  })
  await playTheLongLine(page)
  const stage = page.locator(STAGE)
  const from = await playedTo(page)
  const words = await wordsAt(page)

  await plus(page).tap()
  await sheetStands(page)
  await sheet(page)
    .getByRole('button', { name: /Night Tram/ })
    .tap()
  await sheet(page).getByLabel('Who sings?').fill('Mia')
  await sheet(page).getByRole('button', { name: 'Add to the list' }).tap()
  await expect(
    sheet(page).getByRole('button', { name: /1 Night Tram.*Mia/ }),
  ).toBeVisible()
  await closeButton(page).tap()
  await expect(sheet(page)).toHaveCount(0)
  await settled(page)

  await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible()
  expect(await wordsAt(page)).toEqual(words)
  const to = await playedTo(page)
  expect([to > from, to < 29]).toEqual([true, true])

  await stage.getByRole('slider', { name: 'Playback position' }).press('End')
  await expect(nextUp(page)).toHaveText('Paper Lanterns - Night Tram')
  await expect(page.getByText('Mia', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Start', exact: true }).tap()
  await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible({
    timeout: 20_000,
  })
  await expect(stage).toContainText('0:20')
})

for (const [behind, noLyrics] of [
  ['the words', false],
  ['the finder of a song without words', true],
] as const) {
  test(`over ${behind}, the sheet closes where the plus was @smoke`, async ({
    page,
  }) => {
    await openZenStage(page, { viewport: PHONE, noLyrics })
    const box = await plus(page).boundingBox()

    await plus(page).tap()
    await sheetStands(page)
    expect(await closeButton(page).boundingBox()).toEqual(box)

    await closeButton(page).tap()
    await expect(sheet(page)).toHaveCount(0)
    await expect(plus(page)).toBeFocused()
  })
}

/** Two quick touches in one place, as an impatient finger makes them. */
async function doubleTap(page: Page, button: Locator): Promise<void> {
  const box = (await button.boundingBox())!
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.touchscreen.tap(x, y)
  await page.touchscreen.tap(x, y)
}

// What the first touch brings lies under the second: the close button, and
// "Next song", which would cut the song that plays.
test('a double tap opens the sheet, and adds the song, and presses nothing else @smoke', async ({
  page,
}) => {
  await openZenStage(page, {
    viewport: PHONE,
    library: ['Paper Lanterns - Night Tram'],
  })
  await playTheLongLine(page)

  await doubleTap(page, plus(page))
  await sheetStands(page)
  await sheet(page)
    .getByRole('button', { name: /Night Tram/ })
    .tap()
  await sheetStands(page)
  await doubleTap(
    page,
    sheet(page).getByRole('button', { name: 'Add to the list' }),
  )

  await expect(
    sheet(page).getByRole('tab', { name: 'Up next 1' }),
  ).toBeVisible()
  await closeButton(page).tap()
  const stage = page.locator(STAGE)
  await expect(stage).toContainText('Late Ferry Home · Odd Harbor')
  await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible()
})

test('a name half typed stays as the next song comes on behind it', async ({
  page,
}) => {
  await openZenStage(page, {
    viewport: PHONE,
    library: [
      'Paper Lanterns - Night Tram',
      'Oslo Weather - Salt in the Radio',
    ],
  })
  await playTheLongLine(page)
  // 60 s long: nine are left for what somebody does in the sheet.
  const line = (await page
    .locator(STAGE)
    .getByRole('slider', { name: 'Playback position' })
    .boundingBox())!
  await page.touchscreen.tap(
    line.x + line.width * 0.85,
    line.y + line.height / 2,
  )
  await plus(page).tap()
  await sheetStands(page)
  await sheet(page)
    .getByRole('button', { name: /Night Tram/ })
    .tap()
  await sheetStands(page)
  await sheet(page).getByRole('button', { name: 'Add to the list' }).tap()
  await sheetStands(page)
  await sheet(page).getByRole('tab', { name: 'Add a song' }).tap()
  await sheet(page)
    .getByRole('button', { name: /Salt in the Radio/ })
    .tap()
  const name = sheet(page).getByLabel('Who sings?')
  await name.tap()
  await page.keyboard.type('Jon')

  await expect(nextUp(page)).toHaveText('Paper Lanterns - Night Tram', {
    timeout: 20_000,
  })
  await expect(name).toBeFocused()
  await page.keyboard.type('as')
  await page.keyboard.press('Enter')

  await expect(
    sheet(page).getByRole('button', { name: /1 Salt in the Radio.*Jonas/ }),
  ).toBeVisible()
})

test('a song added after the last note comes at once', async ({ page }) => {
  await openZenStage(page, {
    viewport: PHONE,
    library: ['Paper Lanterns - Night Tram'],
  })
  await playTheLongLine(page)
  const stage = page.locator(STAGE)
  await stage.getByRole('slider', { name: 'Playback position' }).press('End')
  await expect(stage.getByRole('button', { name: 'Play' })).toBeVisible()

  await plus(page).tap()
  await sheetStands(page)
  await sheet(page)
    .getByRole('button', { name: /Night Tram/ })
    .tap()
  await sheetStands(page)
  await sheet(page).getByRole('button', { name: 'Add to the list' }).tap()

  await expect(sheet(page)).toHaveCount(0)
  await expect(nextUp(page)).toHaveText('Paper Lanterns - Night Tram')
})

test('the plus opens the sheet at the first touch while the rest is away', async ({
  page,
}) => {
  await openZenStage(page, { viewport: PHONE })
  await playTheLongLine(page)
  await away(page)

  await plus(page).tap()

  await expect(sheet(page)).toBeVisible()
  await here(page)
})

for (const viewport of [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 430, height: 932 },
]) {
  test(`at ${viewport.width}x${viewport.height} the row and the sheet fit`, async ({
    page,
  }) => {
    await openZenStage(page, {
      viewport,
      library: [
        'The Long Distance Runners - Every Window on the Street Sang Back',
      ],
    })
    expect(await controlsFit(page)).toEqual(FITS)

    await plus(page).tap()
    await sheetStands(page)
    expect(await controlsFit(page, SHEET)).toEqual(FITS)

    await sheet(page)
      .getByRole('button', { name: /Every Window/ })
      .tap()
    await expect(sheet(page).getByLabel('Who sings?')).toBeVisible()
    await sheetStands(page)
    expect(await controlsFit(page, SHEET)).toEqual(FITS)
  })
}
