// ============================================================
// Heard run: what was sung so far, and how late its microphone runs
// ============================================================
//
// The mixer hands over one frame at a time: where the song is, the pitch the
// song has there and the pitch the microphone gave. What the microphone gives
// is late. The sound went out to the speakers, the singer answered it and
// their voice came back in: a tenth of a second on a laptop, two on a phone,
// three or four with Bluetooth headphones. Judged against where the song is
// now, every note is scored against the one after it.
//
// - `push` judges a frame against the song that much earlier. A device whose
//   delay was measured (the latency wizard) gives its own.
// - For one that was not, `fitDelay` reads it off the singing: the delay at
//   which most of what was sung lies on the song's notes. Then `rejudge` goes
//   over the run again with it, and the caller pushes on with the same.
//
// Measured on Karaoke Night's three example songs (23 Dec 2026), a simulated
// singer who strays 35 cents, judged at no delay and at the one found here:
//
//   late by     0.05 s     0.1 s      0.2 s      0.3 s
//   score      78 to 88   73 to 88   45 to 88   28 to 89
//
// It gives nothing away to a voice that is off: another song came to 27 at
// most, and one held note to 40, which it was before as well.

import type { ComparisonPoint } from './mic-scoring'
import type { CompareEngineOptions, NoteStats } from './pitch-compare-engine'
import { createPitchCompareEngine, foldCentsToOctave, } from './pitch-compare-engine'

/** One moment: where the song is, its pitch and the microphone's. 0 is none. */
export interface HeardFrame {
  time: number
  ref: number
  mic: number
  /** Where the artist's volume stands, 0 to 1; full where nobody says. */
  artist?: number
}

export interface HeardRun {
  /** The verdict on one frame, or null when there is nothing fair to judge. */
  push: (frame: HeardFrame, delaySec: number) => ComparisonPoint | null
  /** Every verdict of the run so far, taken again at this delay. */
  rejudge: (delaySec: number) => ComparisonPoint[]
  /** How late the microphone runs, from what was sung in [from, to]. */
  fitDelay: (from: number, to: number) => number
  /**
   * The share of the song's rests in which the microphone heard a note: none
   * with headphones on, and the band's where the song plays from speakers.
   */
  restsHeard: () => number
  /** The artist's volume over the run, 0 to 1, while they had a note to sing. */
  artistLevel: () => number
  noteStats: () => NoteStats
  /** What follows is a part of its own: a recording of the run ended here. */
  startPart: () => void
  /** The verdicts on the part under way, taken at this delay. Null while the
      run is one: from its start, and until a part has begun. */
  judgePart: (delaySec: number) => ComparisonPoint[] | null
  /** The artist's volume over the part under way, or the run while it is one. */
  partArtistLevel: () => number
  reset: () => void
}

/** Moments a second that a run is made of. What follows counts them, and so
    does whose-voice.ts, which knows the song by how exact it is: at half as
    many, a moment lies up to 67 ms from the one it is compared with, and the
    song from the speakers was scored as a singer in 18 first verses of 60. */
export const MOMENTS_PER_SECOND = 30

/** Taken for a device nobody has measured, while its singing cannot say. */
export const USUAL_MIC_DELAY_SEC = 0.1

/** The delays tried: none to half a second, a frame apart. */
const TRIED = Array.from({ length: 16 }, (_, n) => n / MOMENTS_PER_SECOND)
/** Frames on their note before a delay is believed: about two seconds. */
const ENOUGH_ON_NOTE = 60
/** How many more of them than at the usual delay it takes to leave that. */
const BETTER = 1.03
/** A quarter of an hour at thirty frames a second, for a score of the whole
    song at its end; the oldest go first past it. */
const MAX_FRAMES = 30_000
const DROP_AT_ONCE = 1_000
/** A rest starts this long after the song's last note, for a singer who holds
    it, and ends this long before the next, for one who comes in early. */
const AFTER_NOTE_SEC = 1
const BEFORE_NOTE_SEC = 0.5
/** Frames of rest it takes to say what is heard in them: a second. */
const ENOUGH_REST = 30
/** Song times are sums of floats: a frame this close counts as reached. */
const CLOSE_SEC = 1e-6

/** The volume over the frames in which the artist had a note to sing. */
function artistOver(frames: readonly HeardFrame[]): number {
  const sung = frames.filter(({ ref }) => ref > 0)
  if (sung.length === 0) return 1
  return sung.reduce((sum, { artist = 1 }) => sum + artist, 0) / sung.length
}

