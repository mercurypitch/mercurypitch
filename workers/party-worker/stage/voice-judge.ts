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
//
// With the original singer on, the phone hears the artist from the TV, and
// would take that for the guest. What it hears then is drawn and doesn't count,
// and a song sung with the artist all through has no score.

import { createPitchCompareEngine, foldCentsToOctave, } from '@/lib/pitch-compare-engine'
import type { TvStageNote, TvStageReading } from '@/lib/tv-stage/protocol'
import type { PrintPoint } from '../client/voice-print'
import { printPoints } from '../client/voice-print'
import type { FinePitch } from './fine-pitches'

/** The delays tried, in seconds: up to 1.0 s for slow soundbars and relays.
 * Longer windows risk aligning off-key singing with earlier notes. */
const LAGS = Array.from({ length: 26 }, (_, n) => n * 0.04)
/** What a TV and a phone in one room come to, until the voice says otherwise. */
const USUAL_LAG = LAGS.indexOf(0.16)
/** Another delay takes over once it fits this much better. */
const CLEARLY_BETTER = 1.03
/** Two seconds on the notes before a delay may take over. */
const MIN_ON_NOTE_SEC = 2
/** Largest time step treated as continuous playback (not a seek or drop). */
const MAX_STEP_SEC = 0.5
/** A semitone either way: a party, not an exam. */
const TOLERANCE_CENTS = 100
/** Shorter notes go by too fast to judge anyone at a party by. */
const SHORTEST_NOTE_MS = 250
const SHORTEST_NOTE_SEC = SHORTEST_NOTE_MS / 1000
/** The share of a note that has to be sung on it. */
const ENOUGH_OF_A_NOTE = 0.4
/** A fine pitch counts this long before and after its time, in seconds. */
const FINE_SLACK = 0.08
/** Below this many notes, or below a third of the notes that went by, the share
 * jumps about too much to show. */
const MIN_NOTES = 5
/** Below this much counted singing, a cough or brief noise isn't scored 0%. */
const MIN_VOICED_SEC = 1
const MIN_VOICED_NOTES = 3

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

export interface VoiceSummary {
  /** Judgeable notes that went by while the song played. */
  passed: number
  /** Notes counted without the original singer. */
  counted: number
  /** Counted notes hit. */
  hit: number
  /** Song seconds played with the original singer heard. */
  originalSec: number
  /** Delay in use, in seconds. */
  lag: number
  /** Enough voice was heard for a voiceprint, with or without the original. */
  heard: boolean
  /** Judgeable notes that went by without being counted. */
  uncounted: number
  /** Subset of `uncounted` where the original singer sounded. */
  uncountedByOriginal: number
}

/** Why an unscored end screen opens: the original singer only when uncounted
 * notes kept the song from a score and the original singer caused most of them;
 * otherwise too few notes. */
export function unscoredReason(
  summary: VoiceSummary,
): 'original' | 'few' | null {
  if (!summary.heard) return null
  const open = summary.passed - summary.uncounted
  const blockedByUncounted =
    summary.passed >= MIN_NOTES &&
    (open < MIN_NOTES || open * 3 < summary.passed)
  if (
    blockedByUncounted &&
    summary.uncountedByOriginal > 0 &&
    summary.uncountedByOriginal * 2 > summary.uncounted
  ) {
    return 'original'
  }
  return 'few'
}

/** One TV log line at the end of a song, with no song name. */
export function voiceEndLine({
  passed,
  counted,
  hit,
  originalSec,
  lag,
}: VoiceSummary): string {
  return `voice end: ${passed} passed, ${counted} counted, ${hit} hit, ${originalSec.toFixed(1)} s original, ${lag.toFixed(2)} s delay`
}

