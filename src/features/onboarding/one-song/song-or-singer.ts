// ============================================================
// One song: a singer, or the song's own piano (pure)
// ============================================================
//
// The second look at what the microphone hears, after how loud it is
// (bleed-gate.ts). The piano under the Sing step plays the melody, and a
// piano is exact: what comes back from the speaker lies within ten cents of
// the written note, note after note. No person sings like that, and Karaoke
// Night tells the artist from the singer the same way (src/lib/whose-voice.ts).
//
// Asked only of the moments that are near a note, or the chords under the
// melody blur it. Measured on 1 Jan 2027 on recordings of the microphone in
// six situations: of those moments the song alone was exact in 85 to 87%, and
// a simulated singer, who strayed by some 15 cents, in 31 to 47%.
//
// Where the two cannot be told apart, the page says nothing about notes: a
// number for nobody's singing is worse than none.

import { NOTES, until, wrap } from './song'

const EXACT_CENTS = 10
/** Further than this from every note is nobody's try at one. */
const NEAR_CENTS = 90
/** More of the near moments than this exactly on their note: an instrument. */
const AN_INSTRUMENT = 0.65
/** About a third of a second of pitch before anything is said. */
const ENOUGH = 20
/** What is looked at while the voice still sounds: a second and a half. */
const LATELY = 90
/** A note is still heard this long after it ended: the way through the air
 *  and the phone, and the piano's own last ring. */
const HEARD_LATE_SEC = 0.35

/** How far a pitch is from the nearest written note that may be heard now,
 *  whatever the octave, in cents. */
export function centsOff(midi: number, clock: number): number {
  const now = wrap(clock)
  let least = Number.POSITIVE_INFINITY
  for (const note of NOTES) {
    const ahead = until(note.at, now)
    if (ahead > 0 || ahead + note.length + HEARD_LATE_SEC < 0) continue
    const off = midi - note.midi
    least = Math.min(least, Math.abs(off - 12 * Math.round(off / 12)))
  }
  return least * 100
}

export interface SongOrSinger {
  add: (midi: number, clock: number) => void
  /** What was heard lately is the song's own piano. */
  isSongNow: () => boolean
  /** The whole phrase so far was sung by a person, for all one can tell. */
  wasSung: () => boolean
  /** A phrase is over, and the next one is judged by itself. */
  startPhrase: () => void
}

export function createSongOrSinger(): SongOrSinger {
  const lately: boolean[] = []
  let heard = 0
  let exact = 0

  return {
    add(midi, clock) {
      const off = centsOff(midi, clock)
      if (off > NEAR_CENTS) return
      const isExact = off <= EXACT_CENTS
      lately.push(isExact)
      if (lately.length > LATELY) lately.shift()
      heard += 1
      if (isExact) exact += 1
    },
    isSongNow: () =>
      lately.length >= ENOUGH &&
      lately.filter((one) => one).length / lately.length > AN_INSTRUMENT,
    wasSung: () => heard >= ENOUGH && exact / heard <= AN_INSTRUMENT,
    startPhrase() {
      heard = 0
      exact = 0
    },
  }
}
