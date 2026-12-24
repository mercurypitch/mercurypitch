// ============================================================
// The mic as drawn: off holds still, listening sends circles out
// ============================================================
//
// Frames are flushed by hand on a clock the test moves, so the drawing is
// read as it stands at each one. The parts have no role and no name of their
// own (the button they sit in has both), so they are found by their class.

import { cleanup, render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MicState } from '@/components/room-kit/mic-state'
import { STEP_AT, STEP_WAVES, WAVE_LIFE } from './mic-waves'
import { MicFace } from './MicFace'
import styles from './MicFace.module.css'

let queued = new Map<number, FrameRequestCallback>()
let asked = 0
let clock = 0

/** One screen frame, `ms` after the last. */
function frame(ms = 16): void {
  clock += ms
  const due = [...queued.values()]
  queued = new Map()
  for (const callback of due) callback(clock)
}

/** `ms` of frames. */
function run(ms: number): void {
  for (let t = 0; t < ms; t += 16) frame()
}

/** A voice at -10 dBFS, or the room (levelFromRms). */
const VOICE = 1
const ROOM = 0.1

function reduceMotion(on: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: on && query.includes('reduce'),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }))
}

interface Part {
  scale: number
  opacity: number
}

const read = (el: HTMLElement): Part => ({
  scale: Number(/scale\(([\d.]+)\)/u.exec(el.style.transform)?.[1] ?? NaN),
  opacity: el.style.opacity === '' ? 0 : Number(el.style.opacity),
})

function mount(
  first: MicState,
  opts: { still?: boolean; small?: boolean; level?: number } = {},
) {
  const [state, setState] = createSignal<MicState>(first)
  let level = opts.level ?? ROOM
  let asks = 0
  const view = render(() => (
    <MicFace
      state={state()}
      level={() => {
        asks += 1
        return level
      }}
      still={opts.still}
      small={opts.small}
    />
  ))
  const all = (name: string): HTMLElement[] => [
    ...view.container.querySelectorAll<HTMLElement>(`.${name}`),
  ]
  return {
    setState,
    unmount: view.unmount,
    asks: () => asks,
    sing: (to: number) => {
      level = to
    },
    waves: () => all(styles.wave),
    /** The circles that can be seen now. */
    out: () =>
      all(styles.wave)
        .map(read)
        .filter((w) => w.opacity > 0),
    glow: () => read(all(styles.glow)[0]),
    disc: () => all(styles.disc)[0],
    parts: () => [
      ...all(styles.wave),
      ...all(styles.glow),
      ...all(styles.disc),
    ],
  }
}

/** The style properties written on an element, sorted. */
const written = (el: HTMLElement): string[] =>
  Array.from({ length: el.style.length }, (_, i) => el.style.item(i)).sort()

beforeEach(() => {
  queued = new Map()
  asked = 0
  clock = 1000
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    asked += 1
    queued.set(asked, callback)
    return asked
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    queued.delete(id)
  })
  reduceMotion(false)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a mic that is listening', () => {
  it('sends circles out in silence, so it is seen to listen before anyone sings', () => {
    const mic = mount('sing')

    run(400)
    const first = mic.out()
    run(1600)
    const later = mic.out()

    expect(first).toHaveLength(1)
    expect(later.length).toBeGreaterThan(1)
    const furthest = Math.max(...later.map((w) => w.scale))
    expect(furthest).toBeGreaterThan(first[0].scale * 1.3)
  })

  it('answers a voice within a tenth of a second, and lets go in silence', () => {
    const mic = mount('sing')
    run(600)
    const quiet = mic.glow()

    mic.sing(VOICE)
    run(100)
    const sung = mic.glow()
    mic.sing(ROOM)
    run(1000)

    expect(sung.opacity).toBeGreaterThan(quiet.opacity * 2)
    expect(sung.scale).toBeGreaterThan(quiet.scale)
    expect(mic.glow().opacity).toBeCloseTo(quiet.opacity, 1)
  })

  it('sends more circles to a voice than to silence', () => {
    const quiet = mount('sing')
    run(3000)
    const inSilence = quiet.out().length
    cleanup()
    queued = new Map()

    const loud = mount('sing', { level: VOICE })
    run(3000)

    expect(loud.out().length).toBeGreaterThan(inSilence)
  })

  it('moves nothing but scale and opacity, which cost the page no layout', () => {
    const mic = mount('sing', { level: VOICE })

    run(1500)

    for (const part of mic.parts())
      expect(['opacity', 'transform']).toEqual(
        expect.arrayContaining(written(part)),
      )
    expect(written(mic.disc())).toEqual(['transform'])
  })

  it('takes a frame stamped before it opened as no time at all', () => {
    // A frame's time is its start: a mic opened by a tap handled inside it
    // opened a little after that.
    const mic = mount('sing', { level: VOICE })

    frame(-5)

    expect(mic.glow().opacity).toBe(0)
    expect(mic.disc().style.transform).toBe('scale(1.0000)')
    run(600)
    expect(mic.glow().opacity).toBeGreaterThan(0.9)
  })

  it('carries on from where it was when the page comes back after a while', () => {
    const mic = mount('sing')
    run(2000)
    const before = mic.out().length

    frame(60_000)

    expect(mic.out().length).toBeGreaterThanOrEqual(before)
  })
})

