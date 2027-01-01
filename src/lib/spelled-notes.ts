// ============================================================
// Notes by the name a singer reads them by
// ============================================================
//
// note-utils names every black key by its sharp. That does for a note alone,
// and not for two in an interval: a fourth above F is B flat, and "A♯" there
// reads as a third. A note of a key has its name from the key. Both give the
// name for the screen, with the sharp and flat signs; where a name is
// stored, parsed or compared it stays note-utils' own.

import { keySpelling } from './key-names'
import { midiToNoteName } from './note-utils'

const LETTERS = 'CDEFGAB'
const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']

/** Letters from an interval's low note to its high one, by its semitones
 *  within an octave; the tritone as a fourth. */
const LETTERS_APART = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6] as const

const pitchClass = (midi: number): number => ((midi % 12) + 12) % 12

/** Both notes of an interval. Sharps, unless only flats put their letters as
 *  far apart as the interval is. */
export function nameInterval(
  from: number,
  to: number,
): { from: string; to: string } {
  const low = Math.min(from, to)
  const high = Math.max(from, to)
  const fits = (names: readonly string[]): boolean => {
    const letter = (midi: number): number =>
      LETTERS.indexOf(names[pitchClass(midi)][0])
    return (
      (letter(high) - letter(low) + 7) % 7 === LETTERS_APART[(high - low) % 12]
    )
  }
  const names = !fits(SHARPS) && fits(FLATS) ? FLATS : SHARPS
  const name = (midi: number): string =>
    `${names[pitchClass(midi)]}${Math.floor(midi / 12) - 1}`
  return { from: name(from), to: name(to) }
}

/** A note as the major key on `tonic` writes it. */
export function nameInMajor(midi: number, tonic: number): string {
  const { letter, alter } = keySpelling(midiToNoteName(tonic), 'major')[
    pitchClass(midi)
  ]
  const sign = (alter < 0 ? '♭' : '♯').repeat(Math.abs(alter))
  return `${letter}${sign}${Math.floor((midi - alter) / 12) - 1}`
}
