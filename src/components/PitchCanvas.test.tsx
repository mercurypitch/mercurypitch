// Where the canvas draws a pitch, top to bottom.
//
// The Sing room draws its line on this canvas, over a photograph. On a phone
// on its side the canvas is 117 px tall, and the stage's bands (34 px above
// the view for its status chip, 78 under it for its control bar) left five of
// them for the whole range: the line was one flat row (device round 5). The
// room has neither overlay on the canvas, so a short canvas there gives the
// view the height instead. Upright, and on the stage, nothing moves.

import { render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PitchCanvas } from '@/components/PitchCanvas'
import { hasWrittenNote } from '@/lib/note-b'
import { buildMultiOctaveScale, gridRowsForBounds } from '@/lib/scale-data'
import type { MidiWindow } from '@/lib/voice-window'
import type { PitchResult, PitchSample } from '@/types'

vi.mock('@/lib/audio-engine', () => ({
  AudioEngine: class {
    init(): Promise<void> {
      return Promise.resolve()
    }
    destroy(): void {}
  },
}))

/** The free run's rows for the default range: C major, C3 up three octaves. */
const SCALE = buildMultiOctaveScale('C', 3, 3, 'major')
const MIDIS = SCALE.map((note) => note.midi)
/** The view the canvas fits to them: two semitones of air at each end. */
const VIEW = { min: Math.min(...MIDIS) - 2, max: Math.max(...MIDIS) + 2 }
const ROWS = gridRowsForBounds(SCALE, VIEW.min, VIEW.max)

/** The stage's mapping, as it always was: 34 px above the view, 78 under. */
const stageY = (midi: number, h: number): number =>
  h - 78 - ((midi - VIEW.min) / (VIEW.max - VIEW.min)) * (h - 34 - 78)

const A3 = 57
const A5 = 81
const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)
/** Half a second held on one note: the head of the line sits on it. */
const held = (midi: number): PitchSample[] => [
  { time: 0, freq: hz(midi), cents: 0 },
  { time: 0.5, freq: hz(midi), cents: 0 },
]

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
/** What the detector says of a voice at `midi`, a part of a semitone and all. */
const heard = (midi: number): PitchResult => {
  const nearest = Math.round(midi)
  return {
    frequency: hz(midi),
    noteName: NAMES[nearest % 12],
    octave: Math.floor(nearest / 12) - 1,
  } as PitchResult
}

