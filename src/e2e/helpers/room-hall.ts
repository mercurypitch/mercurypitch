// ============================================================
// The Room Hall on Home, as a browser test moves it and measures it
// ============================================================
//
// Shared with the suite that runs in Safari's engine (src/e2e-safari). A
// door's gold line has the door's own shape, so its box is the door's box.

import type { Locator, Page } from '@playwright/test'
import { expect } from '@playwright/test'
import { dismissOverlays } from './ui'

export const ROOMS = [
  'ear',
  'piano',
  'drums',
  'karaoke',
  'sing',
  'guitar',
] as const
export type Room = (typeof ROOMS)[number]

/** The sizes the hall is held to: small phones to a desk. */
export const WINDOWS = [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1180, 820],
  [1440, 900],
] as const

export const hallOf = (page: Page): Locator =>
  page.locator('[data-home-museum-card]')
const stoneOf = (page: Page): Locator => page.getByTestId('room-hall-stone')

/** The cookie question is answered: a server that asks it would have it lie
 *  over the hall, where a finger or a mouse comes down. */
export const ANSWERED_INIT = (): void => {
  localStorage.setItem(
    'mp.consent.v1',
    JSON.stringify({ status: 'denied', at: 1, implicit: false }),
  )
}

/** The hall as a browser without a graphics card has it: the same painting,
 *  without the light. Safari's engine paints the light on a test machine as
 *  well, and slowly. */
export const NO_LIGHT_INIT = (): void => {
  const { getContext } = HTMLCanvasElement.prototype
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    kind: string,
    ...how: unknown[]
  ): unknown {
    if (kind === 'webgl2') return null
    return Reflect.apply(getContext, this, [kind, ...how])
  } as typeof getContext
}

/** Home for somebody who has been here before, with the hall in sight. */
export async function openHome(page: Page): Promise<Locator> {
  await page.addInitScript(() => {
    ;(window as unknown as Record<string, unknown>).E2E_TEST_MODE = true
  })
  await page.addInitScript(ANSWERED_INIT)
  await page.goto('/')
  await dismissOverlays(page)
  await page.goto('/#/home')
  const hall = hallOf(page)
  await expect(hall).toBeVisible({ timeout: 15_000 })
  await hall.scrollIntoViewIfNeeded()
  await expect(hall).toHaveAttribute('data-drawn', 'true', { timeout: 15_000 })
  return hall
}

/** The room the hall stands at, or is on its way to. */
export const roomOf = async (page: Page): Promise<Room> =>
  (await hallOf(page).getAttribute('data-room')) as Room

/** The keyboard's ring, around the door's name that has the focus. */
export const ringOf = (page: Page): Promise<string> =>
  hallOf(page)
    .locator('[data-stop]:focus')
    .evaluate((name) => getComputedStyle(name).outlineStyle, undefined, {
      timeout: 5_000,
    })

/** Stands still for a moment: what is let go after that has no swing. */
export async function standStill(page: Page): Promise<void> {
  const since = await page.evaluate(() => performance.now())
  await page.waitForFunction((at) => performance.now() - at > 120, since)
}

/** Puts the keyboard on the name of the door in the middle. */
export const focusTheMiddle = (page: Page): Promise<void> =>
  hallOf(page).locator('[aria-current="true"]').focus()

/** What one sees of this door, and whether the page is wider than its window. */
const seenOf = (page: Page, room: Room) =>
  hallOf(page).evaluate((hall, key) => {
    const box = (element: Element | null): DOMRect =>
      element?.getBoundingClientRect() ?? new DOMRect()
    const card = box(hall)
    const door = box(hall.querySelector(`[data-rim="${key}"]`))
    const name = box(hall.querySelector(`[data-stop][data-room="${key}"]`))
    const inside = (part: DOMRect): boolean =>
      part.width > 0 &&
      part.left >= card.left &&
      part.right <= card.right &&
      part.top >= card.top &&
      part.bottom <= card.bottom
    const aside = (part: DOMRect): number =>
      Math.abs(part.left + part.width / 2 - card.left - card.width / 2)
    const main = document.querySelector('.main-content')
    const stage = hall.querySelector('[data-testid="room-hall-stage"]')
    const canvas = hall.querySelector<HTMLCanvasElement>(
      '[data-testid="room-hall-stone"] canvas',
    )
    const across = (canvas?.width ?? 0) / (stage?.clientWidth ?? 1)
    const down = (canvas?.height ?? 0) / (stage?.clientHeight ?? 1)
    return {
      doorInside: inside(door),
      nameInside: inside(name),
      // The arches are painted in perspective: a door's box stands up to 1% of
      // its height beside the door's own middle.
      doorInTheMiddle: aside(door) <= 2 + door.height * 0.01,
      nameInTheMiddle: aside(name) <= 2,
      nameBelow: name.top >= door.bottom,
      open: [...hall.querySelectorAll<SVGElement>('[data-rim]')].filter(
        (line) => line.style.display !== 'none',
      ).length,
      wordsCut: [...hall.querySelectorAll<HTMLElement>('button > span')]
        .filter((words) => words.scrollWidth > words.clientWidth)
        .map((words) => words.textContent),
      // The painting is as large as the card, in whole pixels of the screen.
      canvasFits: across > 0.99 && Math.abs(across - down) < 0.02,
      scrolled: (stage?.scrollLeft ?? 0) + (stage?.scrollTop ?? 0),
      moving: stage?.getAttribute('data-moving'),
      tooWide: Math.max(
        document.documentElement.scrollWidth - window.innerWidth,
        main === null ? 0 : main.scrollWidth - main.clientWidth,
      ),
    }
  }, room)

