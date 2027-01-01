// ============================================================
// The reveal's engine: it plays, it skips, and it always comes to its end
// ============================================================
//
// Printing and drawing are stood in for (jsdom has neither canvas nor WebGL);
// what they draw is compared with the mockup in a real browser.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { frameQueue } from '@/lib/merc/fake-gl.test-fixtures'
import { meetingHeight } from './card-edge'
import type { RevealCard } from './card-print'
import type { CardRenderer } from './card-renderer'
import { lookAt, REVEAL_DONE, REVEAL_END, REVEAL_LAND } from './reveal-clock'
import type { CardFrame } from './reveal-frame'
import type { RevealStage, TwinReveal, TwinRevealOptions } from './twin-reveal'
import { createTwinReveal } from './twin-reveal'

const world = vi.hoisted(() => ({
  /** What the browser offers. */
  gl: true,
  shaders: true,
  paper: true,
  linked: true,
  renderers: [] as {
    meet: number
    start: ReturnType<typeof vi.fn>
    upload: ReturnType<typeof vi.fn>
    draw: ReturnType<typeof vi.fn>
    resize: ReturnType<typeof vi.fn>
    dispose: ReturnType<typeof vi.fn>
    lose: () => void
  }[],
}))

vi.mock('./card-renderer', () => ({
  createCardRenderer: (
    _canvas: HTMLCanvasElement,
    options: { onLost: () => void; meet: number },
  ): CardRenderer | null => {
    if (!world.gl) return null
    const made = {
      meet: options.meet,
      start: vi.fn(() => {
        if (!world.shaders) throw new Error('No shader object')
      }),
      upload: vi.fn(),
      draw: vi.fn(),
      resize: vi.fn(),
      dispose: vi.fn(),
      lose: options.onLost,
    }
    world.renderers.push(made)
    return { ...made, linked: () => world.linked }
  },
}))

vi.mock('./card-print', () => {
  const sheet = () => ({ canvas: document.createElement('canvas'), ctx: {} })
  const side = () => ({ ink: sheet(), gold: sheet(), mask: sheet() })
  return {
    blankSheet: sheet,
    packMask: sheet,
    printRangeSide: side,
    printTwinSide: side,
    shred: vi.fn(),
    shredSide: vi.fn(),
  }
})

vi.mock('./flat-card', () => ({
  printFlatCard: () => {
    if (!world.paper) throw new Error('No canvas')
    return { canvas: document.createElement('canvas'), ctx: {} }
  },
  printFloor: () => ({ canvas: document.createElement('canvas'), ctx: {} }),
  placeFlatCard: vi.fn(),
}))

const CARD = {
  range: { low: 47, high: 71 },
  band: { low: 48, high: 72 },
} as RevealCard

let frames: ReturnType<typeof frameQueue>
let reveal: TwinReveal | null = null
let clock = 0

function make(over: Partial<TwinRevealOptions> = {}): TwinReveal {
  reveal = createTwinReveal({
    card: CARD,
    materials: async () => Promise.resolve(() => undefined),
    isSoftware: () => false,
    still: false,
    ...over,
  })
  return reveal
}

const measure = (host: HTMLElement, width: number, height: number): void => {
  for (const [name, value] of Object.entries({
    clientWidth: width,
    clientHeight: height,
  })) {
    Object.defineProperty(host, name, { value, configurable: true })
  }
}

function stageOf(over: Partial<RevealStage> = {}) {
  const host = document.createElement('div')
  measure(host, 390, 844)
  const done: boolean[] = []
  /** What the stage was told about playing, and when the card landed. */
  const plays: boolean[] = []
  const landed: number[] = []
  const stage: RevealStage = {
    host,
    pool: document.createElement('div'),
    ring: document.createElement('div'),
    needs: () => ({ top: 0, bottom: 0, foot: 106 }),
    onLayout: vi.fn(),
    onLand: () => landed.push(clock),
    onDone: (now) => done.push(now),
    onCanPlay: (can) => plays.push(can),
    ...over,
  }
  return { stage, host, done, plays, landed }
}

