// ============================================================
// The Room Hall: every stop is one whole door
// ============================================================
//
// On Home and on a first visit, with a real finger (the browser's own touch
// input, so the browser decides who scrolls), a mouse, a wheel and keys.

import type { CDPSession, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import type { Room } from './helpers/room-hall'
import { ANSWERED_INIT, expectStone, expectWholeDoor, expectWholeDoorsEverywhere, focusTheMiddle, hallOf, openHome, pointOnDoor, ringOf, roomOf, ROOMS, standStill, } from './helpers/room-hall'
import { FRESH_VISITOR_INIT } from './helpers/tone-wav'

// Without a graphics card a ride from door to door takes its time.
test.describe.configure({ timeout: 90_000 })

const PHONE = { width: 390, height: 844 }
const DESK = { width: 1440, height: 900 }

interface Finger {
  readonly down: (x: number, y: number) => Promise<void>
  readonly move: (x: number, y: number) => Promise<void>
  readonly up: () => Promise<void>
  readonly taken: () => Promise<void>
  readonly tap: (at: { x: number; y: number }) => Promise<void>
  /** Goes this far and lets go. Held still first, it has no swing. */
  readonly swipe: (by: [number, number], held?: boolean) => Promise<void>
}

async function fingerOn(page: Page, surface: string): Promise<Finger> {
  const client: CDPSession = await page.context().newCDPSession(page)
  const send = (
    type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
    at?: { x: number; y: number },
  ): Promise<unknown> =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: at === undefined ? [] : [{ ...at, id: 1 }],
    })
  const finger: Finger = {
    down: async (x, y) => void (await send('touchStart', { x, y })),
    move: async (x, y) => void (await send('touchMove', { x, y })),
    up: async () => void (await send('touchEnd')),
    taken: async () => void (await send('touchCancel')),
    async tap(at) {
      await send('touchStart', at)
      await send('touchEnd')
    },
    async swipe([across, down], held = true) {
      const box = (await page.locator(surface).boundingBox())!
      const x = box.x + box.width / 2
      const y = box.y + box.height * 0.45
      await finger.down(x, y)
      for (let step = 1; step <= 10; step++) {
        await finger.move(x + (across * step) / 10, y + (down * step) / 10)
      }
      if (held) await standStill(page)
      await finger.up()
    },
  }
  return finger
}

const HALL = '[data-testid="room-hall-stage"]'
const isHome = (page: Page) => expect(page.locator('[data-screen="home"]'))

/** Counts the notes of the doors: each one starts with one knock. */
const COUNT_NOTES = (): void => {
  const counted = window as unknown as { notes: number }
  counted.notes = 0
  const { start } = AudioBufferSourceNode.prototype
  AudioBufferSourceNode.prototype.start = function (...when) {
    counted.notes++
    start.apply(this, when)
  }
}
const notes = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { notes: number }).notes)

test.describe('at every size', () => {
  test('one whole door stands in the middle, first and last as well @smoke', async ({
    page,
  }) => {
    await openHome(page)
    await expectWholeDoorsEverywhere(page)
    await expectStone(page, 'guitar')
  })
})

