// ============================================================
// The microphone hint keeps its words on the screen
// ============================================================
//
// A melody plays with the microphone off, and a pill over the notes says so.
// Its words stood on one line, whatever room the stage had: at 390 px they ran
// off the screen on Singing, Piano and Guitar, and "Don't show again" with
// them, so a phone had no way to put the hint away. At 820 px the sidebar
// leaves the stage 504 px, and they ran out of the pill there as well. On the
// phone's Singing stage the score and the note's name stand at the right: the
// hint keeps clear of them. The karaoke mixer has the narrowest lane, 128 px on
// an upright tablet, and the hint stays inside it.
//
// Geometry, so only a browser can tell.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { openSeededSong } from './helpers/mixer-song'
import { dismissOverlays } from './helpers/ui'

const HINT = '.mic-insight-hint'

/** The longest of the three hints, in the place of the one that shows. */
const NO_INPUT =
  'Your mic is on, but no usable input is reaching Mercury Pitch. Check the selected input and close other tabs or apps using it.'

/** The tab with its melody playing and the microphone off. */
async function playWithTheMicOff(page: Page, tab: string): Promise<void> {
  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.addInitScript((name) => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    localStorage.setItem(`pitchperfect_page_tour_offered_${name}`, 'true')
  }, tab)
  await page.goto(`/#/${tab}`)
  await dismissOverlays(page)
  await page.reload()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.locator(HINT)).toBeVisible()
}

/** What of the hint runs out: of the pill, of the stage, of the window, or
 *  under the score and the note's name. */
async function runsOut(page: Page): Promise<string[]> {
  return page.locator(HINT).evaluate((pill) => {
    const box = pill.getBoundingClientRect()
    const stage = (pill as HTMLElement).offsetParent!.getBoundingClientRect()
    const range = document.createRange()
    range.selectNodeContents(pill)
    const words = [...range.getClientRects()].filter((r) => r.width > 0)
    const out: string[] = []
    if (words.some((r) => r.right > box.right || r.left < box.left)) {
      out.push('words of the pill')
    }
    if (box.right > stage.right || box.left < stage.left) {
      out.push('pill of the stage')
    }
    if (box.right > window.innerWidth || box.left < 0) {
      out.push('pill of the window')
    }
    const signs = document.querySelectorAll(
      '[data-stage-canvas] [class*="hudChip"]',
    )
    for (const sign of signs) {
      const r = sign.getBoundingClientRect()
      if (r.left < box.right && r.top < box.bottom) out.push('under a sign')
    }
    return out
  })
}

for (const { name, use } of [
  {
    name: 'on a phone',
    use: { viewport: { width: 390, height: 844 }, hasTouch: true },
  },
  {
    name: 'on an upright tablet',
    use: { viewport: { width: 820, height: 1180 }, hasTouch: true },
  },
]) {
  test.describe(name, () => {
    test.use(use)

    for (const tab of ['singing', 'piano', 'guitar']) {
      test(`${tab}: the microphone hint stands on the stage, whole, and goes when told to`, async ({
        page,
      }) => {
        await playWithTheMicOff(page, tab)
        expect(await runsOut(page)).toEqual([])

        await page.locator(HINT).evaluate((pill, text) => {
          pill.querySelector('span')!.firstChild!.textContent = text
        }, NO_INPUT)
        expect(await runsOut(page)).toEqual([])

        await page.getByRole('button', { name: "Don't show again" }).tap()
        await expect(page.locator(HINT)).toBeHidden()
      })
    }
  })
}

test('the karaoke mixer: the microphone hint stays in its lane on an upright tablet', async ({
  page,
}) => {
  await openSeededSong(page, { width: 820, height: 1180 })
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.locator(HINT)).toBeVisible()
  expect(await runsOut(page)).toEqual([])
})
