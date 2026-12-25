// ============================================================
// Piano marks: the keys pressed, held against the notes asked for
// ============================================================
//
// Piano Night's scoring engine decides whether a key was the note, and in
// time (piano-performance-scoring.ts). It is asked on every frame and its
// verdicts go into the run's ledger; its own points are not read.

import type { PianoInputSnapshot, PianoInputState, } from '@/features/piano/input/piano-input-state'
import type { PianoPerformanceScoringEngine, PianoPerformanceScoringUpdate, } from '@/features/piano/runtime/piano-performance-scoring'
import { createPianoPerformanceScoringEngine, PIANO_PERFORMANCE_TIMING_WINDOWS_MS, } from '@/features/piano/runtime/piano-performance-scoring'
import { pianoTempoBeatToSeconds } from '@/features/piano/runtime/piano-tempo-map'
import type { ScoreNote } from '../run/room-score'
import type { RunLedger } from '../run/run-ledger'
import type { RunMarker } from '../run/run-marker'

export function createPianoMarks(
  input: PianoInputState,
  ledger: Pick<RunLedger, 'mark'>,
  now: () => number = () => performance.now(),
): RunMarker {
  let engine: PianoPerformanceScoringEngine | null = null
  let notes = new Map<string | number, ScoreNote>()

  const enter = (update: PianoPerformanceScoringUpdate): void => {
    for (const judgment of update.judgments) {
      const note = notes.get(judgment.noteId)
      if (note === undefined) continue
      ledger.mark(note, judgment.outcome === 'hit' ? 'landed' : 'missed')
    }
  }

  /**
   * The keys that were down already and are nobody's answer. One pressed just
   * before the first beat is: a player comes in a little early, and the first
   * frame comes a little late.
   */
  const heldBefore = (): PianoInputSnapshot => {
    const snapshot = input.snapshot()
    const early = now() - PIANO_PERFORMANCE_TIMING_WINDOWS_MS.good
    return {
      ...snapshot,
      soundingNotes: snapshot.soundingNotes.filter(
        ({ startedAtMs }) => startedAtMs < early,
      ),
    }
  }

  return {
    begin(score, beat) {
      notes = new Map(score.asked.map((note) => [note.id, note]))
      const position = { playheadBeat: beat, input: heldBefore() }
      // A new engine for each stretch: it holds nothing the ledger lacks.
      engine = createPianoPerformanceScoringEngine(
        {
          sourceId: `from ${beat}`,
          notes: score.asked,
          scoreTimeAtBeatMs: (at) =>
            pianoTempoBeatToSeconds(score.tempoMap, at) * 1000,
        },
        position,
      )
      enter(engine.reset(position))
    },
    frame(beat, speed) {
      if (engine === null) return
      const snapshot = input.snapshot()
      enter(
        engine.sample({
          phase: 'playing',
          playheadBeat: beat,
          sampledAtMs: now(),
          playbackRate: speed,
          input: snapshot,
        }),
      )
    },
    finish(beat, speed) {
      if (engine === null) return
      enter(
        engine.sample({
          phase: 'complete',
          playheadBeat: beat,
          sampledAtMs: now(),
          playbackRate: speed,
          input: input.snapshot(),
        }),
      )
      engine = null
    },
    rest(beat) {
      if (engine === null) return
      enter(
        engine.discontinue({
          reason: 'pause',
          playheadBeat: beat,
          input: input.snapshot(),
        }),
      )
      engine = null
    },
  }
}