test.describe('with a finger', () => {
  test.use({ hasTouch: true, viewport: PHONE })

  test('any pull ends at one whole door, and the hall ends at its last @smoke', async ({
    page,
  }) => {
    await openHome(page)
    const finger = await fingerOn(page, HALL)
    for (const by of [30, 75, -60, 190, -140, 330]) {
      await finger.swipe([by, 0])
      await expectWholeDoor(page, await roomOf(page))
    }
    await expectWholeDoor(page, 'ear')
    await finger.swipe([150, 0])
    await expectWholeDoor(page, 'ear')

    // A flick goes one door or more, and lands as well.
    await finger.swipe([-110, 0], false)
    const room = await roomOf(page)
    expect(ROOMS.indexOf(room)).toBeGreaterThan(0)
    await expectWholeDoor(page, room)
    await isHome(page).toBeVisible()
  })

  test('the page scrolls up and down from the hall, and no door moves @smoke', async ({
    page,
  }) => {
    await page.addInitScript(COUNT_NOTES)
    await openHome(page)
    const scrolled = (): Promise<number> =>
      page.evaluate(() => document.querySelector('.main-content')!.scrollTop)
    const before = await scrolled()
    const finger = await fingerOn(page, HALL)
    await finger.swipe([12, 160])
    await expect.poll(scrolled).toBeLessThan(before - 80)
    await expectWholeDoor(page, 'sing')
    expect(await notes(page)).toBe(0)
  })

  test('a finger that the browser takes away leaves the hall where it was @smoke', async ({
    page,
  }) => {
    await openHome(page)
    const box = (await page.locator(HALL).boundingBox())!
    const finger = await fingerOn(page, HALL)
    const y = box.y + 140
    await finger.down(box.x + 120, y)
    for (const by of [20, 60, 110]) await finger.move(box.x + 120 + by, y)
    await expect(page.locator(HALL)).toHaveAttribute('data-held', 'true')
    await finger.taken()
    await expectWholeDoor(page, 'sing')
  })

  test('two fingers zoom the page, and no door moves @smoke', async ({
    page,
  }) => {
    await openHome(page)
    const box = (await page.locator(HALL).boundingBox())!
    const middle = { x: box.x + box.width / 2, y: box.y + box.height * 0.45 }
    const client = await page.context().newCDPSession(page)
    const two = (type: 'touchStart' | 'touchMove', apart: number) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: [-1, 1].map((side, id) => ({
          x: middle.x + side * apart,
          y: middle.y,
          id,
        })),
      })
    await two('touchStart', 30)
    for (const apart of [45, 60, 80, 100, 120]) await two('touchMove', apart)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await expect
      .poll(() => page.evaluate(() => window.visualViewport!.scale))
      .toBeGreaterThan(1.3)
    await expect(hallOf(page)).toHaveAttribute('data-room', 'sing')
    await expect(page.locator(HALL)).toHaveAttribute('data-moving', 'false')
  })

  test('a tap brings the door beside the middle over, and the next one opens it @smoke', async ({
    page,
  }) => {
    await openHome(page)
    const finger = await fingerOn(page, HALL)
    await finger.swipe([330, 0])
    await finger.swipe([330, 0])
    await expectWholeDoor(page, 'ear')
    await finger.tap(await pointOnDoor(page, 'piano'))
    await expectWholeDoor(page, 'piano')
    await isHome(page).toBeVisible()
    expect(await ringOf(page)).toBe('none')
    await finger.tap(await pointOnDoor(page, 'ear'))
    await expectWholeDoor(page, 'ear')
    await finger.tap(await pointOnDoor(page, 'ear'))
    await isHome(page).toHaveCount(0)
  })

  test('two quick taps bring it over as well, and open nothing @smoke', async ({
    page,
  }) => {
    await openHome(page)
    const finger = await fingerOn(page, HALL)
    const guitar = await pointOnDoor(page, 'guitar')
    await finger.tap(guitar)
    await finger.tap(guitar)
    await expectWholeDoor(page, 'guitar')
    await isHome(page).toBeVisible()
  })

  test('each door sounds once, and none with the switch off @smoke', async ({
    page,
  }) => {
    await page.addInitScript(COUNT_NOTES)
    await openHome(page)
    const finger = await fingerOn(page, HALL)
    await finger.tap(await pointOnDoor(page, 'karaoke'))
    await expectWholeDoor(page, 'karaoke')
    await expect.poll(() => notes(page)).toBe(1)
    await finger.tap(await pointOnDoor(page, 'drums'))
    await expectWholeDoor(page, 'drums')
    await expect.poll(() => notes(page)).toBe(2)

    const sounds = hallOf(page).getByRole('switch', { name: 'Door sounds' })
    await expect(sounds).toBeChecked()
    await sounds.tap()
    await expect(sounds).not.toBeChecked()
    await finger.tap(await pointOnDoor(page, 'piano'))
    await expectWholeDoor(page, 'piano')
    expect(await notes(page)).toBe(2)

    await page.reload()
    await expect(sounds).not.toBeChecked()
  })
})

