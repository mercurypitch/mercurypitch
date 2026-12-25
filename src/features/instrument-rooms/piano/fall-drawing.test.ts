// Where a note stands in the picture, and that its mark is a shape.
import { describe, expect, it } from 'vitest'
import type { ScoreNote } from '../run/room-score'
import type { NoteMark } from '../run/run-ledger'
import { drawFall } from './fall-drawing'

const OCTAVE = { startMidi: 60, endMidi: 72 }

/** A canvas that writes down what was drawn on it. */
function paper() {
  const calls: { what: string; at: number[] }[] = []
  const note =
    (what: string) =>
    (...at: number[]) =>
      void calls.push({ what, at })
  const context = {
    clearRect: note('clear'),
    beginPath: () => {},
    moveTo: note('move'),
    lineTo: note('to'),
    stroke: note('stroke'),
    fill: note('fill'),
    fillRect: note('beside'),
    roundRect: note('note'),
  }
  return { calls, context: context as unknown as CanvasRenderingContext2D }
}

const one = (midi: number, startBeat: number, duration = 1): ScoreNote =>
  ({ id: 'n', trackId: 't', midi, startBeat, duration }) as ScoreNote

function draw(note: ScoreNote, beat: number, mark?: NoteMark) {
  const { calls, context } = paper()
  drawFall(context, 800, 402, {
    notes: [note],
    beat,
    keys: OCTAVE,
    beatsAhead: 8,
    markOf: () => mark,
    isLeft: () => false,
  })
  const from = calls.findIndex(({ what }) => what === 'note')
  return {
    box: calls[from]?.at,
    after: calls.slice(from + 1).map(({ what }) => what),
    beside: calls.find(({ what }) => what === 'beside')?.at,
  }
}

describe('a falling note', () => {
  it('stands over its key, as tall as it is long', () => {
    // Eight white keys of 100, 50 to a beat: E is the third.
    const { box } = draw(one(64, 4, 2), 0)
    expect(box![0]! + box![2]! / 2).toBeCloseTo(250)
    expect(box![1]).toBeCloseTo(100)
    expect(box![3]).toBeCloseTo(100)
  })

  it('reaches the line on its beat and is gone when it ends', () => {
    const { box } = draw(one(64, 4), 4)
    expect(box![1]! + box![3]!).toBeCloseTo(400)
    expect(draw(one(64, 4), 5).box).toBeUndefined()
    expect(draw(one(64, 9), 0).box).toBeUndefined()
  })

  it('is filled, and gets a tick where it landed', () => {
    expect(draw(one(64, 4), 4).after).toEqual(['fill'])
    expect(draw(one(64, 4), 4, 'landed').after).toEqual([
      'fill',
      'move',
      'to',
      'to',
      'stroke',
    ])
  })

  it('is an empty outline where it was missed', () => {
    expect(draw(one(64, 4), 4.5, 'missed').after).toEqual(['stroke'])
  })

  it('is a mark at the side when its key is not on the screen', () => {
    expect(draw(one(50, 4), 0).beside![0]).toBe(0)
    expect(draw(one(80, 4), 0).beside![0]).toBe(796)
  })
})
