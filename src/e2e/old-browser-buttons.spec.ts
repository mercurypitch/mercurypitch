// ============================================================
// Buttons look the same in the Chrome of a television
// ============================================================
//
// Older Chromes say `align-items: flex-start` for every <button> in their own
// stylesheet, and a television keeps its version for years (Chrome 87 and 112
// are the two we know of). Today's browsers say nothing. A button laid out as
// a flexbox or a grid that says nothing either has its icon in the middle
// here and at the edge there: on 1 January 2027 the round Music and Singer
// buttons of the karaoke stage did.
//
// So every page is measured three times in today's browser. As it is; with the
// old rule in the lowest layer, where each rule of ours wins over it as it wins
// over the browser's own; and without the kit's rule that undoes the old one
// (mobile-kit.css), which has to change nothing in a browser that never needed
// it. Nothing inside a button may move.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

const OLD_CHROME = '@layer old-chrome { button { align-items: flex-start } }'

const PHONE = { width: 390, height: 844 }
const TELEVISION = { width: 960, height: 540 }

interface SongSeed {
  seedSong: (input: {
    name: string
    fileHash: string
    vocalWavBase64: string
  }) => Promise<string>
}

/** A second of silence, mono at 8 kHz. */
function silentWavBase64(): string {
  const rate = 8000
  const buf = Buffer.alloc(44 + rate * 2)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + rate * 2, 4)
  buf.write('WAVEfmt ', 8)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(1, 22)
  buf.writeUInt32LE(rate, 24)
  buf.writeUInt32LE(rate * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(rate * 2, 40)
  return buf.toString('base64')
}

async function openApp(page: Page): Promise<void> {
  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.goto('/')
  await dismissOverlays(page)
}

/** A song in this browser's library: its session's id. */
async function seedSong(page: Page): Promise<string> {
  await page.waitForFunction(
    () =>
      (window as unknown as { __ppSongSeed?: unknown }).__ppSongSeed !==
      undefined,
  )
  return page.evaluate(
    (vocalWavBase64) =>
      (window as unknown as { __ppSongSeed: SongSeed }).__ppSongSeed.seedSong({
        name: 'Old browser song',
        fileHash: 'old-browser-song',
        vocalWavBase64,
      }),
    silentWavBase64(),
  )
}

/** The buttons whose contents stand elsewhere in an older Chrome, or in
 *  today's without the kit's rule. */
function movedButtons(page: Page): Promise<string[]> {
  return page.evaluate(async (oldChrome) => {
    const sheet = (css: string): HTMLStyleElement => {
      const style = document.createElement('style')
      style.textContent = css
      document.head.prepend(style)
      return style
    }
    const frame = (): Promise<void> =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      })
    sheet(
      '*, *::before, *::after { animation: none !important; transition: none !important }',
    )
    await frame()

    const buttons = [...document.querySelectorAll('button')].filter(
      (button) =>
        button.checkVisibility() &&
        /flex|grid/.test(getComputedStyle(button).display),
    )
    if (buttons.length === 0) throw new Error('no button to measure')
    const places = (): number[][] =>
      buttons.map((button) => {
        const outer = button.getBoundingClientRect()
        return [...button.children].flatMap((child) => {
          const inner = child.getBoundingClientRect()
          return [
            inner.left - outer.left,
            inner.top - outer.top,
            inner.width,
            inner.height,
          ]
        })
      })
    const asIs = places()
    const movedFrom = (there: number[][], where: string): string[] =>
      buttons
        .filter((_, index) =>
          asIs[index].some(
            (value, part) => Math.abs(value - there[index][part]) >= 1,
          ),
        )
        .map(
          (button) =>
            `${button.getAttribute('aria-label') ?? button.innerText.trim()} ${where}`,
        )

    const old = sheet(oldChrome)
    await frame()
    const inOldChrome = movedFrom(places(), 'in an older Chrome')
    old.remove()

    const kitRules = [...document.styleSheets]
      .flatMap((each) => [...each.cssRules])
      .filter(
        (rule): rule is CSSStyleRule =>
          rule instanceof CSSStyleRule &&
          rule.selectorText === 'button' &&
          rule.style.alignItems === 'normal',
      )
    if (kitRules.length === 0) throw new Error("the kit's rule is not here")
    for (const rule of kitRules) rule.style.alignItems = ''
    await frame()
    const withoutTheRule = movedFrom(places(), "without the kit's rule")
    for (const rule of kitRules) rule.style.alignItems = 'normal'
    return [...inOldChrome, ...withoutTheRule]
  }, OLD_CHROME)
}

async function expectNothingMoves(page: Page, where: string): Promise<void> {
  // A page still filling in can move by itself: then it is measured again.
  await expect
    .poll(() => movedButtons(page), { message: where, timeout: 8000 })
    .toEqual([])
}

test("the karaoke stage's buttons keep their icons in the middle in a television's Chrome @smoke", async ({
  page,
}) => {
  await page.setViewportSize(PHONE)
  await openApp(page)
  const session = await seedSong(page)

  await page.goto(`/#/karaoke/session/${session}/mixer`)
  await dismissOverlays(page)
  await expect(page.getByTestId('karaoke-mobile-stage')).toBeVisible({
    timeout: 20_000,
  })
  await expectNothingMoves(page, 'the stage in the app, on a phone')

  await page.setViewportSize(TELEVISION)
  await page.goto(`/karaoke-night?session=${session}`)
  await expect(page.getByRole('button', { name: /^Play/ }).first()).toBeVisible(
    { timeout: 20_000 },
  )
  await expectNothingMoves(page, 'Karaoke Night, on a television')
})

test("no page's buttons move their contents, in a television's Chrome or in today's @smoke", async ({
  page,
}) => {
  test.slow()
  await openApp(page)
  for (const size of [PHONE, TELEVISION]) {
    await page.setViewportSize(size)
    for (const at of [
      '/#/home',
      '/#/singing',
      '/#/piano',
      '/#/guitar',
      '/#/exercises',
      '/#/ear-lab',
      '/#/karaoke',
      '/#/analysis',
      '/#/settings/display',
      '/karaoke-night',
      '/guitar-night',
      '/piano-night',
      '/drum-night',
    ]) {
      await page.goto(at, { waitUntil: 'load' })
      // The page's own buttons: the navigation is there before a late page.
      await expect(
        page
          .locator(at.startsWith('/#/') ? '#main-content button' : 'button')
          .filter({ visible: true })
          .first(),
      ).toBeVisible({ timeout: 20_000 })
      await expectNothingMoves(page, `${at} at ${size.width}x${size.height}`)
    }
  }
})
