// ============================================================
// Mic marks: what the microphone heard, held against the notes asked for
// ============================================================
//
// Guitar Night's recorder and its matching (guitar-live-score.ts), with the
// settings measured there, for the notes struck one at a time. A chord is
// known by its whole sound instead (chord-marks.ts), and lands as one.
//
// THE PHONE HEARS ITSELF. Through its speaker the parts underneath reach the
// microphone as the player's instrument does, and no matching can tell whose
// note it was. So a room that listens plays nothing with a pitch through the
// speaker, only the drums (room-listening.ts). Measured on the room's own
// piece, rendered, the speaker as loud as the guitar: with every part playing
// half of the notes played right were found, with the drums alone all of them.

import { guitarScoreEngineTuning } from '@/features/guitar-night/guitar-score-tuning'
import { pianoTempoBeatToSeconds } from '@/features/piano/runtime/piano-tempo-map'
import type { GuitarLiveScoreEngine } from '@/lib/guitar/guitar-live-score'
import { createGuitarLiveScoreEngine } from '@/lib/guitar/guitar-live-score'
import type { GuitarTakeRecorder } from '@/lib/guitar/guitar-take-recorder'
import { createGuitarTakeRecorder } from '@/lib/guitar/guitar-take-recorder'
import type { GuitarInputPitch } from '@/lib/guitar/input-events'
import { attachPitchToLatestAttack } from '@/lib/guitar/input-events'
import type { RoomScore, ScoreNote } from '../run/room-score'
import { firstFrom } from '../run/room-score'
import type { RunLedger } from '../run/run-ledger'
import type { RunMarker } from '../run/run-marker'
import type { ChordMarks } from './chord-marks'
import { createChordMarks } from './chord-marks'
import type { EarReading, EarStrike, OpenEar } from './room-ear'
import { strokesOf } from './strokes'

export interface MicMarksOptions {
  readonly ear: () => OpenEar | null
  readonly ledger: Pick<RunLedger, 'mark' | 'notePlayed'>
  /** Of the notes asked for, those one microphone can answer for. */
  readonly within?: (notes: readonly ScoreNote[]) => readonly ScoreNote[]
  /** The delay measured on this input, in seconds; 0 where none was. */
  readonly delay: (deviceId: string | null) => number
  /** Notes asked for were just heard; the count may follow a moment later. */
  readonly onHeard?: (notes: readonly ScoreNote[]) => void
}

const SOURCE = 'microphone'
/** A named note this clear is a note somebody played. */
const CLEAR = 0.6
/** Readings without a note after which the next one is a new note. */
const GONE_AFTER = 3
/** Found in the window, not on the audio thread: this much louder. */
const RISE = 1.75
const AUDIBLE = 0.025
const RESTRIKE_S = 0.08
/**
 * How often the window is read, in seconds. The reading is the dearest thing
 * the room does in a frame, and the highway needs the rest of it.
 */
const READ_EVERY_S = 0.03
/** Steps in which what is still open is asked about at the end. */
const LAST_STEPS = 8

interface Stretch {
  readonly ear: OpenEar
  readonly speed: number
  /** What was heard was played this many seconds before. */
  readonly delay: number
  /** Audio clock seconds it opens at, a little before its first beat. */
  readonly startsAt: number
  /** Struck since then and before it was made: the player came in early. */
  readonly early: EarStrike[]
  readonly recorder: GuitarTakeRecorder
  readonly engine: GuitarLiveScoreEngine
  readonly chords: ChordMarks
  readonly notes: ReadonlyMap<string, ScoreNote>
  readonly order: readonly ScoreNote[]
  readonly secondsOf: (beat: number) => number
}

/** The same note in any octave. */
const sameName = (left: number, right: number): boolean =>
  (left - right) % 12 === 0

