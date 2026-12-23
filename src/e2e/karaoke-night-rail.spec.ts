// ============================================================
// Karaoke Night's side panel takes no row for its own button
// ============================================================
// "Hide panel" stood in a row above the panel's first card, and the stage
// skipped the same 44 px to start level with that card. A tablet held
// sideways has little height to give: the mixer lost a line of lyrics to it.
// The button sits in the first card's corner now, so both columns start at
// the top of the page's body, and it covers none of the card's words.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { hitArea } from './helpers/hit-area'

const TABLET = { width: 1280, height: 720 }
const DESKTOP = { width: 1440, height: 900 }

async function openPage(page: Page): Promise<void> {
  // This server only; the demo song's lyrics live on another host.
  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.goto('/karaoke-night')
  await expect(page.getByRole('button', { name: 'Hide panel' })).toBeVisible()
}

/** Where the two columns start, and whether the button is on any words. */
const layout = (page: Page) =>
  page.evaluate(() => {
    const one = (selector: string): Element => {
      const found = document.querySelector(selector)
      if (found === null) throw new Error(`no ${selector}`)
      return found
    }
    const body = one('.kn-body')
    const stage = one('.kn-stage')
    const card = one('.kn-rail .kn-card')
    const cardBox = card.getBoundingClientRect()
    const button = one(
      'button[aria-label="Hide panel"]',
    ).getBoundingClientRect()
    const words: string[] = []
    const texts = document.createTreeWalker(card, NodeFilter.SHOW_TEXT)
    while (texts.nextNode() !== null) {
      const range = document.createRange()
      range.selectNodeContents(texts.currentNode)
      for (const line of range.getClientRects())
        if (
          line.left < button.right &&
          line.right > button.left &&
          line.top < button.bottom &&
          line.bottom > button.top
        )
          words.push(texts.currentNode.textContent ?? '')
    }
    const paddingTop = (element: Element): number =>
      parseFloat(getComputedStyle(element).paddingTop)
    return {
      bodyStarts: body.getBoundingClientRect().top + paddingTop(body),
      stageStarts: stage.getBoundingClientRect().top + paddingTop(stage),
      cardStarts: cardBox.top,
      buttonInCard:
        button.left >= cardBox.left &&
        button.right <= cardBox.right &&
        button.top >= cardBox.top &&
        button.bottom <= cardBox.bottom,
      wordsUnderButton: words,
    }
  })

for (const [name, viewport, hasTouch] of [
  ['a tablet held sideways', TABLET, true],
  ['a computer', DESKTOP, false],
] as const) {
  test.describe(name, () => {
    test.use({ viewport, hasTouch, isMobile: hasTouch })

    test('starts the panel and the stage at the top, the button in the first card', async ({
      page,
    }) => {
      // Arrange
      await openPage(page)

      // Act
      const found = await layout(page)

      // Assert
      expect(found.cardStarts).toBeCloseTo(found.bodyStarts, 0)
      expect(found.stageStarts).toBeCloseTo(found.cardStarts, 0)
      expect(found.buttonInCard).toBe(true)
      expect(found.wordsUnderButton).toEqual([])
    })
  })
}

test.describe('under a finger', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true })

  test('puts the panel away and brings it back, each a full press', async ({
    page,
  }) => {
    // Arrange
    await openPage(page)
    const hide = page.getByRole('button', { name: 'Hide panel' })
    const show = page.getByRole('button', { name: 'Show panel' })
    const opener = page.getByText("Tonight's opener", { exact: true })
    const hidePress = await hitArea(hide)

    // Act: away
    await hide.tap()

    // Assert
    await expect(show).toBeVisible()
    await expect(opener).toBeHidden()
    const strip = page.locator('.kn-rail-icon:visible')
    const presses = [hidePress]
    for (const icon of await strip.all()) presses.push(await hitArea(icon))
    expect(presses.length).toBeGreaterThan(3)
    for (const { hit } of presses) {
      expect(hit[0]).toBeGreaterThanOrEqual(44)
      expect(hit[1]).toBeGreaterThanOrEqual(44)
    }

    // Act: back
    await show.tap()

    // Assert
    await expect(opener).toBeVisible()
    await expect(hide).toBeVisible()
  })
})