export interface VoiceJudge {
  /** Playback passed `position` seconds, whether or not a mic is connected. */
  pass(position: number, withOriginal?: boolean): void
  /** The pitch heard when the song was at `position` seconds, 0 for none. One
   * that doesn't `count` is only drawn and kept for the voiceprint. */
  hear(position: number, midi: number, counts?: boolean): void
  /** The singer's pitch since the last call, at the times it was sung for. */
  takeTrail(): TvStageReading[]
  /** The notes hit so far, 0 to 100, or null before there is enough to judge. */
  score(): number | null
  /** Counts and timing at the end of a song. */
  summary(): VoiceSummary
  /** The delay in use, in seconds. */
  lag(): number
  /** The singer's voice through the song, and where it was on the note. */
  print(): PrintPoint[]
  /** Every pitch sung, as it was heard: in the singer's own octave. */
  sung(): number[]
}

/** Cents from a pitch, in whichever octave is nearest. */
const centsFrom = (midi: number, target: number): number =>
  foldCentsToOctave((midi - target) * 100)

interface NoteCursor {
  at: number
}

function noteIndexAt(
  inOrder: readonly TvStageNote[],
  from: NoteCursor,
  time: number,
): number {
  if (inOrder.length === 0) return -1
  if (time < inOrder[from.at].t0) from.at = 0
  while (from.at + 1 < inOrder.length && inOrder[from.at + 1].t0 <= time)
    from.at += 1
  const note = inOrder[from.at]
  return time >= note.t0 && time < note.t1 ? from.at : -1
}

/** How far the voice is from what is sung at `time`: from the note, or from
 * the fine pitch it is on. */
function offBy(
  fine: readonly FinePitch[],
  from: { fineAt: number },
  sung: { time: number; note: number; midi: number },
): number {
  const off = centsFrom(sung.midi, sung.note)
  if (Math.abs(off) <= TOLERANCE_CENTS || fine.length === 0) return off
  const { time } = sung
  if (time < fine[from.fineAt][0]) from.fineAt = 0
  while (from.fineAt + 1 < fine.length && fine[from.fineAt + 1][0] <= time)
    from.fineAt += 1
  const last = Math.min(fine.length - 1, from.fineAt + 1)
  for (let at = Math.max(0, from.fineAt - 1); at <= last; at += 1) {
    const [t0, t1, pitch] = fine[at]
    if (time >= t0 - FINE_SLACK && time <= t1 + FINE_SLACK) {
      const fineOff = centsFrom(sung.midi, pitch)
      if (Math.abs(fineOff) <= TOLERANCE_CENTS) return fineOff
    }
  }
  return off
}

interface DelayTry {
  lag: number
  onNoteSec: number
  at: number
  fineAt: number
  open: boolean
  lastTime: number
  engine: ReturnType<typeof createPitchCompareEngine>
}

function closeTry(one: DelayTry): void {
  if (!one.open) return
  one.engine.push(one.lastTime, 0, 0)
  one.open = false
}

/** Advances a try's monotonic clock, closing its active segment across seeks
 * and drops, and returns the clamped time and step since the previous reading. */
function advanceTry(one: DelayTry, time: number): { t: number; step: number } {
  if (one.lastTime >= 0 && time < one.lastTime - MAX_STEP_SEC) {
    closeTry(one)
    one.lastTime = -1
  }
  const hasPrev = one.lastTime >= 0
  const t = hasPrev ? Math.max(time, one.lastTime) : time
  const gap = hasPrev ? t - one.lastTime : 0
  if (gap > MAX_STEP_SEC) closeTry(one)
  return { t, step: !hasPrev || gap > MAX_STEP_SEC ? 1 / 30 : gap }
}

/** Tracks judgeable notes that went by, which ones had counted readings from
 * this singer (at any reading rate), which went uncounted while the original
 * singer sounded, and song seconds spent with the original singer. */