export function createMicMarks(options: MicMarksOptions): RunMarker {
  const { ledger } = options
  const tuning = guitarScoreEngineTuning(SOURCE)
  /** As early as a note may be. */
  const lead = tuning.matchToleranceMs / 1000
  let score: RoomScore | null = null
  /** The beat the next stretch begins at. */
  let from = 0
  let stretch: Stretch | null = null
  let stretches = 0
  let held: number | null = null
  let quiet = 0
  let level = 0.008
  let lastStrikeAt = -1
  let readAt = 0
  /** The first note of the stretch a strike now could still be for. */
  let within = 0
  /** Nothing has been asked for yet since play was pressed. */
  let isStart = false
  /** Nor has anything been listened to. */
  let isFirst = false
  let entered = new Set<string>()
  let lit = new Set<string>()

  const open = (ear: OpenEar, beat: number, speed: number): Stretch | null => {
    if (score === null || beat >= score.totalBeats) return null
    const map = score.tempoMap
    const origin = pianoTempoBeatToSeconds(map, from)
    const secondsOf = (at: number): number =>
      lead + (pianoTempoBeatToSeconds(map, at) - origin) / speed
    const answers = options.within?.(score.asked) ?? score.asked
    const asked = answers.slice(firstFrom(answers, from))
    const strokes = strokesOf(asked)
    const order = strokes.flatMap(({ notes }) =>
      notes.length === 1 ? notes : [],
    )
    stretches += 1
    const startsAt = Math.max(0, ear.now() - secondsOf(beat))
    const delay = Math.max(0, options.delay(ear.deviceId))
    // What was struck before a song starts is for its first note, if it is as
    // near to it as a note may be. Taken up midway, it was for the last one.
    const early = ear
      .strikes()
      .filter(
        ({ atFrame }) =>
          isStart && atFrame / ear.sampleRate - delay >= startsAt,
      )
    isStart = false
    const pitches = asked.map(({ midi }) => midi)
    if (pitches.length > 0)
      ear.reach(
        pitches.reduce((low, midi) => Math.min(low, midi)),
        pitches.reduce((high, midi) => Math.max(high, midi)),
      )
    within = 0
    readAt = 0
    return {
      ear,
      speed,
      delay,
      startsAt,
      early,
      order,
      secondsOf,
      notes: new Map(order.map((note) => [note.id, note])),
      recorder: createGuitarTakeRecorder({
        takeId: `room-${stretches}`,
        startedAtSeconds: startsAt,
        sampleRate: ear.sampleRate,
        latency: {
          seconds: delay,
          provenance: delay > 0 ? 'stored-round-trip' : 'none',
          uncertaintySeconds: null,
        },
        input: {
          kind: SOURCE,
          requestedDeviceId: null,
          activeDeviceId: ear.deviceId,
          activeDeviceLabel: null,
        },
        attackTimingSource: ear.exact ? 'audio-clock' : 'frame-loop',
      }),
      chords: createChordMarks({
        chords: strokes.filter(({ notes }) => notes.length > 1),
        strokes: strokes.map(({ startBeat }) => secondsOf(startBeat)),
        secondsOf,
        early: tuning.matchToleranceMs / 1000,
        late: tuning.lateToleranceMs / 1000,
        onMark(notes, mark) {
          if (mark === 'landed') {
            ledger.notePlayed()
            options.onHeard?.(notes)
          }
          for (const note of notes) ledger.mark(note, mark)
        },
      }),
      engine: createGuitarLiveScoreEngine({
        source: {
          referenceId: 'room',
          trackId: 'room',
          // It counts from its first beat, which here is where the lead starts.
          range: { startBeat: from - 1, endBeat: score.totalBeats },
        },
        sampleRate: ear.sampleRate,
        beatToSeconds: (at) => (at < from ? 0 : secondsOf(at)),
        targets: order,
        inputKind: SOURCE,
        ...tuning,
      }),
    }
  }

  const enter = (now: Stretch, through: number): void => {
    const seen = now.engine.sample(
      now.recorder.snapshot(),
      Math.max(0, Math.round(through * now.ear.sampleRate)),
      null,
    )
    now.chords.pass(through)
    for (const judged of seen.recentJudgments) {
      if (judged.outcome === 'skipped' || entered.has(judged.targetId)) continue
      entered.add(judged.targetId)
      const note = now.notes.get(judged.targetId)
      if (note === undefined) continue
      ledger.mark(note, judged.outcome === 'hit' ? 'landed' : 'missed')
    }
  }

  /** Says at once that a note was heard; the count waits for its window. */
  const light = (now: Stretch, pitch: GuitarInputPitch, at: number): void => {
    if (options.onHeard === undefined || pitch.clarity < CLEAR) return
    let nearest: ScoreNote | null = null
    let least = Number.POSITIVE_INFINITY
    for (let index = within; index < now.order.length; index += 1) {
      const note = now.order[index]!
      const late = at - now.startsAt - now.secondsOf(note.startBeat)
      if (late < -tuning.matchToleranceMs / 1000) break
      if (late > tuning.lateToleranceMs / 1000) {
        within = index + 1
        continue
      }
      if (lit.has(note.id)) continue
      const apart = Math.abs(pitch.midi - note.midi)
      if (apart > 12 || !sameName(pitch.midi, note.midi)) continue
      if (Math.abs(late) >= least) continue
      least = Math.abs(late)
      nearest = note
    }
    if (nearest === null) return
    lit.add(nearest.id)
    options.onHeard([nearest])
  }

  const hearPitch = (
    now: Stretch,
    heard: EarReading,
    pitch: GuitarInputPitch,
  ) => {
    const { recorder, ear } = now
    if (pitch.clarity >= CLEAR) ledger.notePlayed()
    const clock = {
      kind: 'frame-loop' as const,
      observedAt: heard.to,
      windowStartAt: heard.from,
      sampleRate: ear.sampleRate,
      windowFrames: heard.frames,
    }
    const common = {
      source: SOURCE,
      voiceId: null,
      level: heard.level,
    } as const
    const at = heard.from - now.delay
    const struck =
      !ear.exact &&
      heard.level > level * RISE &&
      heard.level > AUDIBLE &&
      (held !== pitch.midi || at - lastStrikeAt >= RESTRIKE_S)
    if (struck) {
      lastStrikeAt = at
      held = pitch.midi
      now.chords.struck(at - now.startsAt)
      recorder.append({ ...common, kind: 'attack', clock, pitch })
      light(now, pitch, at)
      return
    }
    const { events } = recorder.snapshot()
    const attached = attachPitchToLatestAttack(events, pitch, at)
    if (attached !== events) {
      const named = attached.findLast(({ kind }) => kind === 'attack')
      if (named !== undefined) recorder.replace(named.id, named)
      held = pitch.midi
      light(now, pitch, named?.at ?? at)
    } else if (isFirst && ear.exact) {
      // It rang before the song did, and answers for nothing in it.
      held = pitch.midi
    } else if (held !== pitch.midi) {
      // A hammer-on, a slide, or a strike too soft to be found.
      held = pitch.midi
      recorder.append({ ...common, kind: 'pitch-change', clock, pitch })
      light(now, pitch, at)
    }
  }

  /** What was heard at `at` on the audio clock, on the stretch's own. */
  const playedAt = (now: Stretch, at: number): number =>
    at - now.startsAt - now.delay

  const hear = (now: Stretch): void => {
    const { ear, recorder, chords } = now
    const strikes = [...now.early.splice(0), ...ear.strikes()]
    for (const { atFrame, level: struck } of strikes) {
      chords.struck(playedAt(now, atFrame / ear.sampleRate))
      recorder.append({
        kind: 'attack',
        source: SOURCE,
        voiceId: null,
        level: struck,
        clock: {
          kind: 'audio-worklet',
          atFrame,
          sampleRate: ear.sampleRate,
        },
        pitch: null,
      })
    }
    const at = playedAt(now, ear.now())
    if (chords.waits(at)) chords.heard(at, ear.octave())
    const heard = ear.read()
    if (heard.pitch === null) {
      quiet += 1
      if (quiet >= GONE_AFTER) held = null
    } else {
      quiet = 0
      hearPitch(now, heard, heard.pitch)
    }
    isFirst = false
    level = level * 0.9 + heard.level * 0.1
  }

  const drop = (beat: number): void => {
    stretch = null
    from = beat
  }

  return {
    begin(next, beat) {
      score = next
      from = beat
      stretch = null
      isStart = true
      isFirst = true
      held = null
      quiet = 0
      entered = new Set()
      lit = new Set()
    },
    frame(beat, speed) {
      const ear = options.ear()
      if (ear === null) {
        if (stretch !== null) drop(beat)
        from = beat
        return
      }
      if (stretch !== null && (stretch.ear !== ear || stretch.speed !== speed))
        drop(beat)
      stretch ??= open(ear, beat, speed)
      if (stretch === null || ear.now() - readAt < READ_EVERY_S) return
      readAt = ear.now()
      hear(stretch)
      enter(stretch, playedAt(stretch, readAt))
    },
    rest(beat) {
      drop(beat)
    },
    finish() {
      const last = stretch
      stretch = null
      if (last === null || score === null) return
      hear(last)
      const end = last.secondsOf(score.totalBeats)
      const now = Math.min(end, last.ear.now() - last.startsAt)
      // A few at a time: the engine keeps only its last judgments.
      const reach = tuning.lateToleranceMs / 1000
      for (let step = 1; step < LAST_STEPS; step += 1)
        enter(last, now + (reach * step) / LAST_STEPS)
      last.recorder.complete(last.startsAt + now)
      enter(last, end + reach)
      last.chords.pass(Number.POSITIVE_INFINITY)
    },
  }
}
