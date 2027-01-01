// ============================================================
// The drills' words for a staff, held to the lessons' own English
// ============================================================

import { describe, expect, it } from 'vitest'
import type { Clef, KeySig, Letter, Spelled } from './staff-kit'
import { keyWords, placeWords, wordName } from './staff-kit'
import { noteSaid, placeSaid, signatureSaid } from './staff-words'

const CLEFS: readonly Clef[] = ['treble', 'bass']
const LETTERS: readonly Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B']

/** From eight ledger lines under the staff to eight over it. */
const PLACES = Array.from({ length: 41 }, (_, i) => i - 16)

describe('a staff in words, as the lessons say it', () => {
  it('says where a note sits', () => {
    expect([2, -2, 11].map((place) => placeSaid(place, 'treble'))).toEqual([
      'the second line',
      'one ledger line below',
      'above one ledger line',
    ])
    for (const clef of CLEFS) {
      expect(PLACES.map((place) => placeSaid(place, clef))).toEqual(
        PLACES.map((place) => placeWords(place, clef)),
      )
    }
  })

  it('says a note with its sign', () => {
    const notes: Spelled[] = LETTERS.flatMap((letter) =>
      [-2, -1, 0, 1, 2].map((alter) => ({ letter, alter, octave: 4 })),
    )
    expect(notes.slice(0, 5).map(noteSaid)).toEqual([
      'C double flat',
      'C flat',
      'C',
      'C sharp',
      'C double sharp',
    ])
    expect(notes.map(noteSaid)).toEqual(
      notes.map((note) => wordName(note, { octave: false })),
    )
  })

  it('says a key signature, begun inside a sentence', () => {
    const keys: KeySig[] = (['sharp', 'flat'] as const).flatMap((sign) =>
      Array.from({ length: 8 }, (_, count) => ({ sign, count })),
    )
    expect(signatureSaid({ sign: 'flat', count: 3 })).toBe(
      'key signature: three flats, B flat, E flat and A flat',
    )
    // The lessons begin a line with it, in a capital.
    const inSentence = (words: string): string =>
      words.replace(/^[A-Z]/u, (first) => first.toLowerCase())
    expect(keys.map(signatureSaid)).toEqual(
      keys.map((key) => inSentence(keyWords(key))),
    )
  })
})
