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
// it from the quietest half seconds: nobody sings through every breath. Only
// a sound well above that is a voice. With headphones on, it learns that the
// song is not there at all, and everything sung gets through.
//
// The numbers were chosen on recordings of what the microphone hears (1 Jan
// 2027, Chromium, the page's own sound fed back through a small speaker 40 ms
// late). The song alone, soft or loud, never opens the gate, and does not at
// 1.6 times either. Of a visitor who looks around for three seconds and then
// sings, this much of the line is there, by how far they are over the song:
//
//     6 dB   12 dB   18 dB   softly, under headphones
//      86%     93%     99%     99%
//
// Somebody who sings from the very first moment without taking a breath is
// half taken for the song until they do. Whether a whole phrase was sung at
// all is asked once more, in song-or-singer.ts.

/** Sounds below this are a room, not a voice (heard-voice.ts). */
const AUDIBLE_RMS = 0.006
/** What a room adds on its own, beside the song. */
const ROOM_RMS = 0.002
/** A voice is this much louder than the song that comes through. */
const OVER_THE_SONG = 1.8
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
/** What was learnt is let go of slowly: twice as much in 23 seconds. */
const LET_GO = 1.0005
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
  let through: number | null = null
  let settling = SETTLES
  let run = 0
  let open = false

  const wakeUp = (): void => {
    settling = SETTLES
    last.length = 0
  }

  const learn = (level: number, bed: number): void => {
    if (settling > 0) {
      settling -= 1
      return
    }
    last.push(Math.max(0, level - ROOM_RMS) / Math.max(LEAST_BED, bed))
    if (last.length > TOGETHER) last.shift()
    if (last.length < TOGETHER) return
    const share = [...last].sort((one, other) => one - other)[LOUD_QUARTER]
    through = through === null ? share : Math.min(through * LET_GO, share)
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