/** A 2D context that keeps where the heads and the row labels went. */
function recordingContext() {
  const heads: number[] = []
  const labels: number[] = []
  /** Every note name written, where: the rows' and the live marker's. */
  const names: { text: string; x: number; y: number }[] = []
  /** The live marker's dot, at the left edge: radius 5.5. */
  const dots: { x: number; y: number }[] = []
  const known: Record<string | symbol, unknown> = {
    arc: (x: number, y: number, r: number) => {
      // The head's core: radius 5 (its halo is 12, its pip 2).
      if (r === 5) heads.push(y)
      if (r === 5.5) dots.push({ x, y })
    },
    fillText: (text: string, x: number, y: number) => {
      if (!/^[A-G][#b]?\d$/u.test(text)) return
      labels.push(y)
      names.push({ text, x, y })
    },
    measureText: () => ({ width: 10 }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    getLineDash: () => [],
  }
  const ctx = new Proxy(known, {
    get: (target, key) =>
      key in target ? target[key] : key === 'then' ? undefined : () => {},
    set: (target, key, value) => {
      target[key] = value
      return true
    },
  })
  return { ctx, heads, labels, names, dots }
}

let height = 0
let drawn = recordingContext()

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => {})
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(750)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(
    () => height,
  )
  drawn = recordingContext()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((
    id: string,
  ) =>
    id === '2d'
      ? (drawn.ctx as unknown as CanvasRenderingContext2D)
      : null) as typeof HTMLCanvasElement.prototype.getContext)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** The canvas as the Sing room builds it, `h` px tall; `room` off is the stage. */
function mount(h: number, room = true, pinned?: MidiWindow | null) {
  height = h
  const [history, setHistory] = createSignal<PitchSample[]>(held(A3))
  const [view, setView] = createSignal<MidiWindow | null>(pinned ?? null)
  const [live, setLive] = createSignal<PitchResult | null>(null)
  const rendered = render(() => (
    <PitchCanvas
      melody={() => []}
      scale={() => SCALE}
      totalBeats={() => 17}
      currentBeat={() => 1}
      pitchHistory={history}
      currentNoteIndex={() => -1}
      isPlaying={() => false}
      isPaused={() => false}
      isScrolling={() => true}
      transparent={() => room}
      traceStyle={() => 'spectrum'}
      targetStyle={() => 'line'}
      viewWindow={pinned === undefined ? undefined : view}
      livePitch={live}
    />
  ))
  /** Where the head of the line is drawn when the voice holds `midi`. */
  const headY = (midi: number): number => {
    drawn.heads.length = 0
    setHistory(held(midi))
    const y = drawn.heads.at(-1)
    if (y === undefined) throw new Error('no head drawn')
    return y
  }
  /** Where the row labels went on the last frame, top to bottom. */
  const labelYs = (): number[] => {
    drawn.labels.length = 0
    setHistory(held(A5))
    return [...drawn.labels].sort((a, b) => a - b)
  }
  /** The names and the live dot of a frame with the voice at `midi`, or silent. */
  const sung = (midi: number | null) => {
    setLive(midi === null ? null : heard(midi))
    drawn.names.length = 0
    drawn.dots.length = 0
    setHistory(held(midi ?? A3))
    return { names: [...drawn.names], dot: drawn.dots.at(-1) }
  }
  return { headY, labelYs, setView, sung, unmount: rendered.unmount }
}

describe('a pitch on a short room canvas (a phone on its side)', () => {
  it('moves over most of its height: two octaves take more than 40% of 117 px', () => {
    const canvas = mount(117)
    const travel = canvas.headY(A3) - canvas.headY(A5)
    expect(travel).toBeGreaterThan(0.4 * 117)
    canvas.unmount()
  })

  it('stays inside the canvas at both ends of the view', () => {
    const canvas = mount(117)
    const top = canvas.headY(VIEW.max)
    const bottom = canvas.headY(VIEW.min)
    // Room above for the top row's label, below for the head's core.
    expect(top).toBeGreaterThanOrEqual(12)
    expect(bottom).toBeLessThanOrEqual(117 - 5)
    canvas.unmount()
  })

  it('labels its rows no closer than 12 px, so none sits on another', () => {
    const canvas = mount(117)
    const ys = canvas.labelYs()
    expect(ys.length).toBeGreaterThanOrEqual(3)
    const gaps = ys.slice(1).map((y, i) => y - ys[i])
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(12)
    canvas.unmount()
  })
})

describe('everywhere else, exactly as before', () => {
  it('upright (511 px), a pitch sits where the stage mapping puts it', () => {
    const canvas = mount(511)
    expect(canvas.headY(A3)).toBeCloseTo(stageY(A3, 511), 6)
    expect(canvas.headY(A5)).toBeCloseTo(stageY(A5, 511), 6)
    canvas.unmount()
  })

  it('upright (511 px), every row keeps its label', () => {
    const canvas = mount(511)
    expect(canvas.labelYs()).toHaveLength(ROWS.length)
    canvas.unmount()
  })

  it('tells the names its rows wrote, for the line that says what they mean', () => {
    const canvas = mount(511)
    canvas.labelYs()
    const drawnOn = document.querySelector('canvas')!
    expect(hasWrittenNote(drawnOn, 'all')).toBe(true)
    expect(hasWrittenNote(drawnOn, 'B')).toBe(true)
    canvas.unmount()
  })

  it('the practice stage keeps its bands however short it is', () => {
    const canvas = mount(117, false)
    expect(canvas.headY(A3)).toBeCloseTo(stageY(A3, 117), 6)
    expect(canvas.headY(A5)).toBeCloseTo(stageY(A5, 117), 6)
    canvas.unmount()
  })
})

describe('the live marker over the scale of a room', () => {
  // The rows' names and the marker share the left edge: a voice on E4 used to
  // put its dot on the scale's "E4" and its own "E4" beside what was left.
  const TENOR = { minMidi: 48, maxMidi: 72 }
  const E4 = 64
  /** The rows that carry a name: C major's, C3 to C5. */
  const NATURALS = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72]
  /** A 10 px row label reaches from 8 px over its baseline down to it. */
  const reaches = (label: { y: number }, dot: { y: number }): boolean =>
    label.y > dot.y - 9 && label.y - 8 < dot.y + 9
  const rowsOnly = (names: { text: string; x: number; y: number }[]) =>
    names.filter((name) => name.x < 20)

  for (const [name, h] of [
    ['upright', 511],
    ['on its side', 117],
  ] as const) {
    it(`${name}: the note sung is named once, beside the dot`, () => {
      const canvas = mount(h, true, TENOR)
      for (const midi of NATURALS) {
        for (const cents of [-45, -20, 0, 20, 45]) {
          const { names, dot } = canvas.sung(midi + cents / 100)
          const said = `${midi} and ${cents} cents`
          expect(dot, said).toBeDefined()
          const note = `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`
          const written = names.filter((name) => name.text === note)
          expect(written, said).toHaveLength(1)
          expect(written[0].x, said).toBeGreaterThan(20)
        }
      }
      canvas.unmount()
    })

    it(`${name}: no row's name lies under the dot, wherever the voice is`, () => {
      const canvas = mount(h, true, TENOR)
      for (let midi = 48; midi <= 72; midi += 0.25) {
        const { names, dot } = canvas.sung(midi)
        const under = rowsOnly(names).filter((row) => reaches(row, dot!))
        expect(under, `voice at ${midi}`).toEqual([])
      }
      canvas.unmount()
    })
  }

  it('the rows clear of it keep their names, and all come back in a silence', () => {
    const canvas = mount(511, true, TENOR)
    const silent = rowsOnly(canvas.sung(null).names).map((row) => row.text)
    expect(silent).toContain('E4')
    const singing = rowsOnly(canvas.sung(E4).names).map((row) => row.text)
    expect(singing).toContain('C4')
    expect(singing).toContain('G4')
    expect(singing.length).toBeGreaterThanOrEqual(silent.length - 2)
    expect(rowsOnly(canvas.sung(null).names).map((row) => row.text)).toEqual(
      silent,
    )
    canvas.unmount()
  })

  it('the practice stage writes its names at the right edge, and keeps them all', () => {
    const canvas = mount(511, false, TENOR)
    const silent = canvas.sung(null).names.filter((name) => name.x > 700)
    const singing = canvas.sung(E4).names.filter((name) => name.x > 700)
    expect(silent.length).toBeGreaterThan(0)
    expect(singing).toEqual(silent)
    canvas.unmount()
  })
})

