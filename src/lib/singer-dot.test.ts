// ============================================================
// Singer dot tests — the height it waits at, and the way there
// ============================================================

import { describe, expect, it } from 'vitest'
import { DOT_GLIDE_SEC, glided, nearestOctave, waitingMidi, } from '@/lib/singer-dot'

describe('the octave a voice is drawn in', () => {
  it('is the nearest one, and leaves the pitch class alone', () => {
    expect(nearestOctave(75, 63)).toBe(63)
    expect(nearestOctave(39.5, 63)).toBe(63.5)
    expect(nearestOctave(60.3, 60)).toBe(60.3)
  })
})

describe('the way from one height to the next', () => {
  it('sets off and arrives softly, and stays there', () => {
    expect(glided(-1)).toBe(0)
    expect(glided(0)).toBe(0)
    expect(glided(DOT_GLIDE_SEC / 2)).toBeCloseTo(0.5, 9)
    expect(glided(DOT_GLIDE_SEC)).toBe(1)
    expect(glided(Infinity)).toBe(1)
    expect(glided(DOT_GLIDE_SEC * 0.1)).toBeLessThan(0.05)
  })

  it('arrives in the time there is, and takes no longer where there is more', () => {
    expect(glided(0.1, 0.1)).toBe(1)
    expect(glided(0.05, 0.1)).toBeCloseTo(0.5, 9)
    expect(glided(DOT_GLIDE_SEC, 9)).toBe(1)
  })
})

describe('where the dot waits', () => {
  const over = { end: 10, midi: 67 }
  const next = { seen: 12, end: 20, midi: 55 }

  it('is the first note’s height before the song, and the last one’s after it', () => {
    expect(waitingMidi({ over: null, next }, 0)).toBe(55)
    expect(waitingMidi({ over, next: null }, 99)).toBe(67)
    expect(waitingMidi({ over: null, next: null }, 5)).toBeNull()
  })

  it('stays by the last note until the next can be seen, then goes there', () => {
    expect(waitingMidi({ over, next }, 11.9)).toBe(67)
    expect(waitingMidi({ over, next }, 12 + DOT_GLIDE_SEC / 2)).toBeCloseTo(
      61,
      9,
    )
    expect(waitingMidi({ over, next }, 12 + DOT_GLIDE_SEC)).toBe(55)
  })

  it('goes at once where the next is in view as the last one ends', () => {
    const near = { seen: 4, end: 11, midi: 55 }

    expect(waitingMidi({ over, next: near }, 10)).toBe(67)
    expect(waitingMidi({ over, next: near }, 10 + DOT_GLIDE_SEC)).toBe(55)
  })

  it('has reached a note by its end, however short it is', () => {
    const short = { seen: 4, end: 10.08, midi: 55 }

    expect(waitingMidi({ over, next: short }, 10.04)).toBeCloseTo(61, 9)
    expect(waitingMidi({ over, next: short }, 10.0799)).toBeCloseTo(55, 2)
  })
})
