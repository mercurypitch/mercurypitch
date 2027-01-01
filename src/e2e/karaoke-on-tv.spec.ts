// /karaoke-on-tv on a hard load: the page itself, whole on the smallest phone,
// and never the studio or the 404. Its films are checked as units
// (src/tests/karaoke-on-tv-page.test.ts): this browser can't play H.264.

import { expect, test } from '@playwright/test'

test('a hard load of /karaoke-on-tv answers 200 with the page @smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const response = await page.goto('/karaoke-on-tv')

  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle(
    'Sing Karaoke With Your Phone Mic, on TV | MercuryPitch',
  )
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('#root')).toHaveCount(0)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  // The page clips what sticks out, so a name cut off moves nothing above.
  for (const name of ['Jack', 'Emily']) {
    const box = await page.getByText(name, { exact: true }).boundingBox()
    expect(box?.x).toBeGreaterThanOrEqual(0)
    expect((box?.x ?? 320) + (box?.width ?? 0)).toBeLessThanOrEqual(320)
  }
})
