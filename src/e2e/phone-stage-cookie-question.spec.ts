// ============================================================
// Sing and Piano on a phone make room for the cookie question
// ============================================================
//
// The question stands at the window's foot, over everything, until it is
// answered, and a phone stage keeps its transport at the foot too. On
// 1 January 2027 "Start the mic", "Play" and "Practice options" lay under
// "Decline" and "Accept" for a visitor in Europe: a tap meant for Play
// answered the question. The stage now ends where the question begins. On a
// phone on its side that is too low for the controls: Sing's stage scrolls
// under a finger, and Piano, whose notes take the finger, keeps its bar in
// view.
//
// The e2e build mounts no question, so it is stood in for by what it publishes
// while open, `--consent-banner-space` on <html> (ConsentBanner.tsx), and a
// box where it stands.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { dismissOverlays } from './helpers/ui'

const PHONE = {
  hasTouch: true,
  isMobile: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
}

/** The question's height in each window, as the real one measures. */
const SIZES = [
  { width: 320, height: 568, question: 176 },
  { width: 360, height: 640, question: 158 },
  // A phone with its browser's own bars up, and without them.
  { width: 390, height: 664, question: 158 },
  { width: 390, height: 844, question: 158 },
  { width: 568, height: 320, question: 102 },
  { width: 667, height: 375, question: 83 },
  { width: 740, height: 360, question: 83 },
  { width: 844, height: 390, question: 83 },
] as const

test.use({ ...PHONE, viewport: { width: 390, height: 844 } })