/** Animation frames of `ms` each, until nothing asks for one or `most`. */
function play(ms: number, most = 2000): number {
  let ran = 0
  while (frames.pending > 0 && ran < most) {
    clock += ms
    frames.run(clock)
    ran++
  }
  return ran
}

const tap = (host: HTMLElement): void => {
  host.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
}

/** A finger on the card: down, the way it goes, a tenth of a second for each
 *  stretch of it, and up again. */
const drag = (host: HTMLElement, way: readonly number[]): void => {
  const send = (type: string, x: number): void => {
    const e = new MouseEvent(type, { bubbles: true, clientX: x, clientY: 400 })
    Object.defineProperty(e, 'timeStamp', { value: clock })
    host.dispatchEvent(Object.assign(e, { pointerId: 1, pointerType: 'touch' }))
  }
  send('pointerdown', way[0])
  for (const x of way.slice(1)) {
    clock += 100
    send('pointermove', x)
    frames.run(clock)
  }
  send('pointerup', way[way.length - 1])
}

const lastDrawn = () => {
  const { calls } = world.renderers[0].draw.mock
  return calls[calls.length - 1][0] as CardFrame
}

/** How far round the card was drawn last, in degrees from the twin's side. */
const turned = (): number =>
  Math.round(lastDrawn().yaw - lookAt(REVEAL_END).angle) + 0

/** How far it leaned then, to the right and down, in degrees as well. */
const leaning = (): number[] =>
  // Plus nothing: a lean that swung out is a little less than none.
  [turned(), Math.round(lastDrawn().pitch - lookAt(REVEAL_END).tilt) + 0]

const tabIs = (state: 'visible' | 'hidden'): void => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  document.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  Object.assign(world, {
    gl: true,
    shaders: true,
    paper: true,
    linked: true,
    renderers: [],
  })
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'performance'],
  })
  frames = frameQueue()
  clock = 1000
})

