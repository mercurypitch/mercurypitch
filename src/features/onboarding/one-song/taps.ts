// ============================================================
// One song: what a tap or a strum plays (pure)
// ============================================================
//
// The visitor cannot play a wrong thing for long: a tap takes the note of the
// melody that is nearest in time, a strum the chord that sounds. Each note is
// taken once as it goes by, so tapping fast does not play one note ten times.

import type { ShotName } from './song'
import { chordAt, CHORDS, NOTES, until, wrap } from './song'

/** How far from a tap its note may be: on a key a little, elsewhere any. */
const KEY_REACH_SEC = 0.6
const ANY_REACH_SEC = 9
/** A note further in the past than this is over. */
const PAST_SEC = 0.3

/**
 * The note of the melody a tap plays, as its index, or null. `midi` is the
 * key that was hit, or null for a tap above the keys.
 */
export function noteForTap(
  clock: number,
  played: readonly number[],
  midi: number | null,
): number | null {
  const now = wrap(clock)
  let found: number | null = null
  let least = midi === null ? ANY_REACH_SEC : KEY_REACH_SEC
  for (const note of NOTES) {
    if (midi !== null && note.midi !== midi) continue
    const ahead = until(note.at, now)
    // Just played, and not come round again yet.
    if (clock - played[note.index] < Math.max(PAST_SEC, ahead + 0.35)) continue
    if (ahead < -PAST_SEC) continue
    if (Math.abs(ahead) < least) {
      least = Math.abs(ahead)
      found = note.index
    }
  }
  return found
}

/**
 * The last string a finger crossed on its way, by row (0 is the highest
 * string, 5 the lowest), or null if it stayed between two.
 */
export function stringCrossed(from: number, to: number): number | null {
  let crossed: number | null = null
  for (let string = 0; string < 6; string++) {
    if ((from - string) * (to - string) < 0) crossed = string
  }
  return crossed
}

/** Two strums are at least this far apart: a hand that trembles is one. */
export const STRUM_GAP_SEC = 0.19
/** One string after the other, as a hand goes over them. */
export const STRING_GAP_SEC = 0.012

/** The chord a strum plays: a shade early already means the next one. */
export function chordForStrum(clock: number): ShotName {
  return `g${CHORDS[chordAt(wrap(clock + 0.06))].name}` as ShotName
}

/** The melody's note a strum brings out with its chord, or null. */
export function noteForStrum(
  clock: number,
  played: readonly number[],
): number | null {
  const now = wrap(clock)
  const note = NOTES.find((one) => Math.abs(until(one.at, now)) < 0.28)
  if (note === undefined || clock - played[note.index] <= 0.5) return null
  return note.index
}

/** How a hit sat on the beat. */
export type Timing = 'on' | 'bitEarly' | 'early' | 'bitLate' | 'late'

const ON_THE_BEAT_SEC = 0.035
const A_LITTLE_SEC = 0.09

export function timingOf(offSec: number): Timing {
  const far = Math.abs(offSec)
  if (far <= ON_THE_BEAT_SEC) return 'on'
  if (offSec < 0) return far <= A_LITTLE_SEC ? 'bitEarly' : 'early'
  return far <= A_LITTLE_SEC ? 'bitLate' : 'late'
}

/** Further from its note a key only plays: there is no beat to be near. */
const SAYS_SEC = 0.3

/** How a key that took a note of the melody sat on it, or null. */
export function timingOfNote(index: number, clock: number): Timing | null {
  const ahead = until(NOTES[index].at, wrap(clock))
  return Math.abs(ahead) <= SAYS_SEC ? timingOf(-ahead) : null
}
