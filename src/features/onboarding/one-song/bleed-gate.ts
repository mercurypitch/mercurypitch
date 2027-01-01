// ============================================================
// One song: the visitor's voice, told from the song itself (pure)
// ============================================================
//
// The song plays from the same phone the microphone is on, and the app never
// switches echo cancellation on (honest pitch depends on it). So the
// microphone hears the piano play the melody, and would draw a perfect line
// for somebody who has not opened their mouth.
//
// How loud the song is at every moment is known (singBed, song.ts). How much
// of it this phone plays into its own microphone is not, and the gate learns
// it from the quietest half second: nobody sings through every breath. Only a
// sound well above that is a voice. With headphones on, it learns that the
// song is not there at all, and everything sung gets through.
//
// Two things it cannot know. Whoever sings from the first moment on is all it
// has heard, and taken for the song; so until it heard it loud and less loud,
// it says "unknown". And what it learnt is too little when somebody turns the
// song up, or pulls the headphones out: then the song gets through. In both it
// is the second question (song-or-singer.ts) that tells a person from the song.
//
// The numbers of both were chosen together, and the real modules then tried on
// speakers, rooms and singers that had no part in it (1 Jan 2027: the song's
// own sound through modeled phones and computers, 20 of each and 20 wilder
// ones, and simulated singers who stray as people do).
//
//     nobody sings, 41 s in each of 60 rooms   heard in 2, a line in 1 (2.5 s)
//     a person, 6 to 18 dB over the song       first line after 0.9 s, 92% drawn
//     the same, from the very first moment     1.0 s, 74%
//     softly, under headphones                 0.9 s, 76%
//     beside the tune, or in their own key     0.5 to 1.0 s, 88 to 96%
//
// Somebody who hits every note within 8 cents and never wavers is taken for
// the piano, and gets no line. In a real room it was tried on one iPhone.

/** Sounds below this are a room, not a voice (heard-voice.ts). */
const AUDIBLE_RMS = 0.006
/** What a room adds on its own, beside the song. */
const ROOM_RMS = 0.002
/** A voice is this much louder than the song that comes through. */
const OVER_THE_SONG = 1.4
/** Moments looked at together, half a second, and the loud quarter of them
 *  that speaks for it: a beat between two notes is no quiet moment. */
const TOGETHER = 30
const LOUD_QUARTER = Math.floor(TOGETHER * 0.75)
/**
 * What the song's first moments say is not believed: the page knows it from
 * the first one, while the song still fades in, and the microphone wakes up
 * later and hears it later. That silence, taken for how loud the song comes
 * through, would let the whole song pass for a voice.
 */
const SETTLES = 45
/** The song is never quite silent, so nothing is divided by nothing. */
const LEAST_BED = 0.004
/** A voice starts after this many moments, and ends after this many. */
const STARTS_AFTER = 5
const ENDS_AFTER = 6

/** A voice, by how loud it is; nothing above the song; or nobody can say yet,
 *  because the song alone was never heard. */
export type Loudness = 'voice' | 'quiet' | 'unknown'

export interface BleedGate {
  /**
   * One moment, sixty of them to the second: how loud the microphone is, and
   * how loud the song is then. `bed` is null while the song makes no sound.
   */
  look: (level: number, bed: number | null) => Loudness
  /** The microphone was away: what was learnt stays, its first moments don't. */
  wakeUp: () => void
}

export function createBleedGate(): BleedGate {
  const last: number[] = []
  /** How much of the song comes through: the quietest half second says it. */
  let through: number | null = null
  /** And the loudest half second. */
  let most = 0
  let settling = SETTLES
  let run = 0
  let open = false

  const wakeUp = (): void => {
    settling = SETTLES
    last.length = 0
  }

  const loudQuarter = (): number =>
    [...last].sort((one, other) => one - other)[LOUD_QUARTER]

  const learn = (level: number, bed: number): void => {
    if (settling > 0) {
      settling -= 1
      return
    }
    last.push(Math.max(0, level - ROOM_RMS) / Math.max(LEAST_BED, bed))
    if (last.length > TOGETHER) last.shift()
    if (last.length < TOGETHER) return
    const now = loudQuarter()
    most = Math.max(most, now)
    through = Math.min(through ?? Number.POSITIVE_INFINITY, now)
  }

  const isOver = (level: number, bed: number | null): boolean => {
    if (bed === null) {
      wakeUp()
      return level > AUDIBLE_RMS
    }
    learn(level, bed)
    if (through === null) return false
    const song = through * Math.max(LEAST_BED, bed) * OVER_THE_SONG + ROOM_RMS
    return level > Math.max(AUDIBLE_RMS, song)
  }

  /** It heard both the song alone and something well above it. */
  const isSure = (): boolean =>
    through !== null && most > through * OVER_THE_SONG

  return {
    wakeUp,
    look(level, bed) {
      run = isOver(level, bed) === open ? 0 : run + 1
      if (run >= (open ? ENDS_AFTER : STARTS_AFTER)) {
        open = !open
        run = 0
      }
      if (open) return 'voice'
      const isUnknown = bed !== null && level > AUDIBLE_RMS && !isSure()
      return isUnknown ? 'unknown' : 'quiet'
    },
  }
}
