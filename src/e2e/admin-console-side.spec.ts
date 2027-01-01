// ============================================================
// The Content Studio's side — names, icons, hidden, and a phone's sheet
// ============================================================

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

async function openStudio(page: Page, section = 'games'): Promise<void> {
  await page.addInitScript(() => {
    ;(window as Window & { E2E_TEST_MODE?: boolean }).E2E_TEST_MODE = true
    localStorage.setItem('pitchperfect_admin_key', 'e2e-admin-key')
    localStorage.setItem('pitchperfect_welcome_version', '1')
  })
  await page.goto(`/#/admin/${section}`)
  await expect(main(page)).toHaveAttribute('aria-busy', 'false')
}

const sections = (page: Page): Locator =>
  page.getByRole('navigation', { name: 'Content Studio sections' })
const rail = (page: Page): Locator => page.locator('#admin-console-side')
/** The console's page; the app behind it has a `main` of its own. */
const main = (page: Page): Locator =>
  page.getByRole('dialog', { name: 'Content Studio' }).locator('main')
const menu = (page: Page): Locator =>
  page.getByRole('button', { name: 'Show the sections' })

async function widthOf(part: Locator): Promise<number> {
  return Math.round((await part.boundingBox())?.width ?? 0)
}

/** The page scrolls up and down in its own part, and nothing else moves. */
async function expectToStandStill(page: Page): Promise<void> {
  const moved = await main(page).evaluate((part) => {
    const studio = part.closest('[role="dialog"]')!
    studio.scrollTop = 1000
    return [
      document.documentElement.scrollWidth - window.innerWidth,
      part.scrollWidth - part.clientWidth,
      studio.scrollTop,
    ]
  })
  expect(moved).toEqual([0, 0, 0])
}

// Route requests in the page itself, not behind a service worker's back.
test.use({ serviceWorkers: 'block' })

