// ============================================================
// ZenPitchRibbon tests — the band follows the notes on any screen
// ============================================================
//
// The ribbon eases its band of pitch toward the notes in view. The ease was
// a tenth per frame scaled by the tier's frame cap, and an uncapped device's
// cap is Infinity, so on a capable phone it was nothing: the band stayed at
// 55 to 79 for good, and a low voice's notes all sat on its bottom edge.
// Drawn here on a canvas that records where each note's pill goes, with the
// frames run by hand, on a device set to full quality (uncapped).
//
// The dot is checked the same way: where it is drawn, and where the line it
// belongs to ends, all through a song.

import { render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RibbonNote } from '@/features/stem-mixer/zen-pitch-ribbon'
import { setPerformanceMode } from '@/lib/device-tier'
import type { DetectedPitch } from '@/lib/pitch-detector'
import { DOT_GLIDE_SEC, DOT_HOLD_SEC } from '@/lib/singer-dot'
import { ZenPitchRibbon } from './ZenPitchRibbon'

/** A canvas that records the top of every pill, the line's end and the dot. */
function pillCanvas() {
  const pills: number[] = []
  const lineEnds: { x: number; y: number }[] = []
  const dots: { x: number; y: number }[] = []
  const noop = (): void => undefined
  const ctx = new Proxy(
    {
      roundRect: (_x: number, y: number) => pills.push(y),
      lineTo: (x: number, y: number) => lineEnds.push({ x, y }),
      arc: (x: number, y: number) => dots.push({ x, y }),
    },
    {
      get: (target, key) =>
        key in target ? target[key as keyof typeof target] : noop,
      set: () => true,
    },
  )
  return { ctx, pills, lineEnds, dots }
}

let frames: FrameRequestCallback[] = []
let canvas = pillCanvas()

beforeEach(() => {
  frames = []
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
    frames.push(run)
    return frames.length
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(360)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(56)
  canvas = pillCanvas()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((
    id: string,
  ) =>
    id === '2d'
      ? (canvas.ctx as unknown as CanvasRenderingContext2D)
      : null) as typeof HTMLCanvasElement.prototype.getContext)
  setPerformanceMode('high')
})