test.describe('where a browser allows no sound', () => {
  test.use({ hasTouch: true, viewport: PHONE })

  test('the doors come all the same @smoke', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.addInitScript(() => {
      AudioContext.prototype.resume = () =>
        Promise.reject(new DOMException('no', 'NotAllowedError'))
      Object.defineProperty(AudioContext.prototype, 'state', {
        get: () => 'suspended',
      })
    })
    await openHome(page)
    const finger = await fingerOn(page, HALL)
    await finger.tap(await pointOnDoor(page, 'guitar'))
    await expectWholeDoor(page, 'guitar')
    await finger.swipe([100, 0])
    await expectWholeDoor(page, await roomOf(page))
    expect(errors).toEqual([])
  })
})

test.describe('at a desk', () => {
  test.use({ viewport: DESK })

  test('a wheel, the keys, the arrows and a drag go door by door, and a press opens @smoke', async ({
    page,
  }) => {
    await openHome(page)
    const box = (await page.locator(HALL).boundingBox())!
    const middle = { x: box.x + box.width / 2, y: box.y + box.height * 0.45 }
    const to = async (room: Room): Promise<void> => {
      await expectWholeDoor(page, room)
      await isHome(page).toBeVisible()
    }

    const besideTheMiddle = async (room: Room): Promise<[number, number]> => {
      const { x, y } = await pointOnDoor(page, room)
      return [x, y]
    }

    await page.mouse.move(middle.x, middle.y)
    await page.mouse.wheel(0, 120)
    await to('guitar')
    await hallOf(page).getByRole('button', { name: 'Room to the left' }).click()
    await to('sing')
    await focusTheMiddle(page)
    await page.keyboard.press('ArrowLeft')
    await to('karaoke')
    await expect(
      hallOf(page).getByRole('button', { name: 'Karaoke, 4 of 6' }),
    ).toBeFocused()

    // A drag that ends on a door opens nothing.
    await page.mouse.move(middle.x, middle.y)
    await page.mouse.down()
    await page.mouse.move(middle.x + 220, middle.y, { steps: 12 })
    await standStill(page)
    await page.mouse.up()
    await to(await roomOf(page))

    // And one that leaves the card still has the hall.
    await page.mouse.move(middle.x, middle.y)
    await page.mouse.down()
    await page.mouse.move(box.x - 60, middle.y, { steps: 12 })
    await standStill(page)
    await page.mouse.up()
    await to('guitar')

    // A mouse pressed on the hall that lets go beside it pulls nothing later.
    await page.mouse.move(box.x + 4, middle.y)
    await page.mouse.down()
    await page.mouse.move(box.x - 60, middle.y)
    await page.mouse.up()
    await page.mouse.move(middle.x, middle.y, { steps: 12 })
    await to('guitar')

    await page.mouse.dblclick(...(await besideTheMiddle('sing')))
    await to('sing')
    expect(await ringOf(page)).toBe('none')
    await page.keyboard.press('ArrowRight')
    await to('guitar')
    expect(await ringOf(page)).toBe('solid')

    await focusTheMiddle(page)
    await page.keyboard.press('Home')
    await to('ear')
    await page.mouse.click(middle.x, middle.y)
    await isHome(page).toHaveCount(0)
  })

  test('with less motion the next door is there without a way @smoke', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openHome(page)
    await page.locator(HALL).evaluate((stage) => {
      const seen = window as unknown as { moved: number }
      seen.moved = 0
      new MutationObserver(() => {
        if (stage.getAttribute('data-moving') === 'true') seen.moved++
      }).observe(stage, { attributes: true })
    })
    await focusTheMiddle(page)
    for (const key of ['ArrowLeft', 'Home', 'End']) {
      await page.keyboard.press(key)
    }
    await expectWholeDoor(page, 'guitar')
    expect(
      await page.evaluate(() => (window as unknown as { moved: number }).moved),
    ).toBe(0)
    // The name comes with its door, in the very frame that draws it.
    const apart = await page.evaluate(
      () =>
        new Promise<number>((tell) => {
          const middle = (of: string): number => {
            const box = document.querySelector(of)!.getBoundingClientRect()
            return box.x + box.width / 2
          }
          const look = (): void => {
            const line = document.querySelector<SVGElement>('[data-rim="sing"]')
            if (line!.style.display === 'none') requestAnimationFrame(look)
            else {
              const name = middle('[data-stop][data-room="sing"]')
              tell(Math.abs(middle('[data-rim="sing"]') - name))
            }
          }
          document.activeElement!.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
          )
          requestAnimationFrame(look)
        }),
    )
    expect(apart).toBeLessThan(3)
  })
})