test.describe('on a PC', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('a real mouse folds the side, hides it, and brings it up at the edge @smoke', async ({
    page,
  }) => {
    await openStudio(page)
    await expect(rail(page)).toBeVisible()
    expect(await widthOf(rail(page))).toBe(212)

    await page.getByRole('button', { name: 'Fold to icons' }).click()
    expect(await widthOf(rail(page))).toBe(72)
    // The name comes up beside the icon, outside the side's own width.
    const lessons = sections(page).getByRole('button', { name: 'Lessons' })
    await lessons.hover()
    const name = rail(page).getByText('Lessons').last()
    await expect(name).toBeInViewport({ ratio: 1 })
    expect((await name.boundingBox())?.x ?? 0).toBeGreaterThan(60)

    await page.reload()
    await expect(rail(page)).toBeVisible()
    expect(await widthOf(rail(page))).toBe(72)

    await page.getByRole('button', { name: 'Show names' }).click()
    await page.getByRole('button', { name: 'Hide', exact: true }).click()
    await expect(rail(page)).toBeHidden()
    await expect(menu(page)).toBeFocused()
    expect(await widthOf(main(page))).toBe(1440)

    await page.mouse.move(700, 400)
    await page.mouse.move(2, 400, { steps: 8 })
    await expect(rail(page)).toBeVisible()
    await page.mouse.move(700, 400, { steps: 8 })
    await expect(rail(page)).toBeHidden()

    // Opened by its button it goes with a tap beside it.
    await menu(page).click()
    await expect(
      sections(page).getByRole('button', { name: 'Party Games' }),
    ).toBeFocused()
    await page.mouse.click(900, 500)
    await expect(rail(page)).toBeHidden()
    await expectToStandStill(page)
  })

  test('it lies over all of a page that has layers of its own', async ({
    page,
  }) => {
    await page.route('**/api/admin-proxy/**', (route) =>
      route.fulfill({
        json: route.request().url().endsWith('/admin/session')
          ? {
              authorized: true,
              mode: 'access',
              identity: { subject: 'owner@example.com', kind: 'user' },
              accessConfigured: true,
              accessStrict: true,
            }
          : { exercises: [], pathId: 'the-ascent', assignments: [] },
      }),
    )
    await page.addInitScript(() => {
      localStorage.setItem('pitchperfect_welcome_version', '1')
      localStorage.setItem('mp_admin_console_side', 'hidden')
    })
    await page.goto('/#/admin/ascent')
    await expect(main(page).getByRole('rowheader').first()).toBeVisible()

    // Brought up at the edge the page is not inert, so a point answers with
    // what is drawn on top there.
    await page.mouse.move(700, 400)
    await page.mouse.move(2, 400, { steps: 8 })
    await expect(rail(page)).toBeVisible()
    await expect
      .poll(() =>
        rail(page).evaluate((side) => {
          const box = side.getBoundingClientRect()
          const covered = new Set<string>()
          for (let x = 6; x < box.right - 4; x += 20) {
            for (let y = 6; y < box.bottom; y += 20) {
              const top = document.elementFromPoint(box.left + x, y)
              if (!side.contains(top)) covered.add(top?.textContent ?? '')
            }
          }
          return [box.left, ...covered]
        }),
      )
      .toEqual([0])
  })

  test('the keyboard alone folds it, opens it and walks it', async ({
    page,
  }) => {
    await openStudio(page)
    // Nothing is picked yet, so the width decides.
    for (const [width, side] of [
      [1024, 72],
      [1439, 72],
      [1440, 212],
    ] as const) {
      await page.setViewportSize({ width, height: 900 })
      await expect.poll(() => widthOf(rail(page))).toBe(side)
      await expectToStandStill(page)
    }

    await page.keyboard.press('[')
    expect(await widthOf(rail(page))).toBe(72)
    await page.keyboard.press('[')
    expect(await widthOf(rail(page))).toBe(212)

    await page.getByRole('button', { name: 'Hide', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(menu(page)).toBeFocused()
    await page.keyboard.press('Enter')
    const games = sections(page).getByRole('button', { name: 'Party Games' })
    await expect(games).toBeFocused()

    // Tab stays on the side while it lies over the page.
    const stops: string[] = []
    for (let presses = 0; presses < 4; presses += 1) {
      await page.keyboard.press('Tab')
      stops.push(
        await page.evaluate(() => {
          const stop = document.activeElement
          const held = stop?.closest('#admin-console-side') !== null
          return held
            ? (stop?.textContent ?? '') || (stop?.ariaLabel ?? '')
            : ''
        }),
      )
    }
    expect(stops).toEqual([
      'Owner access',
      'Keep it open',
      'Exercises',
      'Ascent',
    ])

    await page.keyboard.press('Escape')
    await expect(rail(page)).toBeHidden()
    await expect(menu(page)).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(games).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#\/admin\/features$/)
    await expect(
      page.getByRole('heading', { name: 'Experimental Features' }),
    ).toBeVisible()
    await expect(rail(page)).toBeHidden()
  })
})

test.describe('on a tablet', () => {
  test.use({
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
    isMobile: true,
  })

  test('a finger reads each name under its icon, hides the side and keeps it', async ({
    page,
  }) => {
    await openStudio(page)
    expect(await widthOf(rail(page))).toBe(88)
    const tokens = await sections(page)
      .getByRole('button')
      .evaluateAll((all) =>
        all.map((token) => {
          const name = token.lastElementChild as HTMLElement
          return {
            name: name.textContent,
            finger: token.getBoundingClientRect().height >= 44,
            whole: name.getBoundingClientRect().width <= 88,
          }
        }),
      )
    expect(tokens).toHaveLength(9)
    expect(tokens.filter((token) => !token.finger || !token.whole)).toEqual([])

    await page.getByRole('button', { name: 'Hide', exact: true }).tap()
    await expect(rail(page)).toBeHidden()
    await menu(page).tap()
    await page.getByRole('button', { name: 'Keep it open' }).tap()
    await expect(rail(page)).toBeVisible()
    expect(await widthOf(main(page))).toBe(680)
    await expectToStandStill(page)
  })
})

test.describe('on a phone', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })

  test('one strip names the page and opens all nine in a sheet', async ({
    page,
  }) => {
    await openStudio(page)
    const strip = page.locator('button[aria-controls="admin-console-side"]')
    await expect(strip).toHaveText('Party Games')

    // Upright, a small one, and lying on its side.
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [844, 390],
    ] as const) {
      await page.setViewportSize({ width, height })
      await expect(rail(page)).toBeHidden()
      await strip.tap()
      await expect(rail(page)).toBeVisible()
      await expect
        .poll(() =>
          rail(page).evaluate(
            (sheet) =>
              [...sheet.querySelectorAll('button')].filter((button) => {
                const box = button.getBoundingClientRect()
                return (
                  box.height >= 44 &&
                  box.top >= 48 &&
                  box.bottom <= window.innerHeight &&
                  box.left >= 0 &&
                  box.right <= window.innerWidth
                )
              }).length,
          ),
        )
        .toBe(11)

      // A tap beside the sheet closes it and presses nothing under it.
      await page.touchscreen.tap(width / 2, 20)
      await expect(rail(page)).toBeHidden()
      await expectToStandStill(page)
    }

    await strip.tap()
    await sections(page).getByRole('button', { name: 'Features' }).tap()
    await expect(page).toHaveURL(/#\/admin\/features$/)
    await expect(rail(page)).toBeHidden()
    await expect(strip).toHaveText('Features')
    await expect(strip).toBeFocused()
  })
})