async function openTab(page: Page, tab: string): Promise<void> {
  await page.route(
    (url) => url.hostname !== '127.0.0.1' && url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.goto(`/#/${tab}`)
  await dismissOverlays(page)
  await page.reload()
  await expect(page.getByTestId(`${tab}-mobile-stage`)).toBeVisible()
  // A notice stands on the transport, over a session's row, and goes again:
  // piano-phone-stage-notices.spec.ts has them. The offer of a tour looks for
  // a free place when the real question opens, but not when this box does.
  await page.addStyleTag({
    content:
      '[aria-label="Notifications"], [data-testid="tour-chip"] { display: none !important }',
  })
}

/** The question, as tall as it is here, on the tab bar or 16 px off the foot. */
function ask(page: Page, height: number): Promise<void> {
  return page.evaluate((height) => {
    const root = document.documentElement
    const bar =
      Number.parseFloat(
        getComputedStyle(root).getPropertyValue('--tabbar-space'),
      ) || 0
    const bottom = Math.max(16, bar + 8)
    root.style.setProperty('--consent-banner-space', `${height + bottom}px`)
    document.getElementById('e2e-question')?.remove()
    const box = document.createElement('section')
    box.id = 'e2e-question'
    box.style.cssText = `position:fixed;left:16px;right:16px;bottom:${bottom}px;height:${height}px;max-width:640px;margin-inline:auto;z-index:2147483000;background:#222`
    document.body.appendChild(box)
  }, height)
}

function answer(page: Page): Promise<void> {
  return page.evaluate(() => {
    document.documentElement.style.removeProperty('--consent-banner-space')
    document.getElementById('e2e-question')?.remove()
  })
}

/** The stage's controls a tap does not reach as they stand now. */
function untapped(page: Page, tab: string): Promise<string[]> {
  return page.getByTestId(`${tab}-mobile-stage`).evaluate((stage) => {
    const question = document.getElementById('e2e-question')
    const takesItsTap = (button: Element): boolean => {
      const r = button.getBoundingClientRect()
      const at = (y: number): Element | null =>
        document.elementFromPoint(r.left + r.width / 2, y)
      return (
        button.contains(at(r.top + r.height / 2)) &&
        // Nor is a part of it under the question.
        at(r.top + 2) !== question &&
        at(r.bottom - 2) !== question
      )
    }
    return [...stage.querySelectorAll('button')]
      .filter((button) => button.checkVisibility() && !takesItsTap(button))
      .map((button) => button.getAttribute('aria-label') ?? button.innerText)
  })
}

/** Scroll the stage back to its top, and say where a finger can be put down
 *  to drag it up: in the middle of its notes, as low as the question lets
 *  it. */
function fingerOnTheStage(
  page: Page,
  tab: string,
): Promise<{ x: number; y: number }> {
  return page.getByTestId(`${tab}-mobile-stage`).evaluate((stage) => {
    const scroller = stage.closest('.main-content')
    const notes = stage.querySelector('[data-stage-canvas]')
    if (scroller === null || notes === null) {
      throw new Error('the stage has no scroller or no notes')
    }
    scroller.scrollTop = 0
    const r = notes.getBoundingClientRect()
    const x = r.left + r.width / 2
    const question = document.getElementById('e2e-question')
    const foot = question?.getBoundingClientRect().top ?? innerHeight
    for (let y = foot - 4; y > 0; y -= 4) {
      if (stage.contains(document.elementFromPoint(x, y))) return { x, y }
    }
    throw new Error('no part of the stage is in view')
  })
}

/** How much of the notes' middle line is free to be seen and touched. */
const notesInView = (page: Page, tab: string): Promise<number> =>
  page
    .getByTestId(`${tab}-mobile-stage`)
    .locator('[data-stage-canvas]')
    .evaluate((notes) => {
      const r = notes.getBoundingClientRect()
      const x = r.left + r.width / 2
      let free = 0
      for (let y = Math.max(0, Math.ceil(r.top)); y < r.bottom; y += 1) {
        if (notes.contains(document.elementFromPoint(x, y))) free += 1
      }
      return free
    })

/** A finger dragged up by 50 px: a move each frame, as a screen reports them,
 *  and then until the page has come to rest. */
async function dragUp(
  page: Page,
  { x, y }: { x: number; y: number },
): Promise<void> {
  const session = await page.context().newCDPSession(page)
  const touch = (
    type: 'touchStart' | 'touchMove' | 'touchEnd',
    at?: number,
  ): Promise<unknown> =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: at === undefined ? [] : [{ x, y: at }],
    })
  const frame = (): Promise<unknown> =>
    page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(resolve)),
    )
  await touch('touchStart', y)
  for (let step = 1; step <= 5; step += 1) {
    await touch('touchMove', y - 10 * step)
    await frame()
  }
  await touch('touchEnd')
  await session.detach()
  await page.evaluate(async () => {
    const top = (): number =>
      document.querySelector('.main-content')?.scrollTop ?? 0
    let last = top()
    for (let still = 0; still < 5; still += 1) {
      await new Promise((resolve) => requestAnimationFrame(resolve))
      if (top() !== last) still = 0
      last = top()
    }
  })
}

const scrolled = (page: Page): Promise<number> =>
  page.evaluate(() => document.querySelector('.main-content')?.scrollTop ?? 0)

/** The stage's controls nobody can reach: upright as they stand, on a phone
 *  on its side also not with the page dragged up by a finger, bit by bit
 *  until it has come to its end. */
async function unreachable(page: Page, tab: string): Promise<string[]> {
  const finger = await fingerOnTheStage(page, tab)
  let missed = await untapped(page, tab)
  const size = page.viewportSize()
  if (size === null || size.height > size.width) return missed
  for (let drag = 0; drag < 12; drag += 1) {
    const before = await scrolled(page)
    await dragUp(page, finger)
    if ((await scrolled(page)) === before) break
    const now = await untapped(page, tab)
    missed = missed.filter((name) => now.includes(name))
  }
  return missed
}

const notesHeight = (page: Page, tab: string): Promise<number> =>
  page
    .getByTestId(`${tab}-mobile-stage`)
    .locator('[data-stage-canvas]')
    .evaluate((notes) => notes.getBoundingClientRect().height)

