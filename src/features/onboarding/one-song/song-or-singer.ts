// ============================================================
// One song: a singer, or the song's own piano (pure)
// ============================================================
//
// The second look at what the microphone hears, after how loud it is
// (bleed-gate.ts). Two signs give the song away, and neither is enough:
//
// - It is exact. The piano under the Sing step plays the melody, and what
//   comes back from the speaker lies within ten cents of the written note.
//   Karaoke Night tells the artist from the singer the same way
//   (src/lib/whose-voice.ts). But a chord blurs the piano, and a singer holds
//   a note that well for a second now and then.
// - Its loudness goes up and down with the song's own (singBed, song.ts),
//   however loud it is played. A singer's has a mind of its own.
//
// So both have a vote, and both have to agree. Where they don't, nobody can tell,
// and the page says nothing: a number for nobody's singing is worse than none.

import { NOTES, until, wrap } from './song'

const EXACT_CENTS = 10
/** Further than this from every note is nobody's try at one. */
const NEAR_CENTS = 90
/** How much of the near moments lies exactly on a note, and how far the
 *  loudness goes with the song's: in the middle between a singer and the song,
 *  and how far it is from there to either. */
const EXACT = { middle: 0.58, reach: 0.2 }
const GOES_WITH = { middle: 0.4, reach: 0.4 }
/** The two signs together have to be this clear. */
const CLEAR = 0.75
/** More than this of a whole phrase exactly on its notes: an instrument. */
const AN_INSTRUMENT = 0.65
/** More than a second near a note before anything is said: with three
 *  quarters of one the song was taken for a singer now and then. */
const ENOUGH = 75
/** What is looked at while it still sounds: the last second and a half. */
const LATELY = 90
/** After a longer pause it may be somebody else, or nobody. */
const SAME_SINGER_SEC = 2
/** Silence has no logarithm. */
const LEAST = 1e-4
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

/** How far two courses go together: 1 the same way, 0 each its own. */
function together(one: readonly number[], other: readonly number[]): number {
  const mean = (all: readonly number[]): number =>
    all.reduce((sum, each) => sum + each, 0) / all.length
  const [a, b] = [mean(one), mean(other)]
  let both = 0
  let oneAlone = 0
  let otherAlone = 0
  one.forEach((value, n) => {
    const [x, y] = [value - a, other[n] - b]
    both += x * y
    oneAlone += x * x
    otherAlone += y * y
  })
  return both / Math.sqrt(Math.max(1e-9, oneAlone * otherAlone))
}

interface Sign {
  middle: number
  reach: number
}

/** What one sign says: 1 for the song, -1 for a person, or between. */
const vote = (value: number, { middle, reach }: Sign): number =>
  Math.max(-1, Math.min(1, (value - middle) / reach))

/** Who is heard just now, as far as one can tell. */
export type Verdict = 'person' | 'song' | 'unsure'

export interface SongOrSinger {
  /** One moment: how loud the microphone is, and how loud the song is then. */
  addLoudness: (level: number, bed: number) => void
  /** One moment that got through the gate, and its pitch. */
  add: (midi: number, clock: number) => void
  /** Who it is lately. With no song in the air there is only one answer. */
  lately: (songSounds: boolean) => Verdict
  /** The whole phrase so far was sung by a person, for all one can tell. */
  wasSung: () => boolean
  /** A phrase is over, and the next one is judged by itself. */
  startPhrase: () => void
  /**
   * Something is loud again after a pause. A singer a moment ago is the same
   * singer now; the song a moment ago says nothing about who this is, and
   * neither does anybody from long ago.
   */
  comeIn: (clock: number) => void
  /** The microphone was away: nothing heard before counts. */
  startOver: () => void
}

export function createSongOrSinger(): SongOrSinger {
  let recent: boolean[] = []
  let levels: number[] = []
  let beds: number[] = []
  let lastAt = Number.NEGATIVE_INFINITY
  let heard = 0
  let exact = 0

  const startPhrase = (): void => {
    heard = 0
    exact = 0
  }

  /** How much of what was heard lately lay exactly on a note, 0 to 1. */
  const exactLately = (): number =>
    recent.filter((one) => one).length / Math.max(1, recent.length)

  /**
   * Above nought the song, below it a person, and how clearly. Each sign has
   * one vote at most: when somebody turns the song up, its loudness says
   * nonsense for a second, and must not outvote a pitch that is exact.
   */
  const sign = (): number =>
    vote(exactLately(), EXACT) + vote(together(levels, beds), GOES_WITH)

  return {
    addLoudness(level, bed) {
      levels.push(Math.log(level + LEAST))
      beds.push(Math.log(bed + LEAST))
      if (levels.length <= LATELY) return
      levels.shift()
      beds.shift()
    },
    comeIn(clock) {
      const wasSong = exactLately() > AN_INSTRUMENT
      if (wasSong || clock - lastAt > SAME_SINGER_SEC) recent = []
    },
    add(midi, clock) {
      const off = centsOff(midi, clock)
      if (off > NEAR_CENTS) return
      const isExact = off <= EXACT_CENTS
      lastAt = clock
      recent.push(isExact)
      if (recent.length > LATELY) recent.shift()
      heard += 1
      if (isExact) exact += 1
    },
    lately(songSounds) {
      if (!songSounds) return 'person'
      if (recent.length < ENOUGH) return 'unsure'
      const clearly = sign()
      if (clearly > CLEAR) return 'song'
      return clearly < -CLEAR ? 'person' : 'unsure'
    },
    wasSung: () => heard >= ENOUGH && exact / heard < AN_INSTRUMENT,
    startPhrase,
    startOver() {
      recent = []
      levels = []
      beds = []
      startPhrase()
    },
  }
}
