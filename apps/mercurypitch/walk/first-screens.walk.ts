// ============================================================
// Do the phone's first screens draw, hear and play?
// ============================================================
//
// Unit tests draw one component at a time, and assert-bundle.mjs reads the
// built files without running them, so a bundle could pass both and still
// open on nothing. Each walk here is a phone just installed, or one that is
// back, opening the built app and going where a singer goes first.
//
// NO REQUEST LEAVES THE MACHINE. The bundle names the dev worker, and a walk
// must not leave rows on it, so every server is out of reach. A first launch
// without a network has to work anyway.
//
// A walk fails on a screen that does not come, on a crash screen, on a script
// error, and on a page that scrolls sideways. Sing has to name a sung note and
// a song has to move its clock, which only their sound can make them do.

import type { Page } from '@playwright/test'
import { test as base, expect } from '@playwright/test'

const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.context().route('**/*', (route, request) => {
      const { protocol, hostname } = new URL(request.url())
      const here =
        protocol === 'data:' || protocol === 'blob:' || hostname === '127.0.0.1'
      return here ? route.fallback() : route.abort('internetdisconnected')
    })
    await use(errors)
    expect(errors, 'script errors').toEqual([])
  },
})

const byId = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`)

/** The app, opened and at rest on Rooms. `back` is a phone past the welcome. */
async function open(page: Page, phone: 'new' | 'back'): Promise<void> {
  await page.addInitScript((isBack: boolean) => {
    // The test build's console would cover the tabs it is read beside.
    window.localStorage.setItem('mp:portableConsole', '0')
    if (isBack) window.localStorage.setItem('mp:native-onboarding', 'done')
  }, phone === 'back')
  await page.goto('/')
  await expect(byId(page, 'rooms-alley')).toBeVisible({ timeout: 30_000 })
}

/** What every screen owes, whatever is on it. */
async function drawn(page: Page, screen: string): Promise<void> {
  await expect(
    page.locator('.crash-modal-content'),
    `${screen}: crashed`,
  ).toHaveCount(0)
  const { across, wide } = await page.evaluate(() => ({
    across: document.documentElement.scrollWidth,
    wide: window.innerWidth,
  }))
  expect(across, `${screen}: scrolls sideways`).toBeLessThanOrEqual(wide)

  // An iPhone zooms the page into a field whose letters are under 16 px, a
  // pick list too, and with pinching off nobody gets out of it again.
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('input, select, textarea')]
      .filter(
        (field) =>
          !/^(?:range|checkbox|radio|file)$/u.test(
            (field as HTMLInputElement).type,
          ),
      )
      .filter((field) => field.checkVisibility())
      .filter(
        (field) => Number.parseFloat(getComputedStyle(field).fontSize) < 16,
      )
      .map((field) => field.outerHTML.slice(0, 90)),
  )
  expect(small, `${screen}: an iPhone zooms into these`).toEqual([])
}

const tab = (page: Page, item: string) =>
  page.locator(`[data-rail-item="${item}"]`).tap()

async function more(page: Page, item: string): Promise<void> {
  await tab(page, 'more')
  await page.locator(`[data-more-item="${item}"]`).tap()
}

/** The Sing room's pill says a note: the mic, the detector and the pill work. */
const namesANote = (page: Page) =>
  expect(byId(page, 'sing-note-chip')).toHaveAttribute(
    'aria-label',
    /^[A-G][♯♭#b]?\d,/u,
    { timeout: 40_000 },
  )

/** The step of the onboarding on screen. */
const step = (page: Page, beat: string) =>
  expect(byId(page, 'native-onboarding')).toHaveAttribute('data-beat', beat)

/**
 * Skip, tapped by somebody who has seen the step it is on: just after a step
 * comes up a tap is passed over, as meant for the step before
 * (src/onboarding/moment.ts, TAP_SETTLE_MS).
 */
async function skip(page: Page): Promise<void> {
  await page.waitForTimeout(650)
  await byId(page, 'onboarding-skip').tap()
}

test('a new phone: the rooms, the first note, Skip to the end, and into the Sing room', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'new')
  await expect(byId(page, 'alley-headline')).not.toBeEmpty()
  await expect(page.locator('[data-rail-item]')).toHaveCount(5)
  // The picture is the screen: without it the doors are taps on nothing.
  await expect
    .poll(() =>
      byId(page, 'alley-plate').evaluate(
        (plate) => (plate as HTMLImageElement).naturalWidth,
      ),
    )
    .toBeGreaterThan(1000)
  for (const door of ['ear', 'karaoke', 'sing', 'piano', 'guitar']) {
    await expect(byId(page, `alley-door-${door}`)).toHaveAttribute(
      'aria-label',
      /\S/u,
    )
  }
  await drawn(page, 'Rooms')

  const door = await byId(page, 'alley-door-sing').boundingBox()
  if (door === null) throw new Error('The Sing door has no box.')
  await page.touchscreen.tap(door.x + door.width / 2, door.y + door.height / 2)
  await byId(page, 'alley-enter').tap()
  await expect(byId(page, 'native-onboarding')).toBeVisible()
  await drawn(page, 'the onboarding')

  // App Review rejects a way past the screen before the system's mic alert,
  // so Skip comes once the mic has been answered.
  await expect(byId(page, 'onboarding-skip')).toBeHidden()
  await byId(page, 'onboarding-mic').tap()
  await expect(byId(page, 'onboarding-note')).toHaveText(/^[A-G]/u, {
    timeout: 40_000,
  })
  await drawn(page, 'the first note')

  // The range comes by itself, with no button for it. Skip leaves it for
  // later, then the melody, and the last screen has the way to every room.
  await step(page, 'range')
  await drawn(page, 'the range')
  await skip(page)
  await step(page, 'line')
  await drawn(page, 'the melody')
  await skip(page)
  await step(page, 'next')
  for (const door of ['warm-up', 'ear-lab', 'karaoke']) {
    await expect(byId(page, `onboarding-door-${door}`)).toBeVisible()
  }
  await drawn(page, 'the last screen')
  await byId(page, 'onboarding-all-rooms').tap()
  await expect(byId(page, 'native-onboarding')).toHaveCount(0)
  await expect(byId(page, 'rooms-alley')).toBeVisible()
  await tab(page, 'stage')
  await expect(byId(page, 'sing-room')).toBeVisible()
  // The mic was allowed a moment ago, so the room listens without asking.
  await namesANote(page)
  await expect(byId(page, 'native-onboarding')).toHaveCount(0)
  await drawn(page, 'Sing')
})

test('Sing hears a voice and names its note', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await tab(page, 'stage')
  await expect(byId(page, 'sing-room')).toBeVisible()
  await byId(page, 'sing-capsule').tap()
  await byId(page, 'sing-priming-continue').tap()

  await namesANote(page)
  await drawn(page, 'Sing, listening')

  await byId(page, 'shell-room-gear').tap()
  await expect(byId(page, 'sing-options-key')).toBeVisible()
  await drawn(page, "Sing's options")
})

// A phone on its side has little height, and the Sing room does not scroll.
// What finds no room there goes under the tabs, or is squeezed until nobody
// can read it, and nothing says so. The two sizes are the smallest iPhone on
// its side, as it comes and set to larger text.
for (const [phone, mic] of [
  ['667 x 375', 'not asked for yet'],
  ['667 x 375', 'refused'],
  ['568 x 320', 'not asked for yet'],
  ['568 x 320', 'refused'],
] as const) {
  test(`Sing on its side, ${phone}, keeps its chips and buttons whole, the mic ${mic}`, async ({
    page,
    errors: _errors,
  }) => {
    if (mic === 'refused') {
      await page.addInitScript(() => {
        navigator.mediaDevices.getUserMedia = () =>
          Promise.reject(new DOMException('refused', 'NotAllowedError'))
      })
    }
    const [width, height] = phone.split(' x ').map(Number)
    await page.setViewportSize({ width, height })
    await open(page, 'back')
    await tab(page, 'stage')
    await expect(byId(page, 'sing-room')).toBeVisible()
    if (mic === 'refused') {
      await byId(page, 'sing-capsule').tap()
      await byId(page, 'sing-priming-continue').tap()
      await expect(byId(page, 'sing-denied')).toBeVisible()
    }

    const box = async (id: string) => {
      const found = await byId(page, id).boundingBox()
      if (found === null) throw new Error(`${id} has no box.`)
      return { ...found, bottom: found.y + found.height }
    }
    const row = await box('sing-hud')
    for (const id of ['sing-key-chip', 'sing-state-chip']) {
      const chip = await box(id)
      expect(chip.y, `${id}: its upper edge`).toBeGreaterThanOrEqual(row.y)
      expect(chip.bottom, `${id}: its lower edge`).toBeLessThanOrEqual(
        row.bottom,
      )
    }
    const next = mic === 'refused' ? 'sing-open-settings' : 'sing-capsule'
    await expect(byId(page, next)).toBeVisible()
    const tabs = await page.locator('.mp-rail').boundingBox()
    if (tabs === null) throw new Error('The tabs have no box.')
    const buttons = byId(page, 'sing-column').locator('button, p')
    for (const button of await buttons.all()) {
      const at = await button.boundingBox()
      expect(
        (at?.y ?? 0) + (at?.height ?? 0),
        `${await button.innerText()}: clear of the tabs`,
      ).toBeLessThanOrEqual(tabs.y)
    }
    // The line is what the room is for. Only a demo of it may give way.
    if (mic !== 'refused') {
      expect((await box('sing-stage')).height).toBeGreaterThan(24)
    }
    await drawn(page, 'Sing, on its side')
  })
}

test('the tabs, opened from their corner on a phone on its side, leave the gear free', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await tab(page, 'stage')
  await byId(page, 'sing-capsule').tap()
  await byId(page, 'sing-priming-continue').tap()
  await namesANote(page)
  for (const [width, height] of [
    [844, 390],
    [667, 375],
  ]) {
    await page.setViewportSize({ width, height })
    await byId(page, 'shell-chip').tap()
    const items = page.locator('[data-column-item]')
    await expect(items).toHaveCount(4)
    // They slide up into their place.
    await page.waitForTimeout(500)
    const gear = await byId(page, 'shell-room-gear').boundingBox()
    if (gear === null) throw new Error('The gear has no box.')
    for (const item of await items.all()) {
      const at = await item.boundingBox()
      const name = `${await item.innerText()}, ${width} x ${height}`
      expect(at?.y, `${name}: under the gear`).toBeGreaterThanOrEqual(
        gear.y + gear.height,
      )
      expect(at?.x, `${name}: on the screen`).toBeGreaterThanOrEqual(0)
      expect(at?.height, `${name}: a finger's size`).toBeGreaterThanOrEqual(44)
    }
    await byId(page, 'shell-chip').tap()
    await expect(items).toHaveCount(0)
  }
})

