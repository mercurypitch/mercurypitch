// ============================================================
// Karaoke Night on a tablet: one set of buttons, and two level columns
// ============================================================
// The top bar's buttons were drawn in five ways, Add music 44 px tall in a
// white frame among them. In the mixer's fixed two columns the waveform on the
// left stood 60 px taller than the one beside it, so the lyrics started lower
// than the pitch chart, and both headings were cut off at the panel's edge.
// The voice pill lay on the music credit. The songs beside the stage pushed
// the page past a low window, and a small tablet turned on its side during a
// song put its singer in the mixer. All of it measured here, on the screens it
// is used on.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { hitArea, sharePress } from './helpers/hit-area'
import { writeToneWav } from './helpers/tone-wav'

const TONE_WAV = writeToneWav(220, 2)
const SIDEWAYS = { width: 1315, height: 697 }

test.use({ serviceWorkers: 'block' })

/** The demo from this server alone, on stage by its address. */
async function openDemo(
  page: Page,
  saved: Record<string, string> = {},
): Promise<string[]> {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.route('**/demo/**/*.m4a', (route) =>
    route.fulfill({ path: TONE_WAV, contentType: 'audio/wav' }),
  )
  await page.route('**/demo/**/lyrics.lrc', (route) =>
    route.fulfill({
      body: '[00:00.20]The first line\n[00:01.00]And the one after it',
      contentType: 'text/plain',
    }),
  )
  await page.addInitScript((entries) => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
    // Only what is not there yet: a reload keeps what the page has saved.
    for (const [key, value] of entries)
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value)
  }, Object.entries(saved))
  await page.goto('/karaoke-night?session=karaoke-night-demo')
  return errors
}

const IN_THE_MIXER = { pitchperfect_kn_view: 'mixer' }
const IN_TWO_COLUMNS = {
  ...IN_THE_MIXER,
  // The songs folded away: open, their cards are taller than a low window.
  pitchperfect_kn_rail_collapsed: 'true',
  pitchperfect_kn_workspace_prefs: JSON.stringify({ layout: 'fixed-2col' }),
}

const mixer = (page: Page) => page.locator('.stem-mixer--performance')
const zenStage = (page: Page) => page.getByTestId('karaoke-mobile-stage')

for (const { name, size, touch } of [
  { name: 'a tablet held sideways', size: SIDEWAYS, touch: true },
  {
    name: 'a small tablet held sideways',
    size: { width: 1024, height: 700 },
    touch: true,
  },
  {
    name: 'a tablet held upright',
    size: { width: 820, height: 1180 },
    touch: true,
  },
  { name: 'a computer', size: { width: 1440, height: 900 }, touch: false },
]) {
  test.describe(name, () => {
    test.use({ viewport: size, hasTouch: touch, isMobile: touch })

    test('draws the top bar as one set of buttons, inside the window @smoke', async ({
      page,
    }) => {
      // Arrange: a song on stage, which brings the bar's last button
      await openDemo(page, IN_THE_MIXER)
      await expect(mixer(page)).toBeVisible({ timeout: 20_000 })
      const bar = page.locator('header.kn-topbar')
      await expect(bar.getByRole('button', { name: 'Sign in' })).toBeVisible()
      const buttons = await bar.locator('.kn-topbar-links :is(a, button)').all()
      const shown = []
      for (const button of buttons)
        if (await button.isVisible()) shown.push(button)

      // Act
      const looks = []
      for (const button of shown)
        looks.push(
          await button.evaluate((element) => {
            const { height, left, right } = element.getBoundingClientRect()
            const { borderRadius } = getComputedStyle(element)
            return { height, left, right, borderRadius }
          }),
        )
      const presses = []
      for (const button of shown) presses.push(await hitArea(button))

      // Assert
      expect(shown.length).toBeGreaterThanOrEqual(4)
      for (const look of looks) {
        expect(look.height).toBeCloseTo(34, 0)
        expect(look.borderRadius).toBe('999px')
        expect(look.left).toBeGreaterThanOrEqual(0)
        expect(look.right).toBeLessThanOrEqual(size.width)
      }
      for (const [i, press] of presses.entries()) {
        expect(press.ownsItsBox).toBe(true)
        if (touch) {
          expect(press.hit[0]).toBeGreaterThanOrEqual(44)
          expect(press.hit[1]).toBeGreaterThanOrEqual(44)
        }
        for (const other of presses.slice(i + 1))
          expect(sharePress(press.rect, other.rect)).toBe(false)
      }
    })
  })
}

