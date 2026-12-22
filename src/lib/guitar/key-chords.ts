// ============================================================
// The chords of a key: the triads its scale holds
// ============================================================

import { KEY_OFFSETS, NOTE_NAMES, SCALE_DEFINITIONS } from '@/lib/scale-data'
import type { NeckChord } from './chord-utils'
import { CHORD_TYPES } from './chord-utils'

/** The kinds of triad, in the order a degree is asked for them. */
const TRIADS = ['maj', 'min', 'dim', 'aug'] as const

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

/** Which of the seven degrees a note is, by its semitones over the key, in a
 *  scale that leaves some of them out: a major pentatonic's fifth note is VI. */
const DEGREE_AT = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]

/** A triad of a key, with its degree and its root's name. */
export interface KeyChord extends NeckChord {
  readonly quality: (typeof TRIADS)[number]
  readonly degree: string
  readonly root: string
}

/**
 * The triads whose three notes are all in the key's scale, from its first
 * degree up. A degree without one is left out, as three of a pentatonic's
 * five are, and the chromatic scale, which has no degrees to name, has none.
 */
export function keyChords(key: string, scale: string): KeyChord[] {
  const tonic = KEY_OFFSETS[key]
  // A scale's last entry is its octave: the key's own note again.
  const steps = SCALE_DEFINITIONS[scale]?.degrees.filter((step) => step < 12)
  if (tonic === undefined || steps === undefined || steps.length > 7) return []

  return steps.flatMap((step, index) => {
    const quality = TRIADS.find((kind) =>
      CHORD_TYPES[kind].degrees.every((interval) =>
        steps.includes((step + interval) % 12),
      ),
    )
    if (quality === undefined) return []
    const root = (tonic + step) % 12
    return [
      {
        quality,
        rootMidi: 60 + root,
        degree: NUMERALS[steps.length === 7 ? index : DEGREE_AT[step]],
        root: NOTE_NAMES[root],
      },
    ]
  })
}
