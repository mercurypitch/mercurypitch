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
// With the artist off, or nearly, there is only the band to hear, and the song
// is known by the opposite: next to nothing is right. Nobody singing came to 30%
// of a first verse at most and to 24% of a whole song (24 Dec 2026, the same
// songs). A singer 60 cents off from note to note came to 29 to 80%.
//
// That is asked up to half of the artist's volume and no further. Above it
// nobody singing comes to more, 36% at the least and 77 where the songs open, so
// whoever has as little right as this is a person, far off. Asked there as well,
// it took the score from 77 of 399 simulated first verses, somebody singing in
// every one.
//
// Where the songs open, nobody singing was told from a singer in every whole
// song this way and in 61 of 63 first verses. No singer with headphones on was
// taken for the song.
//
// What it leaves:
// - With the artist turned down and nobody singing, some of the artist comes
//   through, too little to know them by. First verses with a score, of 42 at
//   each volume: 2 at 20%, 7 at 30, 13 at 40, 12 at 50, 3 at 60 and none at 70.
//   Whole songs, of 21: 7 at 40%, 12 at 50, 1 at 60 and none at 70. An artist
//   who is turned off on the way leaves the same gap.
// - Beside the artist on speakers, a singer has to be the louder of the two at
//   the microphone: it hears the artist otherwise, and that is said. First
//   verses with a score, of 36 each, by how far the singer was over the band
//   (the artist was 3 to 5 dB over it from the laptop):
//
//                                    0 dB   4 dB   8 dB   12 dB   16 dB
//     loudspeaker, 35 cents off       28     34     36
//     loudspeaker, 15 cents off       20     30     36
//     laptop, 35 cents off             5     18     22      29      36
//     laptop, 15 cents off             2      8     12      28      34
//
// - Over speakers, somebody can be taken for the song who sings only half of
//   it, or, with the artist down, who is off more often than right.

import type { ComparisonPoint } from './mic-scoring'

export type Heard =
  | 'singer'
  /** The song's own voice, more than the singer's. */
  | 'song'
  /** Too little of anybody to say. */
  | 'little'

/** Why a run that was heard has no score. */
export type NoScore = Exclude<Heard, 'singer'>

/** Verdicts it takes to say: three to ten seconds of singing in the example
    songs, for only a note that has settled is judged. */
export const ENOUGH_TO_SAY = 60

const DEAD_ON_CENTS = 10
/** This much of it dead on is the song and nothing else. */
const ONLY_THE_SONG = 0.6
/** This much is the song with its band in the way, when it misses as well... */
const SONG_AND_BAND = 0.44
const MISSES = 0.08
/** ...and the microphone hears the speakers in this share of the rests. */
const SPEAKERS_IN_RESTS = 0.1
/** Where it does, no more than this on the note is what the band alone gets... */
const BAND_ALONE = 1 / 3
/** ...with the artist's volume no higher than this. */
const ARTIST_DOWN = 0.5

/**
 * Whose voice these verdicts are of. The share of the song's rests with a note
 * in the microphone, and how loud the artist was, are of the run they are from
 * (heard-run.ts).
 */
export function whoSang(
  points: readonly ComparisonPoint[],
  restsHeard: number,
  artistLevel: number,
): Heard {
  if (points.length < ENOUGH_TO_SAY) return 'little'
  const onNote = points.filter((point) => point.inTolerance)
  const overSpeakers = restsHeard >= SPEAKERS_IN_RESTS
  const bandAlone =
    overSpeakers &&
    artistLevel <= ARTIST_DOWN &&
    onNote.length <= points.length * BAND_ALONE
  if (bandAlone) return 'song'
  if (onNote.length < ENOUGH_TO_SAY / 2) return 'singer'

  const deadOn =
    onNote.filter((point) => Math.abs(point.centsOff) <= DEAD_ON_CENTS).length /
    onNote.length
  if (deadOn >= ONLY_THE_SONG) return 'song'

  const missed = 1 - onNote.length / points.length
  return overSpeakers && deadOn >= SONG_AND_BAND && missed >= MISSES
    ? 'song'
    : 'singer'
}