/**
 * The song's pitch `delaySec` before frame `index`, or null where the run has
 * no such moment: before its first frame, or across a seek.
 */
function songBefore(
  frames: readonly HeardFrame[],
  index: number,
  delaySec: number,
): number | null {
  const wanted = frames[index].time - delaySec + CLOSE_SEC
  for (let i = index; i >= 0; i--) {
    // Later in the song than the frame after it: the song was taken back here.
    if (i < index && frames[i].time > frames[i + 1].time) return null
    if (frames[i].time > wanted) continue
    // Too long before: the song was taken forward since.
    return wanted - frames[i].time > Math.max(delaySec, 2 * CLOSE_SEC)
      ? null
      : frames[i].ref
  }
  return null
}

export function createHeardRun(options: CompareEngineOptions = {}): HeardRun {
  const wholeRun = createPitchCompareEngine(options)
  const tolerance = options.toleranceCents ?? 50
  let frames: HeardFrame[] = []
  /** The first frame of the part under way. A place in the run, not a time in
      the song: whoever goes back sings that time twice. */
  let partFrom: number | null = null

  const judge = (
    index: number,
    delaySec: number,
    engine = wholeRun,
  ): ComparisonPoint | null => {
    const frame = frames[index]
    if (delaySec <= 0) return engine.push(frame.time, frame.ref, frame.mic)
    const ref = songBefore(frames, index, delaySec)
    // Nothing to judge by yet. The note the engine was on ends here, so that
    // a seek never joins two far parts of the song into one.
    return engine.push(
      frame.time - delaySec,
      ref ?? 0,
      ref === null ? 0 : frame.mic,
    )
  }

  /** Frames on their note at this delay, each counted from its first moment. */
  const onNote = (delaySec: number, from: number, to: number): number => {
    let count = 0
    for (let i = 0; i < frames.length; i++) {
      const { time, mic } = frames[i]
      if (mic <= 0 || time - delaySec < from || time - delaySec > to) continue
      const ref = songBefore(frames, i, delaySec)
      if (ref === null || ref <= 0) continue
      const cents = foldCentsToOctave(1200 * Math.log2(mic / ref))
      if (Math.abs(cents) <= tolerance) count++
    }
    return count
  }

  return {
    push(frame, delaySec) {
      if (frames.length >= MAX_FRAMES) {
        frames.splice(0, DROP_AT_ONCE)
        if (partFrom !== null) partFrom = Math.max(0, partFrom - DROP_AT_ONCE)
      }
      frames.push(frame)
      return judge(frames.length - 1, delaySec)
    },

    rejudge(delaySec) {
      wholeRun.reset()
      return frames.flatMap((_, index) => judge(index, delaySec) ?? [])
    },

    fitDelay(from, to) {
      const usual = onNote(USUAL_MIC_DELAY_SEC, from, to)
      let best = { delay: USUAL_MIC_DELAY_SEC, count: usual * BETTER }
      for (const delay of TRIED) {
        const count = onNote(delay, from, to)
        if (count >= ENOUGH_ON_NOTE && count > best.count)
          best = { delay, count }
      }
      return best.delay
    },

    restsHeard() {
      let rests = 0
      let heard = 0
      let rest: HeardFrame[] = []
      const close = (until: number): void => {
        for (const { time, mic } of rest) {
          if (time > until - BEFORE_NOTE_SEC) break
          rests++
          if (mic > 0) heard++
        }
        rest = []
      }
      let quietSince = -Infinity
      frames.forEach((frame, index) => {
        const before = frames[index - 1]?.time ?? frame.time
        const jumped =
          frame.time < before || frame.time > before + BEFORE_NOTE_SEC
        if (frame.ref > 0 || jumped) {
          close(jumped ? before : frame.time)
          quietSince = frame.time
        } else if (frame.time - quietSince >= AFTER_NOTE_SEC) {
          rest.push(frame)
        }
      })
      close(Infinity)
      return rests < ENOUGH_REST ? 0 : heard / rests
    },

    artistLevel: () => artistOver(frames),

    partArtistLevel: () => artistOver(frames.slice(partFrom ?? 0)),

    noteStats: () => wholeRun.noteStats(),

    startPart() {
      partFrom = frames.length
    },

    judgePart(delaySec) {
      if (partFrom === null) return null
      const from = partFrom
      const engine = createPitchCompareEngine(options)
      return frames.flatMap((_, index) =>
        index < from ? [] : (judge(index, delaySec, engine) ?? []),
      )
    },

    reset() {
      wholeRun.reset()
      frames = []
      partFrom = null
    },
  }
}
