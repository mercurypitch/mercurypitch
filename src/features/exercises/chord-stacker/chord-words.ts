// ============================================================
// Chord Stacker's chords in words, as the page says them
// ============================================================
//
// The chords themselves are in chord-stacker-chords.ts. The history and the
// challenges read that file too, and what it calls a run's chords is stored
// with the run: those words stay English. The names here are the page's own,
// out of the drill's messages, and follow its language.

import { formatPlainList } from '@/lib/i18n/format'
import { CHORD_STACKER } from './chord-stacker.messages'
import type { ChordSet, ChordStackerChord } from './chord-stacker-chords'
import { CHORD_STACKER_CHORDS, chordSetFor, rootLetter, wholeChordSet, } from './chord-stacker-chords'

const SETS: readonly ChordSet[] = ['triads', 'sevenths', 'both']

/** The Chords picker's three chips. */
export const CHORD_SET_OPTIONS = SETS.map((value) => ({
  value,
  get label(): string {
    return CHORD_STACKER.setName(value)
  },
}))

/** A chord's positions by the note in its bass, root position first. */
const POSITIONS = ['root', 'first', 'second', 'third'] as const

/**
 * What a round's chord is called: "C major", and with its position once
 * the run turns chords over, "C major, first inversion" or "C dominant
 * seventh, root position".
 */
export function chordName(
  rootMidi: number,
  chord: ChordStackerChord,
  position: number | null,
): string {
  const name = CHORD_STACKER.chord(chord, { root: rootLetter(rootMidi) })
  return position === null
    ? name
    : CHORD_STACKER.inPosition(POSITIONS[position] ?? 'root', { chord: name })
}

/**
 * The chords a run deals from: a whole set by its name ("Triads"), and a
 * lesson's own few by theirs ("Major and minor triads", "Dominant seventh"),
 * in the order of the drill's table, which a major triad begins.
 */
export function chordsSaid(chords: readonly ChordStackerChord[]): string {
  const set = wholeChordSet(chords)
  if (set !== null) return CHORD_STACKER.set(set)
  const few = formatPlainList(
    CHORD_STACKER_CHORDS.filter((chord) => chords.includes(chord)).map(
      (chord, i) =>
        i === 0 || chord === 'major'
          ? CHORD_STACKER.first(chord)
          : CHORD_STACKER.next(chord),
    ),
  )
  return chordSetFor(chords) === 'triads'
    ? CHORD_STACKER.triads({ chords: few })
    : few
}

/** "Root position" or "With inversions": the run's positions. */
export const positionsSaid = (inversions: boolean): string =>
  CHORD_STACKER.positions(inversions ? 'turned' : 'root')