test("the Ear Lab sets out today's three and opens the first", async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await tab(page, 'ear')
  await expect(byId(page, 'merc-bench')).toBeVisible()
  await expect(byId(page, 'merc-today-row')).toHaveCount(3)
  await drawn(page, 'the Ear Lab')

  await byId(page, 'merc-today-start').tap()
  await expect(page.locator('[data-merc-room]')).toBeVisible()
  await drawn(page, 'a drill')
})

// Every screen runs under the phone's two bars. A box that kept the Ear Lab
// off both cut its cards at hard edges with another room's picture beyond
// them, and left the notch its room twice over, above the title.
test('the Ear Lab runs from edge to edge, its title right under a notch', async ({
  page,
  errors: _errors,
}) => {
  const phone = await page.context().newCDPSession(page)
  await phone.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { top: 47, bottom: 34 },
  })
  await open(page, 'back')
  await tab(page, 'ear')

  /** The scroller a screen is drawn in, from its top to its bottom. */
  const scroller = (screen: string) =>
    byId(page, screen).evaluate((element) => {
      let box: Element | null = element
      while (box !== null && getComputedStyle(box).overflowY !== 'auto')
        box = box.parentElement
      const { top, bottom } = box!.getBoundingClientRect()
      box!.scrollTop = box!.scrollHeight
      return [Math.round(top), Math.round(bottom)]
    })
  const top = async (name: string) =>
    (await page.getByRole('heading', { level: 1, name }).boundingBox())?.y

  await expect(byId(page, 'merc-bench')).toBeVisible()
  expect(await top('Ear Lab')).toBeGreaterThan(47)
  expect(await top('Ear Lab')).toBeLessThan(47 + 30)
  expect(await scroller('merc-bench')).toEqual([0, 844])

  // At the end of the scroll the last card stands clear of the tabs.
  const report = await byId(page, 'merc-report').boundingBox()
  const tabs = await page.locator('.mp-rail').boundingBox()
  expect(report!.y + report!.height).toBeLessThan(tabs!.y)

  await byId(page, 'merc-report').tap()
  await expect(byId(page, 'merc-report-screen')).toBeVisible()
  expect(await top('Ear Report')).toBeLessThan(47 + 30)
  expect(await scroller('merc-report-screen')).toEqual([0, 844])
})