afterEach(() => {
  reveal?.dispose()
  reveal = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Lets the preparation run out. */
const settled = async (made: TwinReveal) => {
  await vi.advanceTimersByTimeAsync(500)
  return await made.ready
}

describe('the live card', () => {
  it('is printed before anybody asks for it, then plays once from the start', async () => {
    const made = make()
    expect(await settled(made)).toBe('live')
    const [renderer] = world.renderers
    expect(renderer.start).toHaveBeenCalledTimes(1)
    expect(renderer.upload).toHaveBeenCalledTimes(5)
    // Whatever the driver makes at its first use is made by now: the floor
    // and the light in the card's side too.
    const unseen = renderer.draw.mock.calls.map(([f]) => f as CardFrame)
    expect(unseen.every((f) => f.mirror > 0)).toBe(true)
    expect(Math.max(...unseen.map((f) => f.edge.facing))).toBeGreaterThan(0.9)

    const { stage, done, host, plays } = stageOf()
    made.mount(stage)
    expect(host.querySelector('canvas')).not.toBeNull()
    expect(done).toEqual([])
    expect(plays).toEqual([true])

    const ran = play(16.7)

    // 7.6 seconds of it, and then no frame more.
    expect(ran * 16.7).toBeGreaterThan(7500)
    expect(ran * 16.7).toBeLessThan(7800)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
  })

  it('says that it landed as it stands still, and then that it rests', async () => {
    const made = make()
    await settled(made)
    let restedAt = 0
    const { stage, landed } = stageOf({ onDone: () => (restedAt = clock) })
    made.mount(stage)
    const start = clock
    play(10)
    expect(landed).toHaveLength(1)
    expect((landed[0] - start) / 1000).toBeCloseTo(REVEAL_LAND, 1)
    expect((restedAt - start) / 1000).toBeCloseTo(REVEAL_DONE, 1)
  })

  it('plays as soon as it is ready where the stage was there first', async () => {
    const made = make()
    const { stage, done } = stageOf()
    made.mount(stage)
    expect(frames.pending).toBe(0)
    await settled(made)
    play(16.7)
    expect(done).toEqual([true])
  })

  it('draws nothing on the stage while the driver is at work: that would wait for it', async () => {
    world.linked = false
    const made = make()
    await vi.advanceTimersByTimeAsync(500)
    const { stage } = stageOf()
    made.mount(stage)
    expect(world.renderers[0].upload).toHaveBeenCalledTimes(5)
    expect(world.renderers[0].draw).not.toHaveBeenCalled()
    world.linked = true
    await settled(made)
    play(16.7, 3)
    expect(world.renderers[0].draw).toHaveBeenCalled()
  })

  it('opens on its end for a tap that came before the card did', async () => {
    const made = make()
    const { stage, host, done } = stageOf()
    made.mount(stage)
    tap(host)
    expect(done).toEqual([])
    await settled(made)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
    // And plays from the start when asked to.
    made.play()
    play(16.7)
    expect(done).toEqual([true, false, true])
  })

  it('comes to its end in half a second when somebody taps', async () => {
    const made = make()
    await settled(made)
    const { stage, host, done } = stageOf()
    made.mount(stage)
    play(16.7, 90)
    tap(host)
    const ran = play(16.7)
    expect(ran * 16.7).toBeLessThan(620)
    expect(done).toEqual([true])
  })

  it('plays again from the start', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf()
    made.mount(stage)
    play(16.7)
    made.play()
    expect(done).toEqual([true, false])
    play(16.7)
    expect(done).toEqual([true, false, true])
  })

  it('goes round with the finger, and swings on to the nearer side', async () => {
    const made = make()
    await settled(made)
    const { stage, host, done } = stageOf()
    made.mount(stage)
    play(16.7)
    expect(turned()).toBe(0)
    drag(host, [100, 140, 180])
    expect(turned()).toBeGreaterThan(30)
    play(16.7)
    expect(turned()).toBe(180)
    // A tap turns it over.
    drag(host, [100])
    play(16.7)
    expect(turned()).toBe(360)
    expect(done).toEqual([true])
  })

  it('swings on to the next side at most, however hard it was flicked', async () => {
    const made = make()
    await settled(made)
    const { stage, host } = stageOf()
    made.mount(stage)
    play(16.7)
    // Almost six sides round under the finger, and let go of at full speed.
    drag(host, [0, 1000, 1740])
    expect(turned()).toBe(1079)
    const seen: number[] = []
    while (play(16.7, 1) > 0) seen.push(turned())
    expect(seen[seen.length - 1]).toBe(1080)
    // Nor does it swing out past the edge beyond that side and back.
    expect(Math.max(...seen)).toBeLessThan(1170)
    drag(host, [1740, 740, 0])
    expect(turned()).toBe(1)
    play(16.7)
    expect(turned()).toBe(0)
  })

  it('has the lights in its side come together as the finger turns it to its edge', async () => {
    const made = make()
    await settled(made)
    expect(world.renderers[0].meet).toBe(meetingHeight(CARD.range, CARD.band))
    const { stage, host } = stageOf()
    made.mount(stage)
    play(16.7)
    const apart = lastDrawn().edge.gap
    drag(host, [100, 140, 180])
    expect(lastDrawn().edge.gap).toBeLessThan(apart)
    drag(host, [100, 155])
    expect(lastDrawn().edge.facing).toBeGreaterThan(0.5)
  })

  it('leans to the mouse over it at rest, and straightens as the mouse goes', async () => {
    const made = make()
    await settled(made)
    const { stage, host } = stageOf()
    made.mount(stage)
    const point = (type: string, pointerType: string): void => {
      const e = new MouseEvent(type, { clientX: 390, clientY: 0 })
      host.dispatchEvent(Object.assign(e, { pointerId: 1, pointerType }))
      play(16.7)
    }
    point('pointermove', 'mouse')
    expect(leaning()).toEqual([0, 0])
    point('pointermove', 'mouse')
    const [right, down] = leaning()
    expect(right).toBeGreaterThan(4)
    expect(down).toBeLessThan(-4)
    point('pointerleave', 'mouse')
    expect(leaning()).toEqual([0, 0])
    // A finger on its way over the card is not a mouse.
    point('pointermove', 'touch')
    expect(leaning()).toEqual([0, 0])
  })

  it('takes the new measures of a stage that changes its size', async () => {
    const { stage, host } = stageOf()
    let resized = (): void => undefined
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly call: () => void) {}
        observe = (watched: Element): void => {
          if (watched === host) resized = this.call
        }
        disconnect = vi.fn()
      },
    )
    const made = make()
    await settled(made)
    made.mount(stage)
    play(16.7)
    const { draw, resize } = world.renderers[0]
    draw.mockClear()
    measure(host, 844, 390)
    resized()
    expect(stage.onLayout).toHaveBeenLastCalledWith(
      expect.objectContaining({ width: 844, height: 390, wide: true }),
    )
    expect(resize).toHaveBeenLastCalledWith(844, 390, expect.any(Number))
    expect(draw).toHaveBeenCalledTimes(1)
  })

  it('opens on its end when it was seen before, and can still be played', async () => {
    const made = make()
    await settled(made)
    const { stage, done, plays, landed } = stageOf({ seen: true })
    made.mount(stage)
    expect(done).toEqual([true])
    expect(landed).toEqual([])
    expect(frames.pending).toBe(0)
    expect(plays).toEqual([true])
  })

  it('keeps time when frames are late, and gives up movement only when it is hopeless', async () => {
    const made = make()
    await settled(made)
    const { stage, done, plays } = stageOf()
    made.mount(stage)
    const ran = play(400)
    expect(ran).toBeLessThan(12)
    expect(done).toEqual([true])
    // Nothing to play on a device that cannot.
    expect(plays).toEqual([true, false])
  })
})

