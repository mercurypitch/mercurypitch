// The run itself: what it asks of the renderer, frame after frame.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TabRenderer, TabScene } from '../renderer/TabRenderer'
import { emptyFrames, HIGHWAY_RUNS, runHighway, WARM_UP_FRAMES, } from './highway-run'
import { MADE_UP_BPM, madeUpTab } from './made-up-tab'

const tab = madeUpTab(720)
const [FULL, REDUCED, TODAY] = HIGHWAY_RUNS

/** A screen that asks for a frame every `gap` ms, and a clock that follows. */
function screenEvery(gap: number): void {
  let now = 0
  vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => {
    return setTimeout(() => {
      now += gap
      draw(now)
    }, 0)
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id))
}

const drawn = {
  scenes: [] as TabScene[],
  sizes: [] as number[][],
  disposed: 0,
}
const renderer = (): TabRenderer => ({
  mount: () => undefined,
  render: (scene) => void drawn.scenes.push(scene),
  setCamera: () => undefined,
  resize: (...size) => void drawn.sizes.push(size),
  dispose: () => void (drawn.disposed += 1),
})

/** A canvas with nothing to draw on, which jsdom otherwise complains about. */
function blankCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.getContext = () => null
  return canvas
}

const start = (
  settings: (typeof HIGHWAY_RUNS)[number],
  more: Partial<Parameters<typeof runHighway>[0]> = {},
) =>
  runHighway({
    canvas: blankCanvas(),
    width: 852,
    height: 393,
    devicePixelRatio: 3,
    tab,
    settings,
    seconds: 2,
    screen: 60,
    createRenderer: renderer,
    ...more,
  })

beforeEach(() => {
  drawn.scenes = []
  drawn.sizes = []
  drawn.disposed = 0
  screenEvery(1000 / 60)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('a run', () => {
  it('plays the tab at its own tempo on the string highway', async () => {
    await start(FULL)

    const first = drawn.scenes[WARM_UP_FRAMES]!
    const last = drawn.scenes.at(-1)!
    expect(first.presentation).toBe('string-highway')
    expect(last.playheadBeat - first.playheadBeat).toBeCloseTo(
      (2 * MADE_UP_BPM) / 60,
      1,
    )
  })

  it('reads the rate it reached', async () => {
    const result = await start(FULL)

    expect(result?.reading.fps).toBeCloseTo(60, 3)
    expect(result?.reading.seconds).toBeCloseTo(2, 1)
    expect(result?.reading.late).toBe(0)
  })

  it('draws with every effect at twice the density, then with fewer at one and a half', async () => {
    await start(FULL)
    await start(REDUCED)

    expect(drawn.scenes[0]?.display.effects).toBe('full')
    expect(drawn.scenes.at(-1)?.display.effects).toBe('reduced')
    expect(drawn.sizes).toEqual([
      [852, 393, 2],
      [852, 393, 1.5],
    ])
  })

  it('never draws sharper than the screen is', async () => {
    await start(FULL, { devicePixelRatio: 1 })

    expect(drawn.sizes).toEqual([[852, 393, 1]])
  })

  it.each([
    // 45 a second is every second frame of 60, and every third of 120.
    [60, 30],
    [120, 40],
  ])(
    'draws no more often than the app lets this phone, and calls no frame late for it, on a screen of %i',
    async (screen, reached) => {
      screenEvery(1000 / screen)
      const result = await start(TODAY, {
        screen,
        today: { fps: 45, scale: 1.5 },
      })

      expect(result?.reading.fps).toBeCloseTo(reached, 1)
      expect(result?.reading.late).toBe(0)
      expect(drawn.sizes).toEqual([[852, 393, 1.5]])
    },
  )

  it('counts a stall that outlasts it', async () => {
    let now = 0
    let frames = 0
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) =>
      setTimeout(() => {
        frames += 1
        // One second into a run of two, the page stands still for three.
        now += frames === WARM_UP_FRAMES + 60 ? 3000 : 1000 / 60
        draw(now)
      }, 0),
    )

    const result = await start(FULL)

    expect(result?.reading.seconds).toBeCloseTo(4, 0)
    expect(result?.reading.late).toBe(1)
    expect(result?.reading.slowestSecond).toBe(0)
  })

  it('asks what is left to draw a frame after the last one', async () => {
    let now = 0
    let lastDrawn = 0
    let asked = 0
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) =>
      setTimeout(() => draw((now += 10)), 0),
    )
    const canvas = blankCanvas()
    canvas.getContext = () => {
      asked = now
      return null
    }

    await start(FULL, {
      canvas,
      createRenderer: () => ({
        ...renderer(),
        render: () => void (lastDrawn = now),
      }),
    })

    expect(asked - lastDrawn).toBe(10)
  })

  it('draws its first frames without counting them, so a slow start is no reading', async () => {
    let frames = 0
    const slowStart = (): TabRenderer => ({
      ...renderer(),
      render: (scene) => {
        frames += 1
        drawn.scenes.push(scene)
      },
    })
    let now = 0
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) =>
      setTimeout(() => {
        // The frame after the first drawn one comes 120 ms late.
        now += frames === 1 ? 120 : 1000 / 60
        draw(now)
      }, 0),
    )

    const result = await start(FULL, { createRenderer: slowStart })

    expect(result?.reading.slowestSecond).toBe(60)
    expect(result?.reading.late).toBe(0)
    expect(frames - result!.reading.frames).toBe(WARM_UP_FRAMES)
  })

  it('lights the notes as they land, as the Guitar room will', async () => {
    await start(FULL)

    expect(drawn.scenes[0]?.hits).toEqual([])
    expect(drawn.scenes.at(-1)?.hits.length).toBeGreaterThan(0)
  })

  it('lets go of the renderer, and comes to nothing when it is stopped', async () => {
    const stop = new AbortController()
    const running = start(FULL, { signal: stop.signal })
    setTimeout(() => stop.abort(), 20)

    expect(await running).toBeNull()
    expect(drawn.disposed).toBe(1)
  })
})

describe('the empty frames', () => {
  it('are the screen asking and nothing drawn', async () => {
    const times = await emptyFrames(30)

    expect(times).toHaveLength(30)
    expect(times[1]! - times[0]!).toBeCloseTo(1000 / 60, 5)
  })
})