test('Karaoke plays one of its three songs', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await more(page, 'karaoke')
  const stage = byId(page, 'karaoke-mobile-stage')
  await expect(stage).toBeVisible()
  await drawn(page, 'Karaoke')

  // Tapped twice in one place, a fifth of a second apart, as a double tap is.
  // The tab bar leaves with the first and the row slides down, so the song's
  // time bar lies under the second: it must not jump into the song. The taps
  // carry their own time, so a slow machine sends the same two.
  const play = stage.locator('button[aria-label="Play"]')
  await expect(play).toBeEnabled()
  const box = await play.boundingBox()
  if (box === null) throw new Error('Play has no box.')
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  const finger = await page.context().newCDPSession(page)
  const tapAt = async (timestamp: number): Promise<void> => {
    const sent = { timestamp, touchPoints: [{ x, y }] }
    await finger.send('Input.dispatchTouchEvent', {
      ...sent,
      type: 'touchStart',
    })
    await finger.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
      timestamp: timestamp + 0.05,
    })
  }
  const first = Date.now() / 1000
  await tapAt(first)
  await page.waitForFunction(
    ([left, top]) =>
      document.elementFromPoint(left, top)?.closest('[role="slider"]') != null,
    [x, y],
  )
  await tapAt(first + 0.2)
  await expect(stage.locator('button[aria-label="Pause"]')).toBeVisible()
  // Pause shows as soon as Play is tapped. The clock moves only once the
  // song's own files have loaded and sound.
  await expect(stage.getByText(/^0:0[2-9]$/u).first()).toBeVisible()
  await stage.locator('button[aria-label="Pause"]').tap()

  await byId(page, 'karaoke-songline').tap()
  await expect(byId(page, 'karaoke-library')).toBeVisible()
  await expect(byId(page, 'karaoke-library-row')).toHaveCount(3)
  await drawn(page, "Karaoke's songs")
  await page.keyboard.press('Escape')
  await expect(byId(page, 'karaoke-library')).toHaveCount(0)

  await byId(page, 'shell-room-gear').tap()
  await expect(page.getByRole('combobox')).toBeVisible()
  await drawn(page, "Karaoke's options")
})

