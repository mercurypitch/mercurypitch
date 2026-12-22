// ============================================================
// The chords of a key, scale by scale
// ============================================================

import { describe, expect, it } from 'vitest'
import { KEY_OFFSETS, SCALE_DEFINITIONS } from '@/lib/scale-data'
import { CHORD_TYPES } from './chord-utils'
import { keyChords } from './key-chords'

/** A key's chords as the list over the neck reads: "II D min". */
const read = (key: string, scale: string): string[] =>
  keyChords(key, scale).map(
    (chord) => `${chord.degree} ${chord.root} ${chord.quality}`,
  )

describe('the chords of a key', () => {
  it('gives a major key its seven, the last one diminished', () => {
    expect(read('C', 'major')).toEqual([
      'I C maj',
      'II D min',
      'III E min',
      'IV F maj',
      'V G maj',
      'VI A min',
      'VII B dim',
    ])
  })

  it('gives harmonic minor its major sixth and its augmented third', () => {
    expect(read('A', 'harmonic-minor')).toEqual([
      'I A min',
      'II B dim',
      'III C aug',
      'IV D min',
      'V E maj',
      'VI F maj',
      'VII G# dim',
    ])
  })

  it('leaves out a degree whose triad the scale does not hold', () => {
    expect([
      read('C', 'pentatonic-major'),
      read('A', 'pentatonic-minor'),
      read('A', 'blues'),
      read('C', 'chromatic'),
      read('C', 'no-such-scale'),
    ]).toEqual([
      ['I C maj', 'VI A min'],
      ['I A min', 'III C maj'],
      ['I A min', 'III C maj'],
      [],
      [],
    ])
  })

  it('never names a chord with a note from outside its scale', () => {
    const outside = Object.keys(SCALE_DEFINITIONS).flatMap((scale) =>
      ['C', 'F#', 'A#'].flatMap((key) => {
        const notes = SCALE_DEFINITIONS[scale].degrees.map(
          (step) => (KEY_OFFSETS[key] + step) % 12,
        )
        return keyChords(key, scale)
          .filter((chord) =>
            CHORD_TYPES[chord.quality].degrees.some(
              (step) => !notes.includes((chord.rootMidi + step) % 12),
            ),
          )
          .map((chord) => `${key} ${scale}: ${chord.degree}`)
      }),
    )

    expect(outside).toEqual([])
  })

  it('roots each chord on the note it is named after', () => {
    expect(
      keyChords('G', 'major').map(({ root, rootMidi }) => [root, rootMidi]),
    ).toEqual([
      ['G', 67],
      ['A', 69],
      ['B', 71],
      ['C', 60],
      ['D', 62],
      ['E', 64],
      ['F#', 66],
    ])
  })
})