describe('a mic that is not listening', () => {
  for (const state of ['ready', 'wait', 'done'] as const) {
    it(`draws no circle and asks for no frame (${state})`, () => {
      const mic = mount(state, { level: VOICE })

      run(500)

      expect(asked).toBe(0)
      expect(mic.asks()).toBe(0)
      expect(mic.out()).toEqual([])
      for (const part of mic.parts()) expect(written(part)).toEqual([])
    })
  }

  it('lets the circles fade as the turn passes, then stops and leaves nothing on', () => {
    const mic = mount('sing', { level: VOICE })
    run(1500)
    const listening = Math.max(...mic.out().map((w) => w.opacity))

    mic.setState('wait')
    run(150)
    const fading = Math.max(...mic.out().map((w) => w.opacity))
    run(400)

    expect(fading).toBeGreaterThan(0)
    expect(fading).toBeLessThan(listening * 0.75)
    expect(queued.size).toBe(0)
    for (const part of mic.parts()) expect(written(part)).toEqual([])
  })

  it('takes up again at once when the turn comes back while they fade', () => {
    const mic = mount('sing')
    run(1500)
    mic.setState('wait')
    run(100)

    mic.setState('sing')
    run(400)

    expect(queued.size).toBe(1)
    expect(mic.out().length).toBeGreaterThan(0)
  })

  it('stops when it is taken away mid-take', () => {
    const mic = mount('sing')
    run(200)

    mic.unmount()

    expect(queued.size).toBe(0)
  })
})

describe('the ring that fills with a take', () => {
  const show = (state: MicState, progress?: number) => {
    const [current, setCurrent] = createSignal(progress)
    const view = render(() => (
      <MicFace state={state} level={() => 0} progress={current()} />
    ))
    return {
      setCurrent,
      ring: () => view.container.querySelector('[data-filled]'),
      offset: () =>
        view.container.querySelector<SVGElement>(`.${styles.filled}`)?.style
          .strokeDashoffset,
    }
  }

  it('fills as more of the note is in, and empties when it is let go of', () => {
    const mic = show('sing', 0)
    const seen = [mic.offset()]

    for (const progress of [0.5, 1.4, 0]) {
      mic.setCurrent(progress)
      seen.push(mic.offset())
    }

    expect(seen).toEqual(['1.000', '0.500', '0.000', '1.000'])
  })

  it('is there only on the singer turn, and only for a room that asks for it', () => {
    expect(show('wait', 0.5).ring()).toBeNull()
    cleanup()
    expect(show('sing').ring()).toBeNull()
  })
})

describe('reduced motion', () => {
  it('stands the circles still and lights one more at each step of the voice', () => {
    reduceMotion(true)
    const mic = mount('sing')
    run(200)
    const quiet = mic.out()

    const lit: number[] = []
    for (const at of STEP_AT) {
      // Back through the floor voiceLevel takes away.
      mic.sing(0.125 + (at + 0.02) * 0.875)
      run(600)
      lit.push(mic.out().filter((w, i) => w.opacity > quiet[i].opacity).length)
    }

    expect(quiet).toHaveLength(STEP_WAVES)
    expect(lit).toEqual([1, 2, 3])
    expect(mic.out().map((w) => w.scale)).toEqual(quiet.map((w) => w.scale))
    expect(mic.disc().style.transform).toBe('')
  })

  it('writes nothing while the voice holds still', () => {
    reduceMotion(true)
    const mic = mount('sing')
    run(200)
    // Anything the loop wrote would replace this.
    mic.waves()[0].style.opacity = '0.123'

    run(500)

    expect(mic.waves()[0].style.opacity).toBe('0.123')
  })

  it('goes at once when the turn passes', () => {
    reduceMotion(true)
    const mic = mount('sing')
    run(200)

    mic.setState('wait')
    frame()

    expect(mic.out()).toEqual([])
    expect(queued.size).toBe(0)
  })
})

describe('a mic held still', () => {
  it('draws the circles once at the level it is given and asks for no frame', () => {
    const mic = mount('sing', { still: true, level: 0.6 })
    const drawn = mic.out()

    run(500)

    expect(asked).toBe(0)
    expect(drawn.length).toBeGreaterThan(1)
    expect(mic.out()).toEqual(drawn)
  })

  it('takes the circles away again off the singer turn', () => {
    const mic = mount('sing', { still: true, level: 0.6 })

    mic.setState('ready')

    expect(mic.out()).toEqual([])
    expect(asked).toBe(0)
  })
})

describe("a toolbar's mic", () => {
  it('keeps its circles close: other controls stand beside it', () => {
    const reach = (small: boolean): number => {
      const mic = mount('sing', { small, level: VOICE })
      run(WAVE_LIFE * 1000)
      const box = Number(
        mic.waves()[0].parentElement?.style.getPropertyValue('--wave-box'),
      )
      const far = Math.max(...mic.out().map((w) => w.scale)) * box
      cleanup()
      queued = new Map()
      return far
    }

    expect(reach(false)).toBeGreaterThan(2)
    expect(reach(true)).toBeLessThan(1.8)
  })
})