const STAGES = [
  { tab: 'singing', sizes: SIZES },
  // Wider than 768 px Piano has its desktop panel, on a phone's side too.
  { tab: 'piano', sizes: SIZES.filter(({ width }) => width <= 768) },
]

/** The question comes and goes at every size, and the stage makes room. */
async function expectRoomForTheQuestion(
  page: Page,
  tab: string,
  sizes: ReadonlyArray<(typeof SIZES)[number]>,
  leastNotes: number,
): Promise<void> {
  for (const { question, ...size } of sizes) {
    const where = `${size.width}x${size.height}`
    await page.setViewportSize(size)
    await expect(page.getByTestId(`${tab}-mobile-stage`)).toBeVisible()
    const before = await notesHeight(page, tab)

    await ask(page, question)
    await expect
      .poll(() => unreachable(page, tab), { message: where })
      .toEqual([])
    // There is something left to sing or play by, and it can be seen: the
    // smallest phone on its side keeps a strip.
    expect(await notesHeight(page, tab), where).toBeGreaterThanOrEqual(
      leastNotes,
    )
    expect(await notesInView(page, tab), where).toBeGreaterThanOrEqual(20)

    // Answered, the stage has its whole height back.
    await answer(page)
    await expect
      .poll(() => notesHeight(page, tab), { message: where })
      .toBe(before)
  }
}

for (const { tab, sizes } of STAGES) {
  test(`${tab}: every control of a phone's stage takes its tap while the cookie question is open @smoke`, async ({
    page,
  }) => {
    await openTab(page, tab)
    await expectRoomForTheQuestion(page, tab, sizes, 80)
  })
}

// The confirm-email strip stands in the content area, over the stage, and the
// stage gives up its height. The stage's lower limit is for the question only:
// without one it may not push the transport towards the tab bar. The strip is
// stood in for by a box of its height.
for (const { tab, sizes } of STAGES) {
  test(`${tab}: with the question answered, the stage has no lower limit under the confirm-email strip @smoke`, async ({
    page,
  }) => {
    await openTab(page, tab)
    const stage = page.getByTestId(`${tab}-mobile-stage`)
    await page.evaluate(() => {
      const strip = document.createElement('div')
      strip.style.cssText = 'flex:none;height:47px'
      document.querySelector('.main-content')?.prepend(strip)
    })
    for (const { question, ...size } of sizes) {
      await page.setViewportSize(size)
      await expect(stage).toBeVisible()
      await ask(page, question)
      await answer(page)
      const [foot, unlimited] = await stage.evaluate((stage) => {
        const transport = stage.querySelector(
          '[data-testid="mobile-transport-bar"]',
        )
        if (transport === null) throw new Error('the stage has no transport')
        const foot = (): number =>
          Math.round(transport.getBoundingClientRect().bottom)
        const now = foot()
        stage.style.minHeight = '0'
        const unlimited = foot()
        stage.style.minHeight = ''
        return [now, unlimited]
      })
      expect(foot, `${size.width}x${size.height}`).toBe(unlimited)
    }
  })
}

// A session's Skip and End take a row of their own over the transport.
test("singing: so does every control of a session's run", async ({ page }) => {
  // The first run with the mic off offers the mic, in a notice: spent here.
  await page.addInitScript(() => {
    localStorage.setItem('pitchperfect_mic_practice_offered', 'true')
  })
  await openTab(page, 'singing')
  const stage = page.getByTestId('singing-mobile-stage')
  await stage.getByRole('button', { name: 'Play', exact: true }).tap()
  await expect(
    stage.getByRole('button', { name: 'End', exact: true }),
  ).toBeVisible()
  // Paused, so the run doesn't end while the window turns.
  await stage.getByRole('button', { name: 'Pause', exact: true }).tap()
  await expect(
    stage.getByRole('button', { name: 'End', exact: true }),
  ).toBeVisible()

  // The smallest phone has 59 px left for the notes then.
  await expectRoomForTheQuestion(page, 'singing', SIZES, 50)
})