describe('motion switched off', () => {
  it('shows the end at once, and nothing to play', async () => {
    const made = make({ still: true })
    await settled(made)
    const { stage, done, plays } = stageOf()
    made.mount(stage)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
    expect(plays).toEqual([false])
  })

  it('turns over at once for a tap, without the swing', async () => {
    const made = make({ still: true })
    await settled(made)
    const { stage, host } = stageOf()
    made.mount(stage)
    drag(host, [100])
    expect(play(16.7)).toBe(1)
    expect(turned()).toBe(180)
  })

  it('has the lights in its side stand together, and none runs', async () => {
    const made = make({ still: true })
    await settled(made)
    const { stage, host } = stageOf()
    made.mount(stage)
    expect(lastDrawn().edge.gap).toBe(0)
    drag(host, [100, 140, 180])
    expect(turned()).toBeGreaterThan(30)
    expect(lastDrawn().edge.gap).toBe(0)
  })

  it('brings them together on a resting card as it is switched off', async () => {
    const made = make()
    await settled(made)
    const { stage } = stageOf()
    made.mount(stage)
    play(16.7)
    expect(lastDrawn().edge.gap).toBeGreaterThan(0)
    made.setStill(true)
    play(16.7)
    expect(lastDrawn().edge.gap).toBe(0)
  })

  it('does so too when it was switched off after the printing', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf()
    made.setStill(true)
    made.mount(stage)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
  })

  it('takes "Play it again" away at rest, and gives it back with the motion', async () => {
    const made = make()
    await settled(made)
    const { stage, plays } = stageOf()
    made.mount(stage)
    play(16.7)
    made.setStill(true)
    made.setStill(false)
    expect(plays).toEqual([true, false, true])
  })

  it('ends a card that is turning as it is switched off', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf()
    made.mount(stage)
    play(16.7, 60)
    made.setStill(true)
    expect(done).toEqual([true])
  })
})

