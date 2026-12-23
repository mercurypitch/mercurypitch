// ============================================================
// Whose voice: the singer's, or the song's own from the speakers
// ============================================================
//
// Without headphones the microphone hears the artist from the speakers, and
// what it scores then is the artist: with nobody singing, Karaoke Night's
// three example songs came to 66 to 90% from end to end at the delay that fits
// them (23 Dec 2026, simulated from their stems: a phone, a laptop and a
// loudspeaker, near and far, in rooms with an echo and some noise).
//
// Three things tell the song from a singer:
//
// - It is exact. 49 to 65% of what was on its note lay within 10 cents of the
//   artist, every glide and vibrato with them. A very good singer, 15 cents
//   off from note to note and with a vibrato of their own, had 38 at most
//   over a song and 47 over a verse.
// - It misses all the same, wherever the band covers the voice: 10 to 34% of
//   what was heard. A singer that exact misses next to nothing.
// - It comes in between the lines too. A microphone whose singer has
//   headphones on hears nothing there, so they are never taken for the song
//   on the first two alone.
//
// Every one of those songs was told from a singer this way, whole and at the
// end of its first verse. No singer with headphones on was taken for one, and
// over a laptop's speakers nobody who sang a whole song: of 54 first verses, 1
// by the very good singer and 3 by a near copy of the artist. Somebody who
// sings only half of a song over speakers can be. With the artist's voice
// turned down or off there is less to know the song by, and less to score: 15
// to 53%.

import type { ComparisonPoint } from './mic-scoring'

export type Heard =
  | 'singer'
  /** The song's own voice, more than the singer's. */
  | 'song'
  /** Too little of anybody to say. */
  | 'little'

/** Why a run that was heard has no score. */
export type NoScore = Exclude<Heard, 'singer'>

/** Verdicts it takes to say. The example songs give as many in four or five
    seconds of singing: only a note that has settled is judged. */
export const ENOUGH_TO_SAY = 60

const DEAD_ON_CENTS = 10
/** This much of it dead on is the song and nothing else. */
const ONLY_THE_SONG = 0.6
/** This much is the song with its band in the way, when it misses as well... */
const SONG_AND_BAND = 0.44
const MISSES = 0.08
/** ...and the microphone hears the speakers in this share of the rests. */
const SPEAKERS_IN_RESTS = 0.1

/** Whose voice these verdicts are of (restsHeard: heard-run.ts). */
export function whoSang(
  points: readonly ComparisonPoint[],
  restsHeard: number,
): Heard {
  if (points.length < ENOUGH_TO_SAY) return 'little'
  const onNote = points.filter((point) => point.inTolerance)
  if (onNote.length < ENOUGH_TO_SAY / 2) return 'singer'

  const deadOn =
    onNote.filter((point) => Math.abs(point.centsOff) <= DEAD_ON_CENTS).length /
    onNote.length
  if (deadOn >= ONLY_THE_SONG) return 'song'

  const missed = 1 - onNote.length / points.length
  return deadOn >= SONG_AND_BAND &&
    missed >= MISSES &&
    restsHeard >= SPEAKERS_IN_RESTS
    ? 'song'
    : 'singer'
}