for (const { name, size, touch } of [
  { name: 'a tablet held sideways', size: SIDEWAYS, touch: true },
  { name: 'a computer', size: { width: 1440, height: 900 }, touch: false },
]) {
  test.describe(`the fixed two columns on ${name}`, () => {
    test.use({ viewport: size, hasTouch: touch, isMobile: touch })

    test('stand on the same lines, with nothing cut off or covered @smoke', async ({
      page,
    }) => {
      // Arrange
      const errors = await openDemo(page, IN_TWO_COLUMNS)
      const chart = page.locator('[data-fixed-panel="pitch"]')
      await expect(chart).toBeVisible({ timeout: 20_000 })
      await expect(page.getByText('The first line').first()).toBeVisible()

      // Act
      const found = await page.evaluate(() => {
        const box = (selector: string) => {
          const element = document.querySelector(selector)
          if (element === null) throw new Error(`no ${selector}`)
          const { top, bottom, left, right, height } =
            element.getBoundingClientRect()
          return { top, bottom, left, right, height }
        }
        const cut: string[] = []
        for (const panel of document.querySelectorAll(
          '.sm-fixed-col > .sm-workspace-panel',
        )) {
          const edge = panel.getBoundingClientRect()
          for (const control of panel.querySelectorAll(
            '.sm-panel-header :is(button, select)',
          )) {
            const { left, right, bottom, width } =
              control.getBoundingClientRect()
            if (width === 0) continue
            if (
              left < edge.left - 0.5 ||
              right > edge.right + 0.5 ||
              bottom > edge.bottom + 0.5
            )
              cut.push(control.getAttribute('title') ?? control.className)
          }
        }
        return {
          overview: box('[data-fixed-panel="overview"]'),
          live: box('[data-fixed-panel="live"]'),
          lyrics: box('.sm-fixed-col-left > .sm-panel-fill'),
          pitch: box('[data-fixed-panel="pitch"]'),
          credit: box('.kn-credits-toggle'),
          pill: box('[data-testid="voice-control-pill"]'),
          footer: box('.kn-footer'),
          cut,
          scrolls: document.documentElement.scrollHeight - window.innerHeight,
        }
      })

      // Assert
      expect(found.live.top).toBeCloseTo(found.overview.top, 0)
      expect(found.live.bottom).toBeCloseTo(found.overview.bottom, 0)
      expect(found.pitch.top).toBeCloseTo(found.lyrics.top, 0)
      expect(found.pitch.bottom).toBeCloseTo(found.lyrics.bottom, 0)
      expect(found.lyrics.height).toBeGreaterThan(2 * found.overview.height)
      expect(found.cut).toEqual([])
      expect(found.pill.right).toBeLessThanOrEqual(found.credit.left)
      expect(found.scrolls).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  })
}

test.describe('a waveform dragged taller', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('takes the one beside it along, and stays so @smoke', async ({
    page,
  }) => {
    // Arrange
    await openDemo(page, IN_TWO_COLUMNS)
    const panel = (id: string) => page.locator(`[data-fixed-panel="${id}"]`)
    const box = async (id: string) => {
      const found = await panel(id).boundingBox()
      if (found === null) throw new Error(`no ${id}`)
      return found
    }
    await expect(panel('pitch')).toBeVisible({ timeout: 20_000 })
    const before = await box('overview')
    const handle = await panel('overview')
      .locator('.sm-resize-handle')
      .boundingBox()
    if (handle === null) throw new Error('no handle')

    // Act
    const x = handle.x + handle.width / 2
    const y = handle.y + handle.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + 30, { steps: 4 })
    await page.mouse.move(x, y + 60, { steps: 4 })
    await page.mouse.up()

    // Assert
    const level = async () => {
      expect((await box('overview')).height).toBeCloseTo(before.height + 60, 0)
      expect((await box('live')).height).toBeCloseTo(before.height + 60, 0)
      const lyrics = await page
        .locator('.sm-fixed-col-left > .sm-panel-fill')
        .boundingBox()
      expect((await box('pitch')).y).toBeCloseTo(lyrics!.y, 0)
    }
    await level()
    await page.reload()
    await expect(panel('pitch')).toBeVisible({ timeout: 20_000 })
    await level()
  })
})