describe('a browser that cannot', () => {
  it('has the flat end picture without WebGL 2', async () => {
    world.gl = false
    const made = make()
    expect(await settled(made)).toBe('flat')
    const { stage, done, host, plays } = stageOf()
    made.mount(stage)
    expect(host.children).toHaveLength(1)
    expect(done).toEqual([true])
    expect(plays).toEqual([false])
  })

  it('has it as well where the browser has no shader to give', async () => {
    world.shaders = false
    const made = make()
    expect(await settled(made)).toBe('flat')
    expect(world.renderers[0].dispose).toHaveBeenCalledTimes(1)
  })

  it('has the flat end picture for a program that never links', async () => {
    world.linked = false
    const made = make()
    await vi.advanceTimersByTimeAsync(12_000)
    expect(await made.ready).toBe('flat')
    expect(world.renderers[0].dispose).toHaveBeenCalled()
  })

  it('says so when it has no picture at all, and still lets the singer on', async () => {
    world.gl = false
    world.paper = false
    const made = make()
    expect(await settled(made)).toBe('none')
    const { stage, done } = stageOf()
    made.mount(stage)
    expect(done).toEqual([true])
  })

  it('puts the flat picture in the place of a card whose context is lost', async () => {
    const made = make()
    await settled(made)
    const { stage, done, host, plays } = stageOf()
    made.mount(stage)
    play(16.7, 60)
    world.renderers[0].lose()
    expect(done).toEqual([true])
    expect(host.querySelector('div > canvas')).not.toBeNull()
    expect(plays).toEqual([true, false])
  })

  it('has nothing to play again once the context is lost at rest', async () => {
    const made = make()
    await settled(made)
    const { stage, done, plays } = stageOf()
    made.mount(stage)
    play(16.7)
    world.renderers[0].lose()
    expect(done).toEqual([true])
    expect(plays).toEqual([true, false])
  })
})

describe('nobody waits for it', () => {
  it('shows the end when the card has not come after sixteen seconds', async () => {
    const made = make({ materials: async () => new Promise(() => undefined) })
    const { stage, done } = stageOf()
    made.mount(stage)
    await vi.advanceTimersByTimeAsync(15_900)
    expect(done).toEqual([])
    await vi.advanceTimersByTimeAsync(200)
    expect(done).toEqual([true])
  })

  it('does not start turning on somebody who has the end before them', async () => {
    let bring = (): void => undefined
    const made = make({
      materials: async () =>
        new Promise((resolve) => {
          bring = () => resolve(() => undefined)
        }),
    })
    const { stage, done } = stageOf()
    made.mount(stage)
    await vi.advanceTimersByTimeAsync(16_100)
    bring()
    expect(await settled(made)).toBe('live')
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
  })

  it('goes on where it was after another tab, however long that took', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf()
    made.mount(stage)
    play(16.7, 180)
    tabIs('hidden')
    await vi.advanceTimersByTimeAsync(40_000)
    tabIs('visible')
    await vi.advanceTimersByTimeAsync(15_000)
    expect(done).toEqual([])
    play(16.7)
    expect(done).toEqual([true])
  })

  it('has an end for a card played again on a page that draws no frame', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf({ seen: true })
    made.mount(stage)
    made.play()
    expect(done).toEqual([true, false])
    await vi.advanceTimersByTimeAsync(16_100)
    expect(done).toEqual([true, false, true])
  })

  it('settles when the materials fail', async () => {
    const made = make({
      materials: async () => Promise.reject(new Error('offline')),
    })
    expect(await settled(made)).toBe('none')
  })
})

describe('letting go', () => {
  it('gives the context back, each time, and asks for no frame after', async () => {
    for (let run = 0; run < 5; run++) {
      const made = make()
      await settled(made)
      const { stage, host } = stageOf()
      made.mount(stage)
      play(16.7, 30)
      made.dispose()
      expect(world.renderers[run].dispose).toHaveBeenCalledTimes(1)
      expect(host.querySelector('canvas')).toBeNull()
      expect(frames.pending).toBe(0)
    }
  })

  it('stops a preparation half way, and ignores a stage that comes late', async () => {
    const made = make()
    await vi.advanceTimersByTimeAsync(1)
    made.dispose()
    expect(await settled(made)).toBe('none')
    expect(world.renderers[0].upload.mock.calls.length).toBeLessThan(5)
    const { stage, done } = stageOf()
    made.mount(stage)
    expect(done).toEqual([])
  })
})
