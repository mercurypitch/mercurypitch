// ============================================================
// One song, by hand: with a real mouse and a real finger
// ============================================================
//
// The unit tests hold the way through the rooms. What they cannot hold is
// that the canvas, the picture and the controls lie over each other in the
// order a hand needs: that a finger on the strings is a strum and not a
// scroll, that a note on the lane does not take a press meant for the button
// under it, and that the sound stops with the last room.

import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

/** Counts what is played and remembers the clocks, before the app starts. */
const LISTEN_IN = () => {
  const heard = { shots: 0, clocks: [] as AudioContext[] }
  ;(window as unknown as { __heard: typeof heard }).__heard = heard
  const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...rest: number[]) {
    if (!this.loop) heard.shots += 1
    if (!heard.clocks.includes(this.context as AudioContext)) {
      heard.clocks.push(this.context as AudioContext)
    }
    start.apply(this, rest as [number?, number?, number?])
  }
}

const shots = (page: Page): Promise<number> =>
  page.evaluate(
    () => (window as unknown as { __heard: { shots: number } }).__heard.shots,
  )

const clockStates = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    (
      window as unknown as { __heard: { clocks: AudioContext[] } }
    ).__heard.clocks.map((clock) => clock.state),
  )

async function enter(page: Page): Promise<Locator> {
  await page.addInitScript(LISTEN_IN)
  await page.goto('/?onboarding=one-song')
  const song = page.locator('[data-beat="one-song"]')
  await expect(song.getByRole('heading', { level: 1 })).toBeVisible({
    timeout: 45_000,
  })
  return song
}

const middleOf = async (target: Locator): Promise<{ x: number; y: number }> => {
  const box = await target.boundingBox()
  if (box === null) throw new Error('not on the screen')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test.describe('One song with a mouse', () => {
  test('is sung, mixed, played and cheered, and stops on the way out @smoke', async ({
    page,
  }) => {
    test.slow()
    const song = await enter(page)
    const title = song.getByRole('heading', { level: 1 })

    const hold = song.getByRole('button', { name: 'Hold to sing' })
    const at = await middleOf(hold)
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    await expect(song.getByText('An example voice.')).toBeVisible()
    await expect
      .poll(() => clockStates(page), { timeout: 15_000 })
      .toEqual(['running'])
    // Sung for long enough, the way on lights up while the voice still goes on.
    const next = song.getByRole('button', { name: 'Karaoke Night' })
    await expect(next).toHaveAttribute('data-lit', '', { timeout: 15_000 })
    await page.mouse.up()
    await expect(song.getByText(/in tune$/)).toBeVisible()

    await next.click()
    const fader = song.getByRole('slider', { name: 'Singer volume' })
    const track = await fader.boundingBox()
    if (track === null) throw new Error('no fader')
    const level = track.y + track.height / 2
    await page.mouse.move(track.x + track.width - 26, level)
    await page.mouse.down()
    await page.mouse.move(track.x + 4, level, { steps: 12 })
    await page.mouse.up()
    await expect(title).toHaveText("Now it's your stage.")

    await song.getByRole('button', { name: 'Piano, guitar or drums' }).click()
    const surface = song.getByRole('button', { name: 'Play the next note' })
    const keys = await middleOf(surface)
    const before = await shots(page)
    await page.mouse.click(keys.x, keys.y)
    await expect.poll(() => shots(page)).toBe(before + 1)

    await song.getByRole('button', { name: 'Karaoke Party' }).click()
    await song.getByRole('button', { name: 'Mila cheers' }).click()
    await expect.poll(() => shots(page)).toBe(before + 2)

    await song.getByRole('button', { name: 'Not now' }).click()
    await expect(song).toBeHidden()
    await expect.poll(() => clockStates(page)).toEqual(['closed'])
  })
})

test.describe('One song with a finger', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })

  test('strums the strings and hits the drum under it @smoke', async ({
    page,
  }) => {
    test.slow()
    const song = await enter(page)
    await song.getByRole('button', { name: 'Piano' }).tap()
    await song.getByRole('radio', { name: 'Guitar Night' }).tap()
    await expect
      .poll(() => clockStates(page), { timeout: 15_000 })
      .toEqual(['running'])

    const before = await shots(page)
    const finger = await page.context().newCDPSession(page)
    const touch = (type: string, y?: number): Promise<unknown> =>
      finger.send('Input.dispatchTouchEvent', {
        type: type as 'touchStart',
        touchPoints: y === undefined ? [] : [{ x: 200, y }],
      })
    await touch('touchStart', 340)
    for (let y = 360; y <= 720; y += 20) await touch('touchMove', y)
    await touch('touchEnd')
    // One sweep over six strings is one chord, with the melody's note or not.
    await expect.poll(() => shots(page)).toBeGreaterThan(before)
    expect((await shots(page)) - before).toBeLessThanOrEqual(2)
    await expect(song).toHaveAttribute('data-room', 'guitar')

    await song.getByRole('radio', { name: 'Drum Night' }).tap()
    await expect(song).toHaveAttribute('data-room', 'drums')
    const quiet = await shots(page)
    await page.touchscreen.tap(207, 578)
    await expect.poll(() => shots(page)).toBe(quiet + 1)
    expect(
      await page.evaluate(() => document.scrollingElement?.scrollTop ?? 0),
    ).toBe(0)
  })

  test('keeps every control above the cookie question while it is open', async ({
    page,
  }) => {
    test.slow()
    const song = await enter(page)
    // This build asks no cookie question. What the real one does to a page is
    // this: it lies over the foot and says how much of it that is.
    const TAKEN = 228
    await page.evaluate((taken) => {
      document.documentElement.style.setProperty(
        '--consent-banner-space',
        `${taken}px`,
      )
    }, TAKEN)
    const foot = 844 - TAKEN
    await expect
      .poll(async () => {
        const box = await song.boundingBox()
        return box === null ? 0 : Math.round(box.y + box.height)
      })
      .toBe(foot)

    /** The controls that stand under the question, by name. */
    const outOfSight = (): Promise<string[]> =>
      song.evaluate((root, limit) => {
        const controls = [...root.querySelectorAll('button, input')]
        if (controls.length < 7) return ['not drawn yet']
        return controls
          .filter((control) => {
            const box = control.getBoundingClientRect()
            return box.top < 0 || box.bottom > limit
          })
          .map((control) => control.getAttribute('aria-label') ?? 'a button')
      }, foot)
    for (const room of ['Sing', 'Karaoke', 'Piano', 'Party']) {
      await song.getByRole('button', { name: room, exact: true }).tap()
      // Asked until it holds: the party's guests rise into their places.
      await expect.poll(outOfSight).toEqual([])
    }
  })
})