// A paused song takes the tabs away, for the room's own bar. The studio opens
// over both: its foot was an empty strip, and its list ended above it.
test("Karaoke's studio has the tabs, and its list runs on under them", async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await more(page, 'karaoke')
  const stage = byId(page, 'karaoke-mobile-stage')
  const withTabs = page.locator('html[data-shell-rail="on"]')
  await stage.locator('button[aria-label="Play"]').tap()
  await stage.locator('button[aria-label="Pause"]').tap()
  await expect(withTabs).toHaveCount(0)

  await byId(page, 'shell-room-gear').tap()
  await page.getByRole('button', { name: 'Manage songs' }).tap()
  const studio = byId(page, 'karaoke-studio')
  await expect(studio).toBeVisible()
  await expect(withTabs).toHaveCount(1)
  await drawn(page, 'the Karaoke studio')

  const list = studio.locator('.panel-content')
  const edge = await list.evaluate((element) => {
    element.scrollTop = element.scrollHeight
    return Math.round(element.getBoundingClientRect().bottom)
  })
  expect(edge).toBe(page.viewportSize()!.height)
  const last = await studio.locator('.uvr-session-result').last().boundingBox()
  const tabs = await page.locator('.mp-rail').boundingBox()
  expect(last!.y + last!.height).toBeLessThan(tabs!.y)

  await byId(page, 'shell-pushed-back').tap()
  await expect(studio).toHaveCount(0)
  await expect(withTabs).toHaveCount(0)
})