afterEach(() => {
  setPerformanceMode('auto')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Runs the next animation frame at `ms`. */
function frameAt(ms: number): void {
  const run = frames.shift()
  if (run === undefined) throw new Error('no frame asked for')
  run(ms)
}

describe('the ribbon’s band', () => {
  it('fits a low voice’s notes on an uncapped screen, a higher note drawn higher', async () => {
    render(() => (
      <ZenPitchRibbon
        playing={() => true}
        elapsed={() => 1}
        notes={() => [
          { startBeat: 0, endBeat: 2, midi: 48 },
          { startBeat: 2, endBeat: 4, midi: 52 },
        ]}
        micPitch={() => null}
      />
    ))
    await Promise.resolve()

    frameAt(1000)
    frameAt(1016.7)

    // The last frame's two pills: C3, then E3 above it.
    const [c3, e3] = canvas.pills.slice(-2)
    expect(e3).toBeLessThan(c3 - 10)
  })
})

describe('the singer’s dot', () => {
  // A leap of ten semitones, a rest of three seconds, and the next phrase low.
  const NOTES: RibbonNote[] = [
    { startBeat: 1, endBeat: 2, midi: 57 },
    { startBeat: 2, endBeat: 3, midi: 67 },
    { startBeat: 6, endBeat: 7, midi: 55 },
  ]
  const frequencyOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

  /**
   * Plays the song a sixtieth of a second at a time, `midiAt` sung to it. Its
   * clock may be off: it says `clock(sec)`. It may be another song: `notes`.
   */
  async function play(
    midiAt: (sec: number) => number | null,
    until: number,
    look: (sec: number) => void,
    {
      clock = (sec: number): number => sec,
      notes = NOTES,
    }: { clock?: (sec: number) => number; notes?: RibbonNote[] } = {},
  ): Promise<void> {
    let sec = 0
    render(() => (
      <ZenPitchRibbon
        playing={() => true}
        elapsed={() => clock(sec)}
        notes={() => notes}
        micPitch={() => {
          const midi = midiAt(sec)
          return midi === null
            ? null
            : ({ frequency: frequencyOf(midi) } as DetectedPitch)
        }}
      />
    ))
    await Promise.resolve()
    for (; sec < until; sec += 1 / 60) {
      canvas.pills.length = canvas.lineEnds.length = canvas.dots.length = 0
      frameAt(1000 + sec * 1000)
      look(sec)
    }
  }

  /** The middle of each note's pill, by the order they are drawn in. */
  const pillAt = (index: number): number => canvas.pills[index] + 2.5
  const dot = () => canvas.dots[canvas.dots.length - 1]

  it.each([
    ['in tune', 0.1],
    ['an octave below the record', -11.9],
    ['a little flat', -0.8],
  ])(
    'is the end of their line all through, past a note’s end as on it: %s',
    async (_, off) => {
      let before: number | null = null
      let looked = 0
      const sungAt = (sec: number): number | null => {
        // Each phrase held a fifth of a second too long.
        if (sec < 1 || sec > 7.2 || (sec > 3.2 && sec < 6)) return null
        return (sec < 2 ? 57 : sec < 6 ? 67 : 55) + off
      }

      await play(sungAt, 8, (sec) => {
        if (sungAt(sec) === null) return (before = null)
        // The marker's own line is the first; the newest piece of theirs the last.
        const end = canvas.lineEnds[canvas.lineEnds.length - 1]
        if (canvas.lineEnds.length > 1) {
          looked += 1
          expect(Math.abs(dot().y - end.y)).toBeLessThanOrEqual(0.5)
          expect(Math.abs(dot().x - end.x)).toBeLessThanOrEqual(0.5)
        }
        // From one picture to the next it moves, but for the song's own leap.
        if (before !== null && Math.abs(sec - 2) > 0.02)
          expect(Math.abs(dot().y - before)).toBeLessThan(6)
        before = dot().y
      })
      expect(looked).toBeGreaterThan(150)
    },
  )

  it('waits at the height of the next note, before the song and in a rest', async () => {
    const settled = 3 + DOT_HOLD_SEC + DOT_GLIDE_SEC + 0.05

    await play(
      (sec) => (sec >= 1 && sec < 3 ? (sec < 2 ? 57 : 67) : null),
      6,
      (sec) => {
        if (sec < 0.9) expect(Math.abs(dot().y - pillAt(0))).toBeLessThan(0.5)
        // The last pill is the next phrase's note.
        if (sec > settled && sec < 5.9)
          expect(
            Math.abs(dot().y - pillAt(canvas.pills.length - 1)),
          ).toBeLessThan(0.5)
      },
    )
  })

  it('stays a moment where the voice stopped, then goes to the next note without a leap', async () => {
    const heights: [sec: number, y: number][] = []

    await play(
      (sec) => (sec >= 1 && sec < 3 ? (sec < 2 ? 57 : 67) : null),
      4,
      (sec) => heights.push([sec, dot().y]),
    )

    const at = (wanted: number): number =>
      heights.find(([sec]) => sec >= wanted)![1]
    const way = Math.abs(at(3.9) - at(2.9))
    expect(way).toBeGreaterThan(20)
    expect(Math.abs(at(3 + DOT_HOLD_SEC - 0.03) - at(2.9))).toBeLessThan(2)
    for (const [sec, y] of heights) {
      if (sec > 3) expect(Math.abs(y - at(sec - 1 / 60))).toBeLessThan(way / 4)
    }
  })

  it('keeps a held voice in its octave when the heard clock steps back a little', async () => {
    // An octave below the record, held a second and a half past the phrase,
    // and the clock goes back by 20 ms in the middle of that.
    let held: number | null = null
    await play(
      (sec) => (sec >= 1 && sec < 4.5 ? (sec < 2 ? 45 : 55) : null),
      4.4,
      (sec) => {
        if (sec > 3.6 && held === null) held = dot().y
        if (held !== null) expect(Math.abs(dot().y - held)).toBeLessThan(8)
      },
      { clock: (sec) => (sec > 3.8 ? sec - 0.02 - 1 / 60 : sec) },
    )
    expect(held).not.toBeNull()
  })

  it('begins by the note to come after a rest, not in the octave sung before it', async () => {
    const notes: RibbonNote[] = [
      { startBeat: 1, endBeat: 2, midi: 76 },
      { startBeat: 3, endBeat: 4, midi: 62 },
    ]
    const heights: [sec: number, y: number][] = []
    // A hum half a semitone above the next note, half a second before it.
    const sungAt = (sec: number): number | null =>
      sec >= 1 && sec < 2
        ? 76
        : sec >= 2.5 && sec < 3.5
          ? sec < 3
            ? 62.5
            : 62
          : null

    await play(sungAt, 3.5, (sec) => heights.push([sec, dot().y]), { notes })

    const at = (wanted: number): number =>
      heights.find(([sec]) => sec >= wanted)![1]
    expect(at(2.9)).toBeLessThan(at(3.2))
    expect(at(3.2) - at(2.9)).toBeLessThan(6)
  })

  it('goes through a note shorter than its way without a leap', async () => {
    const notes: RibbonNote[] = [
      { startBeat: 3, endBeat: 4, midi: 62 },
      { startBeat: 4, endBeat: 4.06, midi: 72 },
      { startBeat: 4.1, endBeat: 5, midi: 62 },
    ]
    const heights: number[] = []

    await play(
      () => null,
      4.6,
      (sec) => {
        if (sec > 3.9) heights.push(dot().y)
      },
      { notes },
    )

    const way = Math.max(...heights) - Math.min(...heights)
    expect(way).toBeGreaterThan(8)
    heights.slice(1).forEach((y, index) => {
      expect(Math.abs(y - heights[index])).toBeLessThan(way * 0.45)
    })
  })
})
