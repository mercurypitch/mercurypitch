// What rings stays on the line until it ends, and says what became of it.
import { describe, expect, it, vi } from 'vitest'
import type { GuitarNote } from '@/lib/guitar/guitar-synth'
import { buildTabScene } from '../build-tab-scene'
import type { TabStroke } from '../struck-notes'
import { CLEAR_DISPLAY } from '../TabRenderer'
import { Canvas2dTabRenderer } from './Canvas2dTabRenderer'

const note = (id: string, over: Partial<GuitarNote>): GuitarNote => ({
  id,
  midi: 64,
  noteName: 'E4',
  stringIndex: 0,
  fret: 7,
  startBeat: 2,
  duration: 4,
  targetFreq: 329.63,
  ...over,
})

const STRING = '#58a6ff'

interface Written {
  readonly fret: string
  readonly alpha: number
}

/** One frame at `beat`: the numbers in the order they were written. */
function frame(
  notes: GuitarNote[],
  beat: number,
  strokeOf?: (id: string) => TabStroke | undefined,
) {
  const written: Written[] = []
  const alphas: number[] = []
  // Shapes filled in the string's own colour, and lines drawn.
  const seen = { fills: 0, lines: 0 }
  const kept: Record<PropertyKey, unknown> = {
    globalAlpha: 1,
    save: () => alphas.push(kept.globalAlpha as number),
    restore: () => (kept.globalAlpha = alphas.pop() ?? 1),
    fill: () => {
      if (kept.fillStyle === STRING) seen.fills += 1
    },
    lineTo: () => (seen.lines += 1),
    fillText: (fret: string) => {
      if (/^\d+$/.test(fret))
        written.push({ fret, alpha: kept.globalAlpha as number })
    },
    measureText: () => ({ width: 6 }),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
  }
  const context = new Proxy(kept, {
    get: (own, name) => (name in own ? own[name] : vi.fn()),
  })
  const renderer = new Canvas2dTabRenderer()
  renderer.mount({
    clientHeight: 260,
    clientWidth: 852,
    getContext: () => context,
    height: 0,
    width: 0,
  } as unknown as HTMLCanvasElement)
  renderer.resize(852, 260, 1)
  renderer.render(
    buildTabScene({
      notes,
      playheadBeat: beat,
      visibleBeatWindow: 8,
      recordingHistory: false,
      showNoteLabels: false,
      showFretboard: true,
      display: CLEAR_DISPLAY,
      presentation: 'string-highway',
      strokeOf,
    }),
  )
  expect(alphas).toEqual([])
  return { written, ...seen }
}

const open = (): undefined => undefined

describe('a struck note, for a host that says what became of it', () => {
  it('keeps its number until it ends, then fades', () => {
    const at = (beat: number) => frame([note('held', {})], beat, open).written
    for (const beat of [2.1, 2.5, 4, 5.95])
      expect(at(beat)).toEqual([{ fret: '7', alpha: 1 }])
    expect(at(6.15)[0]!.alpha).toBeCloseTo(0.5)
    expect(at(6.35)).toEqual([])
  })

  it('lies beneath the next stroke on its string, and goes with it', () => {
    // The file writes a note that would ring over the next two.
    const notes = [
      note('long', { duration: 6 }),
      note('next', { startBeat: 3, fret: 9, duration: 0.25 }),
      note('after', { startBeat: 3.25, fret: 11, duration: 0.25 }),
    ]
    const frets = (beat: number) =>
      frame(notes, beat, open).written.map(({ fret }) => fret)
    expect(frets(2.9)).toEqual(['7', '11', '9'])
    expect(frets(3.1)).toEqual(['9', '11'])
    expect(frets(3.4)).toEqual(['11'])
  })

  it('stays on every string of a chord', () => {
    const chord = [0, 1, 2, 3].map((stringIndex) =>
      note(`c${stringIndex}`, { stringIndex, fret: stringIndex + 1 }),
    )
    expect(
      frame(chord, 4, open)
        .written.map(({ fret }) => fret)
        .sort(),
    ).toEqual(['1', '2', '3', '4'])
  })

  it('is filled and ticked where it landed, an empty box where it was missed', () => {
    const as = (mark?: TabStroke) => frame([note('held', {})], 4, () => mark)
    const [still, landed, missed] = [as(), as('landed'), as('missed')]
    expect(landed.fills).toBe(still.fills)
    // The tick is two lines more.
    expect(landed.lines).toBe(still.lines + 2)
    expect(missed.fills).toBe(still.fills - 1)
    expect(missed.lines).toBe(still.lines)
    expect(missed.written).toHaveLength(1)
  })

  it('fades as it passes the line where no host says so', () => {
    expect(frame([note('held', {})], 4).fills).toBe(0)
    expect(frame([note('held', {})], 4, open).fills).toBe(1)
  })
})