// "Play the next song automatically" is on until the singer turns it off, and
// the next song takes the score card with it. A room that starts it too early
// never shows a score, and nothing on the screen says that one was due.
test('Karaoke scores a song sung to its end, and then plays the next', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await more(page, 'karaoke')
  const stage = byId(page, 'karaoke-mobile-stage')
  const songline = byId(page, 'karaoke-songline')
  const play = stage.locator('button[aria-label="Play"]')
  const pause = stage.locator('button[aria-label="Pause"]')
  await expect(play).toBeEnabled()
  const sung = (await songline.innerText()).split('\n')[0]

  const mic = stage.locator('button[aria-label="Toggle your microphone"]')
  await mic.tap()
  await expect(mic).toHaveAttribute('aria-pressed', 'true')
  await play.tap()
  await expect(pause).toBeVisible()

  // Some of the song is sung, or there is nothing to score.
  const bar = stage.getByRole('slider', { name: 'Playback position' })
  const at = async (): Promise<number> =>
    Number(await bar.getAttribute('aria-valuenow'))
  await byId(page, 'karaoke-lyrics').locator('p').nth(2).tap()
  await expect.poll(at).toBeGreaterThan(5)
  const from = await at()
  await expect.poll(at).toBeGreaterThan(from + 6)

  // The last few seconds, by the bar, as a finger gets there.
  const box = await bar.boundingBox()
  if (box === null) throw new Error("The song's bar has no box.")
  await page.touchscreen.tap(box.x + box.width - 6, box.y + box.height / 2)

  const card = page.getByRole('dialog', { name: 'Karaoke score' })
  await expect(card).toBeVisible()
  await expect(songline).toContainText(sung)
  await drawn(page, 'the score')
  // The app has no page that plays a kept take, so its card offers none.
  await expect(card.getByRole('button')).toHaveCount(2)

  await card.getByRole('button', { name: 'Close', exact: true }).tap()
  await expect(card).toHaveCount(0)
  await expect(songline).not.toContainText(sung)
  await expect(pause).toBeVisible()
})

test('a control gives way while a finger is on it', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  /** How much narrower it is pressed. It is let go of beside itself: no tap. */
  const givesWay = async (selector: string): Promise<number> => {
    const control = page.locator(selector).first()
    const width = async () => (await control.boundingBox())?.width ?? 0
    const atRest = await width()
    await control.hover()
    await page.mouse.down()
    // A row takes 80 ms to get there.
    await page.waitForTimeout(150)
    const pressed = await width()
    await page.mouse.move(1, 1)
    await page.mouse.up()
    return atRest - pressed
  }

  expect(await givesWay('[data-rail-item="progress"]')).toBeGreaterThan(2)
  await more(page, 'settings')
  const back = '[data-testid="shell-pushed-back"]'
  expect(await givesWay(back)).toBeGreaterThan(2)
  // It lights up instead.
  expect(await givesWay('.mp-set-row--button')).toBe(0)
  await page.locator(back).tap()
  await expect(byId(page, 'rooms-alley')).toBeVisible()
})

