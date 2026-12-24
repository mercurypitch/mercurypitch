// ============================================================
// Party voice judge — a singer's pitch against the song's notes
// ============================================================
//
// The phone hears the voice, and the voice answers what came out of the TV a
// moment earlier: the TV's own delay, a soundbar's, the room, the phone. That
// adds up to anything from a tenth of a second to more than half of one, and
// nobody is going to calibrate it at a party. So the singer is judged at several delays at once,
// by the app's own rules (pitch-compare-engine.ts), and the delay at which the
// voice is on the notes the most is the one that counts.
//
// The score is the share of notes hit. The notes are an automatic reading of
// the artist's voice, simplified to be drawn, and the artists themselves miss
// between one in five and one in two of them. So a voice is on a note when it
// sings the note as drawn or a pitch the artist passed through on it, for two
// fifths of its length. A note the phone heard nobody sing is a miss.
//
// Measured on the three example songs through the phone's detector: the
// artists' own voices get 94, 84 and 96 (79, 54 and 71 by the drawn notes and
// half of each). The same voices with a good amateur's mistakes get 81 to 94,
// with a poor singer's 45 to 60. Singing another song gets 13 to 24, talking
// 15 to 18, and one note held all along 18 to 56, the most on a song that
// hardly leaves it.

import { createPitchCompareEngine, foldCentsToOctave, } from '@/lib/pitch-compare-engine'
import type { TvStageNote, TvStageReading } from '@/lib/tv-stage/protocol'
import type { PrintPoint } from '../client/voice-print'
import { printPoints } from '../client/voice-print'
import type { FinePitch } from './fine-pitches'

/** The delays tried, in seconds. */
const LAGS = Array.from({ length: 18 }, (_, n) => n * 0.04)
/** What a TV and a phone in one room come to, until the voice says otherwise. */
const USUAL_LAG = LAGS.indexOf(0.16)
/** Another delay takes over once it fits this much better. */
const CLEARLY_BETTER = 1.03
/** Two seconds or so on the notes, before a delay may take over. */
const MIN_ON_NOTE = 60
/** A semitone either way: a party, not an exam. */
const TOLERANCE_CENTS = 100
/** Shorter notes go by too fast to judge anyone at a party by. */
const SHORTEST_NOTE_MS = 250
/** The share of a note that has to be sung on it. */
const ENOUGH_OF_A_NOTE = 0.4
/** A fine pitch counts this long before and after its time, in seconds. */
const FINE_SLACK = 0.08
/** Below this many notes the share jumps about too much to show. */
const MIN_NOTES = 5

/** 0 stays 0: no note, or no voice. */
const hertz = (midi: number): number =>
  midi > 0 ? 440 * 2 ** ((midi - 69) / 12) : 0

/** Where a voice this many cents off is drawn. The stage lights a voice within
 * 50 cents of the note, and here 100 count: up to there it is drawn half as
 * far off, so what lights up is what scores. From 200 on it is left alone. */
function drawnOff(cents: number): number {
  const off = Math.abs(cents)
  if (off >= 2 * TOLERANCE_CENTS) return cents
  const drawn =
    off <= TOLERANCE_CENTS
      ? off / 2
      : TOLERANCE_CENTS / 2 + (off - TOLERANCE_CENTS) * 1.5
  return Math.sign(cents) * drawn
}

export interface VoiceJudge {
  /** The pitch heard when the song was at `position` seconds, 0 for none. */
  hear(position: number, midi: number): void
  /** From here on the song is so many semitones higher, or lower. */
  move(semitones: number): void
  /** The singer's pitch since the last call, at the times it was sung for. */
  takeTrail(): TvStageReading[]
  /** The notes hit so far, 0 to 100, or null before there is much to judge. */
  score(): number | null
  /** The delay in use, in seconds. */
  lag(): number
  /** The singer's voice through the song, and where it was on the note: all of
   * it in the key the song began in. */
  print(): PrintPoint[]
  /** Every pitch sung, as it was heard: in the singer's own octave. */
  sung(): number[]
}

/** Cents from a pitch, in whichever octave is nearest. */
const centsFrom = (midi: number, target: number): number =>
  foldCentsToOctave((midi - target) * 100)