for (const { name, size, touch } of [
  { name: 'a tablet held sideways', size: SIDEWAYS, touch: true },
  { name: 'a computer', size: { width: 1440, height: 900 }, touch: false },
]) {
  test.describe(`a waveform pulled past the end of its column on ${name}`, () => {
    test.use({ viewport: size, hasTouch: touch, isMobile: touch })

    test('leaves the lyrics and the chart their room, and its edge in reach @smoke', async ({
      page,
    }) => {
      // Arrange
      await openDemo(page, IN_TWO_COLUMNS)
      const chart = page.locator('[data-fixed-panel="pitch"]')
      await expect(chart).toBeVisible({ timeout: 20_000 })
      const handle = page.locator(
        '[data-fixed-panel="overview"] > .sm-resize-handle',
      )
      const grip = (await handle.boundingBox())!

      // Act
      const x = grip.x + grip.width / 2
      await page.mouse.move(x, grip.y + grip.height / 2)
      await page.mouse.down()
      await page.mouse.move(x, size.height / 2, { steps: 4 })
      await page.mouse.move(x, size.height - 4, { steps: 4 })
      await page.mouse.up()

      // Assert
      const found = await page.evaluate(() => {
        const box = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect()
        const column = box('.sm-fixed-col-right')
        const under = [...document.querySelectorAll('.sm-fixed-col')].map(
          (each) => each.scrollHeight - each.clientHeight,
        )
        return {
          end: column.bottom,
          overview: box('[data-fixed-panel="overview"]').bottom,
          live: box('[data-fixed-panel="live"]').bottom,
          chart: box('[data-fixed-panel="pitch"]'),
          under,
        }
      })
      expect(found.live).toBeCloseTo(found.overview, 0)
      expect(found.overview).toBeGreaterThan(grip.y + 60)
      expect(found.chart.height).toBeGreaterThanOrEqual(179.5)
      expect(found.chart.bottom).toBeLessThanOrEqual(found.end + 0.5)
      expect(Math.max(...found.under)).toBeLessThanOrEqual(1)

      // Its edge can be taken again, and pulled back up.
      const again = (await handle.boundingBox())!
      await page.mouse.move(x, again.y + again.height / 2)
      await page.mouse.down()
      await page.mouse.move(x, again.y - 50, { steps: 4 })
      await page.mouse.up()
      const back = (await handle.boundingBox())!
      expect(back.y).toBeLessThan(again.y - 40)
    })
  })
}

test.describe('a pitch chart pulled to the end of its column', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('fills it in a taller window too, level with the lyrics @smoke', async ({
    page,
  }) => {
    // Arrange: a chart its singer had pulled up
    await openDemo(page, {
      ...IN_TWO_COLUMNS,
      pitchperfect_kn_workspace_prefs: JSON.stringify({
        layout: 'fixed-2col',
        dragged: { pitch: 240 },
      }),
    })
    const chart = page.locator('[data-fixed-panel="pitch"]')
    await expect(chart).toBeVisible({ timeout: 20_000 })
    const shortOfTheLyrics = () =>
      page.evaluate(() => {
        const end = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect().bottom
        return Math.round(
          end('.sm-fixed-col-left > .sm-panel-fill') -
            end('[data-fixed-panel="pitch"]'),
        )
      })
    expect(await shortOfTheLyrics()).toBeGreaterThan(50)

    // Act
    const edge = (await chart.locator('> .sm-resize-handle').boundingBox())!
    const x = edge.x + edge.width / 2
    await page.mouse.move(x, edge.y + edge.height / 2)
    await page.mouse.down()
    await page.mouse.move(x, 880, { steps: 6 })
    await page.mouse.up()
    const height = async () => (await chart.boundingBox())!.height
    const pulled = await height()
    expect(await shortOfTheLyrics()).toBe(0)
    await page.setViewportSize({ width: 1440, height: 1060 })

    // Assert
    await expect.poll(height).toBeCloseTo(pulled + 160, 0)
    expect(await shortOfTheLyrics()).toBe(0)
  })
})