// French has the longest words for it: three rows of a title, and of the line
// under it, where English has two of each.
for (const locale of ['en-US', 'fr-FR']) {
  test.describe(`Progress with nothing in it, ${locale}`, () => {
    test.use({ locale })

    test('shows both its buttons clear of the tabs, on a small phone and on a side', async ({
      page,
      errors: _errors,
    }) => {
      await open(page, 'back')
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        locale.slice(0, 2),
      )
      await tab(page, 'progress')
      await expect(byId(page, 'progress-empty')).toBeVisible()
      // 320 x 568, 360 x 640, 375 x 667 and 844 x 390 without the phone's own
      // bars, which this browser has not.
      for (const [width, height] of [
        [320, 548],
        [360, 616],
        [375, 647],
        [844, 369],
        [667, 375],
        [568, 320],
        // The largest phone there is, whose bar takes nothing off the rule.
        [956, 440],
      ]) {
        await page.setViewportSize({ width, height })
        const tabs = await page.locator('.mp-rail').boundingBox()
        if (tabs === null) throw new Error('The tabs have no box.')
        const buttons = byId(page, 'progress-empty').locator('button')
        await expect(buttons).toHaveCount(2)
        for (const button of await buttons.all()) {
          const at = await button.boundingBox()
          expect(
            (at?.y ?? 0) + (at?.height ?? 0),
            `${await button.innerText()}, ${width} x ${height}`,
          ).toBeLessThanOrEqual(tabs.y)
        }
      }
    })
  })
}

test('Piano and Guitar open from Rooms and from More', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  for (const room of ['piano', 'guitar']) {
    const door = await byId(page, `alley-door-${room}`).boundingBox()
    if (door === null) throw new Error(`The ${room} door has no box.`)
    await page.touchscreen.tap(
      door.x + door.width / 2,
      door.y + door.height / 2,
    )
    await byId(page, 'alley-enter').tap()
    await expect(byId(page, `${room}-room`)).toBeVisible()
    await expect(byId(page, 'room-pick')).toBeVisible()
    await drawn(page, `the ${room} room`)
    await tab(page, 'rooms')
    await expect(byId(page, 'rooms-alley')).toBeVisible()
  }
  for (const room of ['piano', 'guitar']) {
    await more(page, room)
    await expect(byId(page, `${room}-room`)).toBeVisible()
  }
})

test('Progress, More, Settings and About', async ({
  page,
  errors: _errors,
}) => {
  await open(page, 'back')
  await tab(page, 'progress')
  await expect(byId(page, 'shell-progress')).toBeVisible()
  await drawn(page, 'Progress')

  await more(page, 'settings')
  await expect(byId(page, 'settings-screen')).toBeVisible()
  await drawn(page, 'Settings')

  const list = page.locator('.mp-pushed__body')
  const place = () => list.evaluate((body) => Math.round(body.scrollTop))
  /** As far down as the list goes: less far once a message under the title has
      gone, and given the list its height back. */
  const end = () =>
    list.evaluate((body) => body.scrollHeight - body.clientHeight)
  const about = page.locator('[data-settings-row="about"]')
  await about.scrollIntoViewIfNeeded()
  const left = await place()
  expect(left).toBeGreaterThan(100)

  await about.tap()
  await expect(byId(page, 'about-screen')).toContainText('MercuryPitch')
  await drawn(page, 'About')

  // Back to the row it was opened from, not to the top of the list.
  await byId(page, 'shell-pushed-back').tap()
  await expect(byId(page, 'settings-screen')).toBeVisible()
  await expect
    .poll(async () => (await place()) - Math.min(left, await end()))
    .toBe(0)
  await expect(about).toBeInViewport()
})