function createSongProgress(inOrder: readonly TvStageNote[]) {
  const passFrom: NoteCursor = { at: 0 }
  const hearFrom: NoteCursor = { at: 0 }
  const noteFirst = new Float64Array(inOrder.length).fill(Number.NaN)
  const notePassed = new Uint8Array(inOrder.length)
  const countedReads = new Uint16Array(inOrder.length)
  const origReads = new Uint16Array(inOrder.length)
  const origPass = new Uint8Array(inOrder.length)
  const noteVoiced = new Uint8Array(inOrder.length)
  let lastTrackPos: number | null = null
  let originalSec = 0

  function visitPass(time: number, withOriginal: boolean): void {
    if (time < 0) return
    const idx = noteIndexAt(inOrder, passFrom, time)
    if (idx < 0 || inOrder[idx].t1 - inOrder[idx].t0 < SHORTEST_NOTE_SEC) return
    if (withOriginal) origPass[idx] = 1
    if (notePassed[idx] === 1) return
    const first = noteFirst[idx]
    if (Number.isNaN(first) || time < first) {
      noteFirst[idx] = time
      return
    }
    if (time - first >= SHORTEST_NOTE_SEC) notePassed[idx] = 1
  }

  function visitHear(time: number, counts: boolean, voiced: boolean): void {
    if (time < 0) return
    const idx = noteIndexAt(inOrder, hearFrom, time)
    if (idx < 0 || inOrder[idx].t1 - inOrder[idx].t0 < SHORTEST_NOTE_SEC) return
    notePassed[idx] = 1
    if (counts) {
      if (countedReads[idx] < 65535) countedReads[idx] += 1
      if (voiced) noteVoiced[idx] = 1
    } else if (origReads[idx] < 65535) {
      origReads[idx] += 1
    }
  }

  function trackOriginal(position: number, isOriginal: boolean): void {
    if (lastTrackPos !== null) {
      const dt = position - lastTrackPos
      if (dt > 0 && dt <= MAX_STEP_SEC) {
        if (isOriginal) originalSec += dt
        lastTrackPos = position
        return
      }
      if (dt <= 0 && dt >= -MAX_STEP_SEC) return
    }
    lastTrackPos = position
  }

  function counts() {
    let passed = 0
    let counted = 0
    let voiced = 0
    let uncounted = 0
    let uncountedByOriginal = 0
    for (let i = 0; i < inOrder.length; i += 1) {
      if (notePassed[i] === 0) continue
      passed += 1
      if (countedReads[i] > 0 && countedReads[i] >= origReads[i]) {
        counted += 1
        if (noteVoiced[i] === 1) voiced += 1
      } else {
        uncounted += 1
        if (origReads[i] > 0 || origPass[i] === 1) uncountedByOriginal += 1
      }
    }
    return { passed, counted, voiced, uncounted, uncountedByOriginal }
  }

  return {
    visitPass,
    visitHear,
    trackOriginal,
    counts,
    originalSec: () => originalSec,
  }
}

