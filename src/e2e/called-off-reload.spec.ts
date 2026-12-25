// ============================================================
// A reload the person calls off
// ============================================================
//
// A room whose code a deploy has replaced reloads by itself. While an upload
// runs the browser asks first, and Stay keeps the page: the card has to offer
// the reload then, not turn its spinner for ever, and has to mean it.

import { expect, test } from '@playwright/test'
import { dismissOverlays, openNavTab } from './helpers/ui'

test('a reload answered with Stay can be asked for again @smoke', async ({
  page,
}) => {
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
  await again.click()
  await expect.poll(() => asked).toEqual(['beforeunload', 'beforeunload'])
})