test.describe('One song and the microphone', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })

  test('is opened by its own button alone, once, however often it is tapped @smoke', async ({
    page,
  }) => {
    test.slow()
    await page.addInitScript(() => {
      // A browser that asks for a while, and then is told yes.
      const asked = { times: 0, tracks: [] as MediaStreamTrack[] }
      ;(window as unknown as { __asked: typeof asked }).__asked = asked
      navigator.mediaDevices.getUserMedia = async () => {
        asked.times += 1
        await new Promise((resolve) => setTimeout(resolve, 1500))
        const clock = new AudioContext()
        const voice = clock.createOscillator()
        const quiet = new GainNode(clock, { gain: 0.05 })
        const out = clock.createMediaStreamDestination()
        voice.connect(quiet).connect(out)
        voice.start()
        asked.tracks.push(...out.stream.getTracks())
        return out.stream
      }
    })
    const song = await enter(page)
    const asked = (): Promise<[times: number, live: number]> =>
      page.evaluate(() => {
        const { times, tracks } = (
          window as unknown as {
            __asked: { times: number; tracks: MediaStreamTrack[] }
          }
        ).__asked
        return [times, tracks.filter((t) => t.readyState === 'live').length]
      })
    expect(await asked()).toEqual([0, 0])

    const own = song.getByRole('button', { name: 'Use my own voice' })
    await own.tap()
    await own.tap()
    const on = song.getByRole('button', { name: /microphone is on|hear you/ })
    await expect(on).toBeVisible({ timeout: 15_000 })
    expect((await asked())[0]).toBe(1)
    await expect(song.getByText('The microphone stayed off')).toBeHidden()

    await song.getByRole('button', { name: 'Karaoke', exact: true }).tap()
    await expect.poll(async () => (await asked())[1]).toBe(0)
  })
})