test.describe('on a first visit', () => {
  test.use({ hasTouch: true, viewport: PHONE })

  test('the full hall goes by the same hand, and a tap opens its door @smoke', async ({
    page,
  }) => {
    await page.addInitScript(FRESH_VISITOR_INIT)
    await page.addInitScript(ANSWERED_INIT)
    await page.goto('/')
    const stage = page.getByTestId('museum-stage')
    await expect(stage).toBeVisible({ timeout: 15_000 })
    const chips = page.getByRole('group', { name: 'Jump to room' })
    const chosen = chips.locator('[aria-pressed="true"]')
    await expect(chosen).toHaveText('Sing')
    /** How far the chosen door stands from the middle of the window, px. */
    const aside = (): Promise<number> =>
      stage.evaluate((hall) => {
        const door = hall.querySelector(
          '[data-museum-bay][aria-pressed="true"]',
        )
        const box = door?.getBoundingClientRect()
        return box === undefined
          ? Number.NaN
          : Math.abs(box.left + box.width / 2 - window.innerWidth / 2)
      })
    await expect.poll(aside).toBeLessThan(2)

    const finger = await fingerOn(page, '[data-testid="museum-stage"]')
    // On the smallest phone the row of chips is wider than the window, and the
    // chosen one comes into view with its door.
    await page.setViewportSize({ width: 320, height: 568 })
    await finger.swipe([-150, 0])
    await expect(chosen).toHaveText('Guitar')
    await expect
      .poll(() =>
        chosen.evaluate((chip) => {
          const box = chip.getBoundingClientRect()
          const row = chip.parentElement!.getBoundingClientRect()
          return box.left >= row.left - 1 && box.right <= row.right + 1
        }),
      )
      .toBe(true)
    await page.setViewportSize(PHONE)
    await chips.getByRole('button', { name: 'Sing' }).tap()
    await expect.poll(aside).toBeLessThan(2)

    for (const room of ['Karaoke', 'Drums', 'Piano']) {
      // As far as the door beside it is away.
      const way = await stage.evaluate((hall) => {
        const doors = [...hall.querySelectorAll('[data-museum-bay]')]
        const at = doors.findIndex(
          (door) => door.getAttribute('aria-pressed') === 'true',
        )
        const left = (door: Element): number => {
          const box = door.getBoundingClientRect()
          return box.left + box.width / 2
        }
        return left(doors[at]) - left(doors[at - 1])
      })
      await finger.swipe([way, 0])
      await expect(chosen).toHaveText(room)
      await expect.poll(aside).toBeLessThan(2)
    }
    await expect(
      page.getByRole('button', { name: 'Enter Piano Night' }),
    ).toBeVisible()

    await chips.getByRole('button', { name: 'Sing' }).tap()
    await expect.poll(aside).toBeLessThan(2)

    // Two quick taps on the door beside it bring that one, and open nothing.
    const karaoke = (await page
      .locator('[data-museum-bay="karaoke"]')
      .boundingBox())!
    const onKaraoke = {
      x: Math.max(8, karaoke.x + karaoke.width - 12),
      y: karaoke.y + karaoke.height / 2,
    }
    await finger.tap(onKaraoke)
    await finger.tap(onKaraoke)
    await expect(chosen).toHaveText('Karaoke')
    await expect.poll(aside).toBeLessThan(2)
    await expect(stage).toBeVisible()
    await chips.getByRole('button', { name: 'Sing' }).tap()
    await expect.poll(aside).toBeLessThan(2)

    const door = (await page.locator('[data-museum-bay="sing"]').boundingBox())!
    await finger.tap({
      x: door.x + door.width / 2,
      y: door.y + door.height / 2,
    })
    await expect(stage).toHaveCount(0)
  })
})
