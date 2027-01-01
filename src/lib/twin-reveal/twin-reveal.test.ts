// ============================================================
// The reveal's engine: it plays, it skips, and it always comes to its end
// ============================================================
//
// Printing and drawing are stood in for (jsdom has neither canvas nor WebGL);
// what they draw is compared with the mockup in a real browser.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { frameQueue } from '@/lib/merc/fake-gl.test-fixtures'
import type { RevealCard } from './card-print'
import type { CardRenderer } from './card-renderer'
import type { RevealStage, TwinReveal, TwinRevealOptions } from './twin-reveal'
import { createTwinReveal } from './twin-reveal'

const world = vi.hoisted(() => ({
  /** What the browser offers. */
  gl: true,
  paper: true,
  linked: true,
  renderers: [] as {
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
    options: { onLost: () => void },
  ): CardRenderer | null => {
    if (!world.gl) return null
    const made = {
      start: vi.fn(),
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

function stageOf(over: Partial<RevealStage> = {}) {
  const host = document.createElement('div')
  Object.defineProperty(host, 'clientWidth', { value: 390 })
  Object.defineProperty(host, 'clientHeight', { value: 844 })
  const done: boolean[] = []
  const stage: RevealStage = {
    host,
    pool: document.createElement('div'),
    ring: document.createElement('div'),
    needs: () => ({ top: 0, bottom: 0, foot: 106 }),
    onLayout: vi.fn(),
    onDone: (now) => done.push(now),
    ...over,
  }
  return { stage, host, done }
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

beforeEach(() => {
  Object.assign(world, { gl: true, paper: true, linked: true, renderers: [] })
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
    expect(renderer.upload).toHaveBeenCalledTimes(5)

    const { stage, done, host } = stageOf()
    made.mount(stage)
    expect(host.querySelector('canvas')).not.toBeNull()
    expect(done).toEqual([])

    const ran = play(16.7)

    // 7.6 seconds of it, and then no frame more.
    expect(ran * 16.7).toBeGreaterThan(7500)
    expect(ran * 16.7).toBeLessThan(7800)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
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
    expect(made.canPlay()).toBe(true)
    made.play()
    expect(done).toEqual([true, false])
    play(16.7)
    expect(done).toEqual([true, false, true])
  })

  it('opens on its end when it was seen before, and can still be played', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf({ seen: true })
    made.mount(stage)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
    expect(made.canPlay()).toBe(true)
  })

  it('keeps time when frames are late, and gives up movement only when it is hopeless', async () => {
    const made = make()
    await settled(made)
    const { stage, done } = stageOf()
    made.mount(stage)
    const ran = play(400)
    expect(ran).toBeLessThan(12)
    expect(done).toEqual([true])
    // Nothing to play on a device that cannot.
    expect(made.canPlay()).toBe(false)
  })
})

describe('motion switched off', () => {
  it('shows the end at once, and nothing to play', async () => {
    const made = make({ still: true })
    await settled(made)
    const { stage, done } = stageOf()
    made.mount(stage)
    expect(done).toEqual([true])
    expect(frames.pending).toBe(0)
    expect(made.canPlay()).toBe(false)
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
    const { stage, done, host } = stageOf()
    made.mount(stage)
    expect(host.children).toHaveLength(1)
    expect(done).toEqual([true])
    expect(made.canPlay()).toBe(false)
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
    const { stage, done, host } = stageOf()
    made.mount(stage)
    play(16.7, 60)
    world.renderers[0].lose()
    expect(done).toEqual([true])
    expect(host.querySelector('div > canvas')).not.toBeNull()
    expect(made.canPlay()).toBe(false)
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
