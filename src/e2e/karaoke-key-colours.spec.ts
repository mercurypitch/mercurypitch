// ============================================================
// The key in the stage's sheets wears the stage's colours
// ============================================================
//
// The stepper and "Find my key" are shared with the Jam and the app, and take
// their colours by the app's names. On Karaoke Night's stage those are greys,
// in sheets of lilac (owner, 1 Jan 2027). An upright phone has the key in
// More, a tablet on its side in a sheet of its own.

import type { Locator } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { openZenStage, STAGE } from './helpers/karaoke-zen-stage'

test.use({ serviceWorkers: 'block', hasTouch: true, isMobile: true })

/** As "Text size" has its buttons in the same sheet. */
const INK = 'rgb(244, 236, 255)'
const GROUND = 'rgba(255, 255, 255, 0.08)'
const EDGE = 'rgba(183, 154, 224, 0.3)'

const coloursOf = (part: Locator): Promise<Record<string, string>> =>
  part.evaluate((el) => {
    const { color, backgroundColor, borderTopColor } = getComputedStyle(el)
    return { ink: color, ground: backgroundColor, edge: borderTopColor }
  })

for (const { viewport, opener, smoke } of [
  {
    viewport: { width: 390, height: 844 },
    opener: /^More$/,
    smoke: ' @smoke',
  },
  { viewport: { width: 1280, height: 680 }, opener: /^Key/, smoke: '' },
]) {
  test(`at ${viewport.width}x${viewport.height} the key's stepper has the sheet's colours${smoke}`, async ({
    page,
  }) => {
    await openZenStage(page, { viewport })
    await page.locator(STAGE).getByRole('button', { name: opener }).click()

    const key = page.getByTestId('key-shift-control')
    await expect(key).toBeVisible()
    const stepper = key.getByRole('button').first().locator('..')
    expect(await coloursOf(stepper)).toEqual({
      ink: INK,
      ground: GROUND,
      edge: EDGE,
    })
    expect(
      await coloursOf(key.getByRole('button', { name: /find my key/i })),
    ).toEqual({ ink: INK, ground: GROUND, edge: EDGE })
  })
}
