// ============================================================
// The card's piano: where notes stand, and labels that never collide
// ============================================================

import { describe, expect, it } from 'vitest'
import { VOICE_TYPE_BANDS } from '@/lib/mirror/legend-catalog'
import type { NoteSpan } from './card-keys'
import { bandLabelY, KEYS_BOTTOM, KEYS_TOP, linePitch, lineReaches, notesInCommon, noteY, WHITE_KEYS, } from './card-keys'

describe('a note on the piano', () => {
  it('stands higher the higher it is, black keys between their neighbours', () => {
    for (let midi = 37; midi <= 96; midi++) {
      expect(noteY(midi)).toBeLessThan(noteY(midi - 1))
    }
    expect(noteY(61)).toBeCloseTo((noteY(60) + noteY(62)) / 2, 6)
  })

  it('stays on the keys for a voice beyond them', () => {
    expect(noteY(20)).toBe(noteY(36))
    expect(noteY(110)).toBe(noteY(96))
    expect(noteY(36)).toBeLessThan(KEYS_BOTTOM)
    expect(noteY(96)).toBeGreaterThan(KEYS_TOP)
    expect(WHITE_KEYS).toHaveLength(36)
  })
})

describe('the golden line', () => {
  const range = { low: 47, high: 71 }

  it('starts on the lowest note, reaches the highest and never leaves the range', () => {
    expect(linePitch(range, 0)).toBe(47)
    expect(linePitch(range, 0.62)).toBe(71)
    for (let u = 0; u <= 1; u += 0.002) {
      expect(linePitch(range, u)).toBeGreaterThanOrEqual(47)
      expect(linePitch(range, u)).toBeLessThanOrEqual(71)
    }
  })

  it('lights the keys one after the other on its way up', () => {
    let last = 0
    for (let midi = 47; midi <= 71; midi++) {
      const at = lineReaches(range, midi)
      expect(at).toBeGreaterThanOrEqual(last)
      last = at
    }
    expect(last).toBeLessThanOrEqual(0.62)
  })
})

describe('notes in common', () => {
  it.each([
    [{ low: 47, high: 71 }, { low: 48, high: 72 }, 24],
    [{ low: 40, high: 50 }, { low: 50, high: 60 }, 1],
    [{ low: 40, high: 49 }, { low: 50, high: 60 }, 0],
    [{ low: 30, high: 90 }, { low: 48, high: 72 }, 25],
  ])('of %o and %o are %i, both ends counted', (a, b, count) => {
    expect(notesInCommon(a, b)).toBe(count)
    expect(notesInCommon(b, a)).toBe(count)
  })
})

describe('the voice type’s name', () => {
  const ranges: NoteSpan[] = []
  for (let low = 36; low <= 66; low++) {
    for (let high = low + 7; high <= 92; high++) ranges.push({ low, high })
  }

  it.each(VOICE_TYPE_BANDS.map((band) => [band.id, band] as const))(
    'for a %s keeps off the two notes written beside it, whatever the range',
    (_id, found) => {
      const band = { low: found.lowMidi, high: found.highMidi }
      for (const range of ranges) {
        if (notesInCommon(range, band) < 5) continue
        const label = bandLabelY(range, band)
        const notes = [noteY(range.high) + 18, noteY(range.low) + 18]
        // Two notes a fifth apart leave one column less room than three lines.
        const near = Math.min(...notes.map((y) => Math.abs(y - label)))
        expect(near, JSON.stringify(range)).toBeGreaterThanOrEqual(50)
        expect(label).toBeGreaterThan(50)
      }
    },
  )
})