export function createVoiceJudge(
  notes: readonly TvStageNote[],
  finePitches: readonly FinePitch[] = [],
): VoiceJudge {
  const inOrder = [...notes].sort((a, b) => a.t0 - b.t0)
  const fine = [...finePitches].sort((a, b) => a[0] - b[0])
  const tries: DelayTry[] = LAGS.map((lag) => ({
    lag,
    onNoteSec: 0,
    at: 0,
    fineAt: 0,
    open: false,
    lastTime: -1,
    engine: createPitchCompareEngine({
      toleranceCents: TOLERANCE_CENTS,
      minNoteMs: SHORTEST_NOTE_MS,
      noteHitRatio: ENOUGH_OF_A_NOTE,
    }),
  }))
  let best = tries[USUAL_LAG]
  const drawnFrom = { at: 0, fineAt: 0 }
  const progress = createSongProgress(inOrder)
  let trail: TvStageReading[] = []
  let trailEnd = 0
  let voicedCountedSec = 0
  let lastCountedPos: number | null = null
  /** Everything heard (with or without the original singer), by song time. */
  const heard: { position: number; midi: number; counts: boolean }[] = []

  const noteAt = (from: NoteCursor, time: number): number => {
    const idx = noteIndexAt(inOrder, from, time)
    return idx < 0 ? 0 : inOrder[idx].midi
  }

  /** Judges a reading as if this were the delay. */
  function judge(
    one: DelayTry,
    { position, midi }: { position: number; midi: number },
  ): void {
    const time = position - one.lag
    if (time < 0) return
    const { t, step } = advanceTry(one, time)
    const note = noteAt(one, t)
    const sings = note > 0 && midi > 0
    const off = sings ? offBy(fine, one, { time: t, note, midi }) : 0
    // The engine gets the voice as far off the note as it is off what it was
    // sung to.
    one.engine.push(t, hertz(note), hertz(sings ? note + off / 100 : midi))
    one.open = note > 0
    if (sings && Math.abs(off) <= TOLERANCE_CENTS) one.onNoteSec += step
    one.lastTime = t
  }

  function takeBestDelay(): void {
    for (const one of tries)
      if (
        one.onNoteSec >= MIN_ON_NOTE_SEC &&
        one.onNoteSec > best.onNoteSec * CLEARLY_BETTER
      )
        best = one
  }

  function draw(position: number, midi: number): void {
    // A longer delay taking over mustn't draw the voice back over itself.
    const sungFor = position - best.lag
    if (midi === 0 || sungFor <= trailEnd) return
    trailEnd = sungFor
    const note = noteAt(drawnFrom, sungFor)
    const off =
      note === 0 ? 0 : offBy(fine, drawnFrom, { time: sungFor, note, midi })
    trail.push([sungFor, note === 0 ? midi : note + drawnOff(off) / 100])
  }

  function buildPrint(): PrintPoint[] {
    if (heard.length === 0) return []
    const from = { at: 0, fineAt: 0 }
    const hasNotes = inOrder.length > 0
    return printPoints(
      heard.map(({ position, midi }) => {
        const time = position - best.lag
        if (!hasNotes) return { time, midi, hit: null }
        const note = midi === 0 ? 0 : noteAt(from, time)
        const off =
          note === 0 ? Infinity : offBy(fine, from, { time, note, midi })
        return { time, midi, hit: Math.abs(off) <= TOLERANCE_CENTS }
      }),
    )
  }

  return {
    pass(position, withOriginal = false) {
      progress.trackOriginal(position, withOriginal)
      progress.visitPass(position - best.lag, withOriginal)
    },
    hear(position, midi, counts = true) {
      progress.trackOriginal(position, !counts)
      progress.visitHear(position - best.lag, counts, midi > 0)
      heard.push({ position, midi, counts })
      if (!counts) {
        lastCountedPos = null
        for (const one of tries) closeTry(one)
        draw(position, midi)
        return
      }
      if (midi > 0) {
        const dt = lastCountedPos === null ? 1 / 30 : position - lastCountedPos
        if (dt > 0) voicedCountedSec += Math.min(dt, MAX_STEP_SEC)
      }
      lastCountedPos = position
      for (const one of tries) judge(one, { position, midi })
      takeBestDelay()
      draw(position, midi)
    },
    takeTrail() {
      const taken = trail
      trail = []
      return taken
    },
    score() {
      const { notesTotal, notesHit } = best.engine.noteStats()
      const { passed, counted, voiced } = progress.counts()
      if (voicedCountedSec < MIN_VOICED_SEC || voiced < MIN_VOICED_NOTES)
        return null
      const wentBy = Math.max(passed, notesTotal)
      const covered = Math.max(counted, notesTotal)
      if (notesTotal < MIN_NOTES || covered * 3 < wentBy) return null
      return Math.round((notesHit / notesTotal) * 100)
    },
    summary() {
      const { notesTotal, notesHit } = best.engine.noteStats()
      const { passed, uncounted, uncountedByOriginal } = progress.counts()
      return {
        passed: Math.max(passed, notesTotal),
        counted: notesTotal,
        hit: notesHit,
        originalSec: progress.originalSec(),
        lag: best.lag,
        heard: buildPrint().length > 0,
        uncounted,
        uncountedByOriginal,
      }
    },
    lag: () => best.lag,
    print: buildPrint,
    sung: () =>
      heard
        .filter(({ counts, midi }) => counts && midi > 0)
        .map(({ midi }) => midi),
  }
}
