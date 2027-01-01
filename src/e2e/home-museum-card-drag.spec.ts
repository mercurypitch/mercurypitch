// ============================================================
// Home Room Hall card drag physics and Beat 1 remember-skip toggle
// ============================================================
//
// Real-mouse verification for the pointer-driven panoramic Home Room Hall
// card (drag-vs-tap discrimination, bounded wheel pan, direct tap-to-enter,
// and zero horizontal page bleed on a phone) plus the Beat 1 remember-skip
// opt-out toggle across page reloads.

import { expect, test } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

test.describe('Home Room Hall card and onboarding remember-skip', () => {
  test('drags and wheel-pans the Home Room Hall without accidental entry, then taps a room directly @smoke', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.addInitScript(() => {
      ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    })
    await page.goto('/')
    await dismissOverlays(page)
    await page.goto('/#/home')

    const card = page.locator('[data-home-museum-card]')
    await expect(card).toBeVisible({ timeout: 15_000 })
    await card.scrollIntoViewIfNeeded()

    const scroller = page.getByTestId('home-museum-scroller')
    const scrollBefore = await scroller.evaluate((el) => el.scrollLeft)
    expect(scrollBefore).toBeGreaterThan(80)

    const box = await scroller.boundingBox()
    expect(box).not.toBeNull()
    const startX = box!.x + box!.width * 0.45
    const startY = box!.y + box!.height * 0.55

    // Drag right (+220px) to pan scrollLeft left toward Ear Lab and Piano
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + 220, startY, { steps: 12 })
    await page.mouse.up()

    await expect
      .poll(() => scroller.evaluate((el) => el.scrollLeft))
      .toBeLessThan(scrollBefore - 60)
    const scrollAfterDrag = await scroller.evaluate((el) => el.scrollLeft)
    // Dragging across an arch must never trigger room navigation
    await expect(page.locator('[data-screen="home"]')).toBeVisible()

    // Bounded mouse wheel pans horizontally back toward Guitar
    await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.5)
    await page.mouse.wheel(0, 220)
    await expect
      .poll(() => scroller.evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(scrollAfterDrag + 50)

    // Pan left cleanly and tap Ear Lab arch to enter directly
    await scroller.evaluate((el) => {
      el.scrollLeft = 0
    })
    await card
      .getByRole('button', { name: 'Enter Ear Lab, Chronometer Workshop' })
      .click()
    await expect(page.locator('[data-screen="home"]')).toHaveCount(0)
  })

  test('defers onboarding when skipping without the remember toggle and stays shut once opted out @smoke', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.locator('[data-museum-onboarding]')).toBeVisible({
      timeout: 15_000,
    })

    // Open Skip confirm: toggle must default to unchecked
    await page.getByRole('button', { name: 'Skip the intro' }).click()
    const dialog = page.getByRole('alertdialog', { name: 'Skip the intro?' })
    await expect(dialog).toBeVisible()
    const rememberBox = dialog.getByRole('checkbox', {
      name: "Don't show the intro again",
    })
    await expect(rememberBox).not.toBeChecked()

    // Confirm with toggle unchecked -> lands on Home, reload re-opens Beat 1
    await dialog.getByRole('button', { name: 'Yes, skip' }).click()
    await expect(page.locator('[data-home-museum-card]')).toBeVisible({
      timeout: 15_000,
    })

    await page.reload()
    await expect(page.locator('[data-museum-onboarding]')).toBeVisible({
      timeout: 15_000,
    })

    // Check remember toggle -> confirm -> reload stays on Home
    await page.getByRole('button', { name: 'Skip the intro' }).click()
    await expect(dialog).toBeVisible()
    await rememberBox.check()
    await dialog.getByRole('button', { name: 'Yes, skip' }).click()
    await expect(page.locator('[data-home-museum-card]')).toBeVisible({
      timeout: 15_000,
    })

    await page.reload()
    await expect(page.locator('[data-home-museum-card]')).toBeVisible({
      timeout: 15_000,
    })
    await expect(page.locator('[data-onboarding-flow]')).toHaveCount(0)
  })

  for (const { width, height } of [
    { width: 320, height: 568 },
    { width: 390, height: 844 },
  ]) {
    // At 320 px the hall's three buttons and the Ascent's title each set a wider
    // column than the phone has, and all of Home stood 27 px past its edge.
    test(`keeps mobile Home free of horizontal overflow with the Room Hall card mounted, ${width} px wide`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await page.addInitScript(() => {
        ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
      })
      await page.goto('/')
      await dismissOverlays(page)
      await page.goto('/#/home')

      const card = page.locator('[data-home-museum-card]')
      await expect(card).toBeVisible({ timeout: 15_000 })

      const geometry = await page.evaluate(() => {
        const scroller = document.querySelector(
          '[data-testid="home-museum-scroller"]',
        )
        const main = document.querySelector('.main-content')
        return {
          docOverflow: document.documentElement.scrollWidth - window.innerWidth,
          mainOverflow: main ? main.scrollWidth - main.clientWidth : 0,
          scrollWidth: scroller ? scroller.scrollWidth : 0,
          clientWidth: scroller ? scroller.clientWidth : 0,
        }
      })

      expect(geometry.docOverflow).toBeLessThanOrEqual(0)
      expect(geometry.mainOverflow).toBeLessThanOrEqual(0)
      expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth + 200)
    })
  }
})