export function createVoiceJudge(
  notes: readonly TvStageNote[],
  finePitches: readonly FinePitch[] = [],
): VoiceJudge {
  const inOrder = [...notes].sort((a, b) => a.t0 - b.t0)
  const fine = [...finePitches].sort((a, b) => a[0] - b[0])
  const tries = LAGS.map((lag) => ({
    lag,
    /** Readings on the note. Unlike the engine's points these count from a
     * note's first moment, where a wrong delay shows. */
    onNote: 0,
    /** The note, and the fine pitch, at or before the last position judged. */
    at: 0,
    fineAt: 0,
    engine: createPitchCompareEngine({
      toleranceCents: TOLERANCE_CENTS,
      minNoteMs: SHORTEST_NOTE_MS,
      noteHitRatio: ENOUGH_OF_A_NOTE,
    }),
  }))
  let best = tries[USUAL_LAG]
  const drawnFrom = { at: 0, fineAt: 0 }
  let trail: TvStageReading[] = []
  let trailEnd = 0
  let voiced = false
  /** How far the song has moved since it began. What was heard is judged in
   * the key of the notes. */
  let moved = 0
  /** What was heard, and at what point of the song. */
  const heard: { position: number; midi: number; moved: number }[] = []

  function noteAt(from: { at: number }, time: number): number {
    if (inOrder.length === 0) return 0
    if (time < inOrder[from.at].t0) from.at = 0
    while (from.at + 1 < inOrder.length && inOrder[from.at + 1].t0 <= time)
      from.at += 1
    const note = inOrder[from.at]
    return time >= note.t0 && time < note.t1 ? note.midi : 0
  }

  /** How far the voice is from what is sung at `time`: from the note, or from
   * the fine pitch it is on. */
  function offBy(
    from: { fineAt: number },
    sung: { time: number; note: number; midi: number },
  ): number {
    const off = centsFrom(sung.midi, sung.note)
    if (Math.abs(off) <= TOLERANCE_CENTS || fine.length === 0) return off
    const { time } = sung
    if (time < fine[from.fineAt][0]) from.fineAt = 0
    while (from.fineAt + 1 < fine.length && fine[from.fineAt + 1][0] <= time)
      from.fineAt += 1
    for (
      let at = Math.max(0, from.fineAt - 1);
      at <= from.fineAt + 1;
      at += 1
    ) {
      if (at >= fine.length) break
      const [t0, t1, pitch] = fine[at]
      if (time < t0 - FINE_SLACK || time > t1 + FINE_SLACK) continue
      const fineOff = centsFrom(sung.midi, pitch)
      if (Math.abs(fineOff) <= TOLERANCE_CENTS) return fineOff
    }
    return off
  }

  /** Judges a reading as if this were the delay. */
  function judge(
    one: (typeof tries)[number],
    { position, midi }: { position: number; midi: number },
  ): void {
    const time = position - one.lag
    if (time < 0) return
    const note = noteAt(one, time)
    const sings = note > 0 && midi > 0
    const off = sings ? offBy(one, { time, note, midi }) : 0
    // The engine gets the voice as far off the note as it is off what it was
    // sung to.
    one.engine.push(time, hertz(note), hertz(sings ? note + off / 100 : midi))
    if (sings && Math.abs(off) <= TOLERANCE_CENTS) one.onNote += 1
  }

  function takeBestDelay(): void {
    for (const one of tries)
      if (
        one.onNote >= MIN_ON_NOTE &&
        one.onNote > best.onNote * CLEARLY_BETTER
      )
        best = one
  }

  function draw(position: number, midi: number): void {
    // A longer delay taking over mustn't draw the voice back over itself.
    const sungFor = position - best.lag
    if (midi === 0 || sungFor <= trailEnd) return
    trailEnd = sungFor
    const note = noteAt(drawnFrom, sungFor)
    const off = note === 0 ? 0 : offBy(drawnFrom, { time: sungFor, note, midi })
    const drawn = note === 0 ? midi : note + drawnOff(off) / 100
    trail.push([sungFor, drawn + moved])
  }

  return {
    hear(position, sung) {
      const midi = sung > 0 ? sung - moved : 0
      voiced = voiced || midi > 0
      heard.push({ position, midi, moved })
      for (const one of tries) judge(one, { position, midi })
      takeBestDelay()
      draw(position, midi)
    },
    move(semitones) {
      moved += semitones
    },
    takeTrail() {
      const taken = trail
      trail = []
      return taken
    },
    score() {
      if (!voiced) return null
      const { notesTotal, notesHit } = best.engine.noteStats()
      return notesTotal < MIN_NOTES
        ? null
        : Math.round((notesHit / notesTotal) * 100)
    },
    lag: () => best.lag,
    print() {
      if (inOrder.length === 0) return []
      const from = { at: 0, fineAt: 0 }
      return printPoints(
        heard.map(({ position, midi }) => {
          const time = position - best.lag
          const note = midi === 0 ? 0 : noteAt(from, time)
          const off = note === 0 ? Infinity : offBy(from, { time, note, midi })
          return { time, midi, hit: Math.abs(off) <= TOLERANCE_CENTS }
        }),
      )
    },
    sung: () =>
      heard
        .filter(({ midi }) => midi > 0)
        .map((each) => each.midi + each.moved),
  }
}
