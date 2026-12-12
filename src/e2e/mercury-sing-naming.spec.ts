// ============================================================
// The web names the find-by-singing feature Mercury Sing
// ============================================================
//
// The Karaoke page's Sing view, the guide's section about it and the
// Karaoke settings section all say Mercury Sing, and none of them says
// Shazam. The web keeps its Speech switch in the Sing view; the native
// build's absence of it, and of any request it would make, is pinned in
// ShazamListen.speech.test.tsx, where the build constant can be forced.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

/** Words in a region, and every tooltip and accessible name inside it. */
async function everythingShown(region: Locator): Promise<string> {
  return region.evaluate((root) => {
    const labels = [...root.querySelectorAll('[title], [aria-label]')].map(
      (el) =>
        `${el.getAttribute('title') ?? ''} ${el.getAttribute('aria-label') ?? ''}`,
    )
    return `${root.textContent ?? ''} ${labels.join(' ')}`
  })
}

async function openSingView(page: Page): Promise<Locator> {
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.goto('/')
  await dismissOverlays(page)
  await page.goto('/#/karaoke/sing')
  const view = page.getByTestId('shazam-listen')
  await expect(view).toBeVisible({ timeout: 20_000 })
  return view
}

test.describe('Mercury Sing on the web', () => {
  test('the Sing view is named Mercury Sing and keeps its Speech switch', async ({
    page,
  }) => {
    const view = await openSingView(page)

    await expect(
      view.getByRole('heading', { name: 'Mercury Sing' }),
    ).toBeVisible()
    await expect(view.getByTestId('shazam-speech-toggle')).toBeVisible()
    expect(await everythingShown(view)).not.toMatch(/shazam/i)
  })

  test("the guide's section is Mercury Sing and names the web's Settings", async ({
    page,
  }) => {
    await openSingView(page)
    // The Karaoke panel's own Guide, not the sidebar's guided path.
    await page
      .locator('.header-actions')
      .getByRole('button', { name: 'Guide' })
      .click()

    const lastDot = page
      .getByRole('button', { name: /^Go to step \d+$/ })
      .last()
    await lastDot.click()
    const guide = page.locator('[class*="uvrGuideContainer"]')
    await expect(
      guide.getByRole('heading', { name: /Mercury Sing/ }),
    ).toBeVisible()
    const shown = await everythingShown(guide)
    expect(shown).not.toMatch(/shazam/i)
    expect(shown).toContain('Settings → Karaoke → Mercury Sing')
    expect(shown).toContain('Tap the microphone')
    expect(shown).toContain(
      'With indexing on, each song you separate is fingerprinted from its vocal stem',
    )
    expect(shown).toContain(
      'Say “Mercury sing” with voice control on, and a full-screen listener opens from any tab of the app or from the Karaoke Night stage.',
    )
  })

  test('the Karaoke settings section is Mercury Sing', async ({ page }) => {
    await page.addInitScript(() => {
      ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    })
    await page.goto('/')
    await dismissOverlays(page)
    await page.goto('/#/settings')
    await page.getByTestId('settings-tab-karaoke').click()

    const section = page.locator('[data-tour="settings.karaoke-shazam"]')
    await expect(section.locator('h3')).toHaveText('Mercury Sing')
    expect(await everythingShown(section)).not.toMatch(/shazam/i)
  })
})
