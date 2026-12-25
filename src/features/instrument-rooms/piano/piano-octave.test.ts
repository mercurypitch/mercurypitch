// The octave on the screen: where it starts, and when it may move.
import { describe, expect, it } from 'vitest'
import type { ScoreNote } from '../run/room-score'
import { firstFrom } from '../run/room-score'
import { bestStart, keysFrom, restsAt, spanFor } from './piano-octave'

const note = (midi: number, startBeat: number, duration = 1): ScoreNote =>
  ({ id: `${midi}@${startBeat}`, midi, startBeat, duration }) as ScoreNote

describe('the keys on the screen', () => {
  it('are two octaves to watch, one to play, and twice that on a tablet', () => {
    expect(spanFor(false, 393)).toBe(24)
    expect(spanFor(true, 393)).toBe(12)
    expect(spanFor(false, 820)).toBe(48)
    expect(spanFor(true, 820)).toBe(24)
  })

  it('stay on the piano', () => {
    expect(keysFrom(0, 12)).toEqual({ startMidi: 24, endMidi: 36 })
    expect(keysFrom(120, 12)).toEqual({ startMidi: 96, endMidi: 108 })
    expect(keysFrom(120, 24)).toEqual({ startMidi: 84, endMidi: 108 })
  })

  it('start where the most of the next notes lie', () => {
    const notes = [note(74, 0), note(76, 1), note(79, 2), note(60, 3)]
    expect(bestStart(notes, 0, 12, 48)).toBe(72)
  })

  it('stay where they are when another octave is no better', () => {
    // C5 is the last key of one octave and the first of the next.
    const notes = [note(72, 0), note(72, 1)]
    expect(bestStart(notes, 0, 12, 60)).toBe(60)
    expect(bestStart(notes, 0, 12, 72)).toBe(72)
  })

  it('look past a long rest to the notes that follow it', () => {
    const notes = [note(50, 0), note(86, 40), note(88, 41)]
    expect(bestStart(notes, 2, 12, 48)).toBe(84)
  })
})

describe('a rest', () => {
  const notes = [note(60, 0, 2), note(62, 6)]
  it('is where nothing sounds and nothing comes for a beat', () => {
    expect(restsAt(notes, 1)).toBe(false)
    expect(restsAt(notes, 3)).toBe(true)
    expect(restsAt(notes, 5.5)).toBe(false)
    expect(restsAt(notes, 8)).toBe(true)
  })
  it('finds its place among the notes', () => {
    expect(firstFrom(notes, 0)).toBe(0)
    expect(firstFrom(notes, 0.5)).toBe(1)
    expect(firstFrom(notes, 7)).toBe(2)
  })
})
