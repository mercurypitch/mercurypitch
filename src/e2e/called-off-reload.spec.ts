// ============================================================
// A reload the person calls off
// ============================================================
//
// A room whose code a deploy has replaced reloads by itself. While an upload
// runs the browser asks first, and Stay keeps the page: the card has to offer
// the reload then, not turn its spinner for ever, and has to mean it.

import { expect, test } from '@playwright/test'
import { contrast } from './helpers/color'
import { dismissOverlays, openNavTab } from './helpers/ui'

/** The card's two dark layers over a white page: the lightest it can be. */
const CARD_AT_ITS_LIGHTEST = 'rgb(30, 32, 36)'

test('a reload answered with Stay can be asked for again @smoke', async ({
  page,
}) => {
  // In the light theme, where the dark card's words once were dark as well.
  await page.addInitScript(() => {
    localStorage.setItem('pitchperfect_theme', 'light')
  })
  await page.goto('/')
  await dismissOverlays(page)
  // The room's code is gone from the origin, and an upload holds the page.
  await page.route('**/assets/ProgressRoute-*.js', (route) => route.abort())
  await page.evaluate(() => {
    window.addEventListener('beforeunload', (event) => event.preventDefault())
  })
  const asked: string[] = []
  page.on('dialog', (dialog) => {
    asked.push(dialog.type())
    void dialog.dismiss()
  })

  await openNavTab(page, 'tab-progress')
  await expect(page.getByText('Updating to the latest version')).toBeVisible()
  await expect.poll(() => asked).toEqual(['beforeunload'])

  const again = page.getByRole('button', { name: 'Reload now' })
  await expect(again).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const words = page.getByRole('alert').locator('h2, p')
  const inks = await words.evaluateAll((all) =>
    all.map((element) => getComputedStyle(element).color),
  )
  expect(inks).toHaveLength(2)
  for (const ink of inks) {
    expect(contrast(ink, CARD_AT_ITS_LIGHTEST)).toBeGreaterThanOrEqual(4.5)
  }
  await again.click()
  await expect.poll(() => asked).toEqual(['beforeunload', 'beforeunload'])
})
