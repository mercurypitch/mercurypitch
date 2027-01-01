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
// What it learnt is too little when somebody turns the song up, or pulls the
// headphones out. Then the song gets through, and it is the second question
// (song-or-singer.ts) that keeps it from being taken for anybody.
//
// The numbers of both were chosen together, on 52 recordings of what the
// microphone hears (1 Jan 2027, Chromium, the page's own sound fed back
// through a small speaker 40 ms late, simulated singers who stray as people
// do) and a dozen versions of each: a quarter of the frames dropped, other
// loudnesses, another start, the song turned up to four times as loud at any
// moment. Then they were tried on 24 more that had no part in it, with the
// volume jumping and the song muted. Nobody was ever heard with nobody
// singing, not even with this gate left wide open. Of a singer, this much of
// their line was drawn, and they were heard after about a second:
//
//     in tune, 6 dB over the song              45%
//     in tune, 12, 18 and 24 dB over it        89%, 91%, 95%
//     a semitone or more beside it, 15 dB      88 to 93%
//     in a key of their own, 12 to 15 dB       82 to 90%
//     one held note, 15 dB                     75%
//     softly, under headphones, anywhere       78 to 95%
//
// A real voice in a real room has not been measured yet.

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

export interface BleedGate {
  /**
   * One moment, sixty of them to the second: how loud the microphone is, and
   * how loud the song is then. `bed` is null while the song makes no sound.
   */
  isVoice: (level: number, bed: number | null) => boolean
  /** The microphone was away: what was learnt stays, its first moments don't. */
  wakeUp: () => void
}

export function createBleedGate(): BleedGate {
  const last: number[] = []
  /** How much of the song comes through: the quietest half second says it. */
  let through: number | null = null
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
    through = Math.min(through ?? Number.POSITIVE_INFINITY, loudQuarter())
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

  return {
    wakeUp,
    isVoice(level, bed) {
      run = isOver(level, bed) === open ? 0 : run + 1
      if (run >= (open ? ENDS_AFTER : STARTS_AFTER)) {
        open = !open
        run = 0
      }
      return open
    },
  }
}