/** This door comes to stand whole in the middle of the card, with its name
 *  under it, and nothing makes the page wider than the window. */
export async function expectWholeDoor(page: Page, room: Room): Promise<void> {
  await expect(hallOf(page)).toHaveAttribute('data-room', room)
  // A browser without a graphics card shows a few pictures a second.
  await expect
    .poll(() => seenOf(page, room), { timeout: 15_000 })
    .toEqual({
      doorInside: true,
      nameInside: true,
      doorInTheMiddle: true,
      nameInTheMiddle: true,
      nameBelow: true,
      open: 1,
      wordsCut: [],
      canvasFits: true,
      scrolled: 0,
      moving: 'false',
      tooWide: 0,
    })
}

/** What color the page has in this box: red, green and blue, 0 to 255. */
async function colorOf(
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
): Promise<number[]> {
  const shot = await page.screenshot({ clip })
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
    const picture = await createImageBitmap(
      new Blob([bytes], { type: 'image/png' }),
    )
    const canvas = document.createElement('canvas')
    canvas.width = picture.width
    canvas.height = picture.height
    const context = canvas.getContext('2d')!
    context.drawImage(picture, 0, 0)
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    const sums = [0, 0, 0]
    for (let at = 0; at < data.length; at++) {
      if (at % 4 < 3) sums[at % 4] += data[at]
    }
    return sums.map((sum) => sum / (data.length / 4))
  }, shot.toString('base64'))
}

/** The stone itself is painted, and not only the lines over it: beside the
 *  door in the middle it is warm, and the sky behind it cold. That is so at
 *  night: by day the sky is as warm near the ground. */
export async function expectStone(page: Page, room: Room): Promise<void> {
  // At another size of the window the card may have left it.
  await hallOf(page).scrollIntoViewIfNeeded()
  const night = hallOf(page).getByRole('button', {
    name: 'Switch hall sky to starry night',
  })
  if (await night.isVisible()) await night.click()
  await expect(hallOf(page)).toHaveAttribute('data-atmosphere', 'night')
  const door = (await hallOf(page)
    .locator(`[data-rim="${room}"]`)
    .boundingBox())!
  const beside = {
    x: Math.round(door.x + door.width + 4),
    y: Math.round(door.y + door.height * 0.5),
    width: 10,
    height: Math.round(door.height * 0.3),
  }
  // With less motion a change waits for the next frame: app.css gives each
  // one a transition, if only of a thousandth of a millisecond.
  const isWarm = async (): Promise<boolean> => {
    const [red, , blue] = await colorOf(page, beside)
    return red > blue
  }
  await expect.poll(isWarm).toBe(true)
  await stoneOf(page).evaluate((host) => (host.style.visibility = 'hidden'))
  await expect.poll(isWarm).toBe(false)
  await stoneOf(page).evaluate((host) => (host.style.visibility = ''))
  await expect.poll(isWarm).toBe(true)
}

/** Where a door that stands beside the middle is pressed. */
export async function pointOnDoor(
  page: Page,
  room: Room,
): Promise<{ x: number; y: number }> {
  const name = (await hallOf(page)
    .locator(`[data-stop][data-room="${room}"]`)
    .boundingBox())!
  const card = (await hallOf(page).boundingBox())!
  return { x: name.x + name.width / 2, y: card.y + card.height * 0.4 }
}

/** The stops of the hall at every size: the first, one between and the last.
 *  With less motion each is there at once, where a ride would end: twenty-one
 *  rides take a browser without a graphics card most of a minute. */
export async function expectWholeDoorsEverywhere(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of WINDOWS) {
    await page.setViewportSize({ width, height })
    await focusTheMiddle(page)
    await page.keyboard.press('Home')
    await expectWholeDoor(page, 'ear')
    for (let door = 0; door < 3; door++) await page.keyboard.press('ArrowRight')
    await expectWholeDoor(page, 'karaoke')
    await page.keyboard.press('End')
    await expectWholeDoor(page, 'guitar')
  }
}
