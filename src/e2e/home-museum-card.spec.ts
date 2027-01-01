// ============================================================
// Beat 1 remember-skip toggle, and Home's width with the Room Hall on it
// ============================================================
//
// The opt-out toggle across page reloads, and zero horizontal page bleed on a
// phone with the Room Hall card mounted. How the hall itself moves is in
// room-hall.spec.ts.

import { expect, test } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

test.describe('Home Room Hall card and onboarding remember-skip', () => {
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
        const main = document.querySelector('.main-content')
        return {
          docOverflow: document.documentElement.scrollWidth - window.innerWidth,
          mainOverflow: main ? main.scrollWidth - main.clientWidth : 0,
        }
      })

      expect(geometry.docOverflow).toBeLessThanOrEqual(0)
      expect(geometry.mainOverflow).toBeLessThanOrEqual(0)
    })
  }
})