describe('a pinned view (the Sing room free run)', () => {
  /** The room's mapping upright: 34 px above the view, 78 under, no air. */
  const pinnedY = (midi: number, window: MidiWindow, h: number): number =>
    h -
    78 -
    ((midi - window.minMidi) / (window.maxMidi - window.minMidi)) *
      (h - 34 - 78)
  let now = 1000

  beforeEach(() => {
    now = 1000
    vi.spyOn(performance, 'now').mockImplementation(() => now)
  })

  it('shows exactly its two octaves, the bottom and top rows on the band edges', () => {
    const tenor = { minMidi: 48, maxMidi: 72 }
    const canvas = mount(511, true, tenor)
    expect(canvas.headY(48)).toBeCloseTo(511 - 78, 6)
    expect(canvas.headY(72)).toBeCloseTo(34, 6)
    canvas.unmount()
  })

  it('eases to a new window instead of jumping', () => {
    const from = { minMidi: 48, maxMidi: 72 }
    const to = { minMidi: 55, maxMidi: 79 }
    const canvas = mount(511, true, from)
    expect(canvas.headY(64)).toBeCloseTo(pinnedY(64, from, 511), 6)

    canvas.setView(to)
    // The frame the move starts on is still the old view.
    expect(canvas.headY(64)).toBeCloseTo(pinnedY(64, from, 511), 6)
    now += 120
    const mid = canvas.headY(64)
    expect(mid).toBeGreaterThan(pinnedY(64, from, 511))
    expect(mid).toBeLessThan(pinnedY(64, to, 511))
    now += 1000
    expect(canvas.headY(64)).toBeCloseTo(pinnedY(64, to, 511), 6)
    canvas.unmount()
  })

  it('fits the scale again when the window is taken away', () => {
    const canvas = mount(511, true, { minMidi: 48, maxMidi: 72 })
    canvas.setView(null)
    expect(canvas.headY(A3)).toBeCloseTo(stageY(A3, 511), 6)
    canvas.unmount()
  })
})