test.describe('the songs beside a song on stage', () => {
  // Low enough that the cards are taller than the stage in any font.
  test.use({
    viewport: { width: 1315, height: 600 },
    hasTouch: true,
    isMobile: true,
  })

  test('scroll by themselves in a low window, and the page stays put @smoke', async ({
    page,
  }) => {
    // Arrange
    await openDemo(page, IN_THE_MIXER)
    await expect(mixer(page)).toBeVisible({ timeout: 20_000 })
    const songs = page.locator('aside.kn-rail')
    const last = songs.locator('.kn-card').last()
    await expect(last).toContainText('Other devices')

    // Act
    await last.evaluate((card) => card.scrollIntoView({ block: 'end' }))

    // Assert: there was something to scroll, and it was not the page
    const found = await page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect()
      const rail = document.querySelector('aside.kn-rail')!
      const cards = rail.querySelectorAll('.kn-card')
      return {
        page: document.documentElement.scrollHeight - window.innerHeight,
        rail: rail.scrollHeight - rail.clientHeight,
        sideways: rail.scrollWidth - rail.clientWidth,
        railTop: box('aside.kn-rail').top - box('.kn-stage').top,
        railEnd: box('aside.kn-rail').bottom - box('.kn-stage').bottom,
        lastEnd:
          cards[cards.length - 1]!.getBoundingClientRect().bottom -
          box('aside.kn-rail').bottom,
      }
    })
    expect(found.rail).toBeGreaterThan(20)
    expect(found.page).toBeLessThanOrEqual(0)
    expect(found.sideways).toBeLessThanOrEqual(0)
    expect(found.railTop).toBeCloseTo(0, 0)
    expect(found.railEnd).toBeCloseTo(0, 0)
    expect(found.lastEnd).toBeLessThanOrEqual(0.5)
  })

  test('fade out at an edge that hides more of them, and only there @smoke', async ({
    page,
  }) => {
    // Arrange
    await openDemo(page, IN_THE_MIXER)
    await expect(mixer(page)).toBeVisible({ timeout: 20_000 })
    const songs = page.locator('aside.kn-rail')
    await expect(songs.locator('.kn-card').last()).toContainText(
      'Other devices',
    )
    // Between which heights of the panel the mask leaves them alone
    const clear = () =>
      songs.evaluate((rail) => {
        const mask = getComputedStyle(rail).maskImage
        const stops = mask.match(/(?<=rgb\(0, 0, 0\) )(calc\([^)]*\)|[^,]+)/g)
        return { from: stops?.[0], to: stops?.[1] }
      })

    // Assert: at the first song, at the last card, and in a window for all
    const end = 'calc(100% - 32px)'
    await expect.poll(clear).toEqual({ from: '0px', to: end })
    await songs.evaluate((rail) => rail.scrollTo(0, rail.scrollHeight))
    await expect.poll(clear).toEqual({ from: '32px', to: '100%' })
    await page.setViewportSize({ width: 1315, height: 900 })
    await expect.poll(clear).toEqual({ from: '0px', to: '100%' })
  })
})

test.describe('the songs beside a song on a tablet held sideways', () => {
  test.use({ viewport: SIDEWAYS, hasTouch: true, isMobile: true })

  test('fit beside the stage when there are three cards @smoke', async ({
    page,
  }) => {
    // Arrange
    await openDemo(page, IN_THE_MIXER)
    await expect(mixer(page)).toBeVisible({ timeout: 20_000 })
    const songs = page.locator('aside.kn-rail')

    // Act
    await expect(songs.locator('.kn-card').last()).toContainText(
      'Other devices',
    )

    // Assert
    const pastTheStage = await songs.evaluate((rail) => {
      const end = (element: Element) => element.getBoundingClientRect().bottom
      const cards = rail.querySelectorAll('.kn-card')
      return (
        end(cards[cards.length - 1]!) -
        end(document.querySelector('.kn-stage')!)
      )
    })
    expect(pastTheStage).toBeLessThanOrEqual(0)
  })
})

test.describe('a small tablet turned on its side during a song', () => {
  // Held upright it is as narrow as a phone, and has the phone's stage.
  test.use({
    viewport: { width: 744, height: 1133 },
    hasTouch: true,
    isMobile: true,
  })

  test('keeps the lyrics on screen, and their Back leads to the songs @smoke', async ({
    page,
  }) => {
    // Arrange
    await openDemo(page)
    const lyrics = zenStage(page)
    await expect(lyrics).toBeVisible({ timeout: 20_000 })
    await lyrics.evaluate((stage) => stage.setAttribute('data-before', ''))

    // Act
    await page.setViewportSize({ width: 1133, height: 744 })

    // Assert: the same stage, which on this screen offers the mixer
    await expect(page.getByTestId('zen-mixer')).toBeVisible()
    await expect(lyrics).toHaveAttribute('data-before', '')
    await expect(mixer(page)).toHaveCount(0)

    await page.getByRole('button', { name: 'Back', exact: true }).tap()
    await expect(lyrics).toHaveCount(0)
    await expect(mixer(page)).toHaveCount(0)
    await expect(page.locator('aside.kn-rail')).toBeVisible()
  })
})

test.describe('what opens first on a tablet', () => {
  test.use({ viewport: SIDEWAYS, hasTouch: true, isMobile: true })

  test('is the lyrics, until the singer goes to the mixer @smoke', async ({
    page,
  }) => {
    await openDemo(page)
    await expect(zenStage(page)).toBeVisible({ timeout: 20_000 })
    await expect(mixer(page)).toHaveCount(0)

    // There by their own choice, and there again after a refresh.
    await page.getByRole('button', { name: 'Mixer', exact: true }).tap()
    await expect(mixer(page)).toBeVisible()
    await page.reload()
    await expect(mixer(page)).toBeVisible({ timeout: 20_000 })
    await expect(zenStage(page)).toHaveCount(0)
  })
})
