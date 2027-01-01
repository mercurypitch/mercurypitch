// ============================================================
// The Room Hall in Safari's engine
// ============================================================
//
// What src/e2e/room-hall.spec.ts holds the hall to, as far as this engine can
// be driven from outside: it takes taps, and no swipe of a finger, so a mouse
// pulls the hall here. The last test has the light in the rooms, as an iPhone
// does.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import type { Room } from '../e2e/helpers/room-hall'
import { expectStone, expectWholeDoor, expectWholeDoorsEverywhere, NO_LIGHT_INIT, openHome, pointOnDoor, ringOf, roomOf, standStill, } from '../e2e/helpers/room-hall'

test.describe.configure({ timeout: 90_000 })

test('one whole door stands in the middle at every size', async ({ page }) => {
  await page.addInitScript(NO_LIGHT_INIT)
  await openHome(page)
  await expectWholeDoorsEverywhere(page)
  await expectStone(page, 'guitar')
})

test('any pull ends at one whole door', async ({ page }) => {
  await page.addInitScript(NO_LIGHT_INIT)
  await openHome(page)
  const box = (await page.getByTestId('room-hall-stage').boundingBox())!
  const middle = { x: box.x + box.width / 2, y: box.y + box.height * 0.45 }
  for (const by of [70, 150, -60, 300]) {
    await page.mouse.move(middle.x, middle.y)
    await page.mouse.down()
    await page.mouse.move(middle.x + by, middle.y, { steps: 10 })
    await standStill(page)
    await page.mouse.up()
    await expectWholeDoor(page, await roomOf(page))
  }
})

/** Whether the hall is painted with its light, wherever the browser can. A
 *  shader that the engine doesn't take would leave the plain painting. */
const isLit = (page: Page): Promise<boolean> =>
  page
    .getByTestId('room-hall-stone')
    .locator('canvas')
    .evaluate((canvas: HTMLCanvasElement) => {
      const able = document
        .createElement('canvas')
        .getContext('webgl2', { failIfMajorPerformanceCaveat: true })
      return able === null || canvas.getContext('2d') === null
    })

test('a tap brings the door beside the middle over, and the next one opens it', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await openHome(page)
  const tapOn = async (room: Room): Promise<void> => {
    const { x, y } = await pointOnDoor(page, room)
    await page.touchscreen.tap(x, y)
  }
  await tapOn('karaoke')
  await expectWholeDoor(page, 'karaoke')
  expect(await ringOf(page)).toBe('none')
  // The light falls on the stone. Not asked before the hall has moved: this
  // engine's Linux build takes a screenshot of a WebGL canvas from the frame
  // before the last one, and the hall may have opened with a single one.
  await expectStone(page, 'karaoke')
  expect(await isLit(page)).toBe(true)
  await tapOn('drums')
  await expectWholeDoor(page, 'drums')
  await tapOn('karaoke')
  await expectWholeDoor(page, 'karaoke')
  await tapOn('sing')
  await expectWholeDoor(page, 'sing')
  await tapOn('sing')
  await expect(page.locator('[data-screen="home"]')).toHaveCount(0)
  expect(errors).toEqual([])
})
