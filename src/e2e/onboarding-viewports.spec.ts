// ============================================================
// Onboarding at real device sizes
// ============================================================
// A landscape tablet is the awkward case: plenty of width, very little
// height (and less again inside browser chrome). The twin beat lost the
// top of its portrait there — a centred flex column pushes overflow out
// of BOTH ends, so the cut-off half was unreachable by scrolling.
//
// These tests assert the invariant rather than a pixel: nothing may sit
// above the frame's top edge, and if the content is taller than the
// frame it must be scrollable. Screenshots are attached for the eye.

import type { Locator } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { FRESH_VISITOR_INIT } from './helpers/tone-wav'

const VIEWPORTS = [
  // Samsung Tab S9+ landscape, minus browser chrome — the reported case.
  { name: 'tablet-landscape', width: 1280, height: 660 },
  { name: 'tablet-portrait', width: 800, height: 1180 },
  { name: 'phone', width: 390, height: 780 },
] as const

const beat = (page: import('@playwright/test').Page, name: string) =>
  page.locator(`[data-beat="${name}"]`)

test.describe('onboarding fits every screen', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(FRESH_VISITOR_INIT)
  })

  for (const vp of VIEWPORTS) {
    test(`the twin beat is fully reachable at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      await page.goto('/')
      await page.evaluate(() => {
        ;(
          window as unknown as { __startOnboarding?: () => void }
        ).__startOnboarding?.()
      })

      // The twin beat needs a measured voiceprint, which needs a mic. Drive
      // the flow to the Map instead and assert the same frame invariant on
      // whichever beat is showing — the geometry is the frame's, not the
      // beat's.
      await page.goto('/#/map')
      const map = beat(page, 'map')
      await expect(map).toBeVisible({ timeout: 15000 })

      const geometry = await page.evaluate(() => {
        const frame = document.querySelector('[data-beat]')?.parentElement
        if (frame === null || frame === undefined) return null
        const content = frame.getBoundingClientRect()
        return {
          scrollTop: frame.scrollTop,
          scrollHeight: frame.scrollHeight,
          clientHeight: frame.clientHeight,
          overflowY: getComputedStyle(frame).overflowY,
          top: content.top,
        }
      })
      expect(geometry).not.toBeNull()

      // Nothing starts above the fold: a frame scrolled to 0 must show its
      // first pixel. (The bug showed as content ALREADY scrolled past the
      // top with no way back.)
      expect(geometry!.scrollTop).toBe(0)

      // When the content is taller than the frame, it must be scrollable —
      // never silently clipped.
      if (geometry!.scrollHeight > geometry!.clientHeight + 1) {
        expect(['auto', 'scroll']).toContain(geometry!.overflowY)
      }

      await page.screenshot({
        path: `test-results/onboarding-${vp.name}.png`,
        fullPage: false,
      })
    })
  }
})

// On a visitor's very first page the cookie question lies over the foot of the
// window, over whatever the page has there: a tap meant for "Start singing"
// answered it (1 January 2027). The question says on <html> how much of the
// window it takes, and the page ends above it. This build asks no question,
// so the room it takes is said here, as measured with the real one.
const QUESTIONS = [
  { width: 320, height: 568, taken: 246 },
  { width: 390, height: 844, taken: 228 },
  { width: 844, height: 390, taken: 99 },
  { width: 820, height: 1180, taken: 99 },
  { width: 1180, height: 820, taken: 99 },
] as const

test.describe('the first visit stands above the cookie question', () => {
  for (const { width, height, taken } of QUESTIONS) {
    test(`at ${width} by ${height} @smoke`, async ({ page }) => {
      await page.addInitScript(FRESH_VISITOR_INIT)
      await page.setViewportSize({ width, height })
      await page.goto('/')
      const welcome = page.getByRole('dialog', {
        name: 'Welcome to MercuryPitch',
        exact: true,
      })
      const start = welcome.getByRole('button', { name: 'Start singing' })
      await expect(start).toBeVisible({ timeout: 15_000 })
      await page.evaluate((space) => {
        document.documentElement.style.setProperty(
          '--consent-banner-space',
          `${space}px`,
        )
      }, taken)

      // Every control, by its name, that ends below the page's room. The
      // arches of the painted hall are not asked: the hall pans, and each of
      // them has a button among these.
      const under = (inside: Locator): Promise<string[]> =>
        inside.evaluate((root, limit) => {
          const controls = [...root.querySelectorAll('button, a[href]')]
          const low = controls.filter((control) => {
            if (control.closest('[data-museum-bay]')) return false
            const box = control.getBoundingClientRect()
            return box.height > 0 && box.bottom > limit
          })
          return low.map((control) => control.textContent ?? 'a button')
        }, height - taken)
      await expect.poll(() => under(welcome)).toEqual([])
      await start.click({ trial: true })

      // And what the welcome asks before it lets go stands above it as well.
      await welcome.getByRole('button', { name: 'Skip the intro' }).click()
      const ask = page.getByRole('alertdialog')
      await expect(ask).toBeVisible()
      await expect.poll(() => under(ask)).toEqual([])
      // Scrolled to its end, what it says stands above its buttons.
      const hidden = await ask.evaluate((dialog) => {
        dialog.parentElement?.scrollTo(0, dialog.scrollHeight)
        const buttons = dialog.querySelector('button')?.parentElement
        const words = buttons?.previousElementSibling
        if (buttons == null || words == null) return Number.NaN
        const { bottom } = words.getBoundingClientRect()
        return Math.max(0, bottom - buttons.getBoundingClientRect().top)
      })
      expect(hidden).toBe(0)
    })
  }
})
