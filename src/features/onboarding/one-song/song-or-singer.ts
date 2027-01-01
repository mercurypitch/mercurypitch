// ============================================================
// One song: a singer, or the song's own piano (pure)
// ============================================================
//
// The second look at what the microphone hears, after how loud it is
// (bleed-gate.ts). Two signs give the song away, and neither is enough:
//
// - It is exact, and it is always the same. The piano under the Sing step
//   plays the tune, and what comes back from the speaker lies within ten cents
//   of the written note. Where a chord or the bass is heard in its stead, that
//   is known as well (OTHER_PITCHES, song.ts). Karaoke Night tells the artist
//   from the singer the same way (src/lib/whose-voice.ts).
//   This sign speaks for the song alone. Whoever sings beside the notes, or
//   the tune in their own key, is as much a singer as anybody: most people who
//   come here do.
// - Its loudness goes up and down with the song's own (singBed, song.ts),
//   however loud it is played. A singer's has a mind of its own.
//
// So both have a vote, and both have to agree. Where they don't, nobody can tell,
// and the page says nothing: a number for nobody's singing is worse than none.

import { NOTES, OTHER_PITCHES, until, wrap } from './song'

const EXACT_CENTS = 10
const OTHER_CENTS = 12
/** The other pitches are written down by eighths of a second, and ring on. */
const OTHER_RINGS_SEC = 0.3
/** How much of what is heard lies exactly on a note, and how far the
 *  loudness goes with the song's: in the middle between a singer and the song,
 *  and how far it is from there to either. */
const EXACT = { middle: 0.66, reach: 0.2 }
const GOES_WITH = { middle: 0.5, reach: 0.4 }
/** The two signs together have to be this clear, after a second of pitch. Half a second is enough for a person where they could hardly be
 *  clearer: most are heard about a second after they came in. */
const CLEAR = 0.75
const ENOUGH = 60
const UNMISTAKABLE = 1.4
const EARLY = 30
/** What is looked at while it still sounds: the last second and a half. */
const LATELY = 90
/** After a longer pause it may be somebody else, or nobody. */
const SAME_SINGER_SEC = 2
/** With no song in the air: half of the last half second has a pitch, or it is
 *  a fan, a street, a hand on the microphone. */
const A_HUM = { of: 30, atLeast: 15 }
/** Silence has no logarithm. */
const LEAST = 1e-4
/** A note is still heard this long after it ended: the way through the air
 *  and the phone, and the piano's own last ring. */
const HEARD_LATE_SEC = 0.35

const centsBetween = (one: number, other: number): number => {
  const off = one - other
  return Math.abs(off - 12 * Math.round(off / 12)) * 100
}

/** Whether this pitch, in whatever octave, is one the song has here. */
export function isOfTheSong(midi: number, clock: number): boolean {
  const now = wrap(clock)
  const isHeard = (at: number, rings: number): boolean => {
    const ahead = until(at, now)
    return ahead <= 0 && ahead + rings >= 0
  }
  return (
    NOTES.some(
      (note) =>
        centsBetween(midi, note.midi) <= EXACT_CENTS &&
        isHeard(note.at, note.length + HEARD_LATE_SEC),
    ) ||
    OTHER_PITCHES.some(
      (other) =>
        centsBetween(midi, other.tone) <= OTHER_CENTS &&
        isHeard(other.at, other.length + OTHER_RINGS_SEC),
    )
  )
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
  /** One moment that got through the gate: its pitch, or null for none. */
  add: (midi: number | null, clock: number) => void
  /** Who it is lately, the song in the air or not. */
  lately: (songSounds: boolean) => Verdict
  /**
   * Something is loud again after a pause. A singer a moment ago is the same
   * singer now; the song a moment ago says nothing about who this is, and
   * neither does anybody from long ago.
   */
  comeIn: (clock: number) => void
  /** The microphone was away: nothing heard before counts. */
  startOver: () => void
}

const keep = <T>(all: T[], one: T, most: number): void => {
  all.push(one)
  if (all.length > most) all.shift()
}

export function createSongOrSinger(): SongOrSinger {
  /** Of the pitches heard lately: this one is the song's. */
  let recent: boolean[] = []
  let hums: boolean[] = []
  let levels: number[] = []
  let beds: number[] = []
  let lastAt = Number.NEGATIVE_INFINITY

  /** How much of what was heard lately the song has itself, 0 to 1. */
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
      keep(levels, Math.log(level + LEAST), LATELY)
      keep(beds, Math.log(bed + LEAST), LATELY)
    },
    add(midi, clock) {
      keep(hums, midi !== null, A_HUM.of)
      if (midi === null) return
      lastAt = clock
      keep(recent, isOfTheSong(midi, clock), LATELY)
    },
    lately(songSounds) {
      if (!songSounds) {
        const pitched = hums.filter((one) => one).length
        return pitched >= A_HUM.atLeast ? 'person' : 'unsure'
      }
      if (recent.length < EARLY) return 'unsure'
      const clearly = sign()
      const isEarly = recent.length < ENOUGH
      if (clearly < -(isEarly ? UNMISTAKABLE : CLEAR)) return 'person'
      return clearly > CLEAR && !isEarly ? 'song' : 'unsure'
    },
    comeIn(clock) {
      const wasSong = exactLately() > EXACT.middle
      if (wasSong || clock - lastAt > SAME_SINGER_SEC) recent = []
      hums = []
    },
    startOver() {
      recent = []
      hums = []
      levels = []
      beds = []
    },
  }
}
