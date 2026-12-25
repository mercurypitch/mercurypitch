// ============================================================
// The drills the volume hint watches: each says when a run was stopped
// ============================================================
//
// The hint comes to who gave a drill up at its start (unheard-hint.ts), and
// only the drill can tell the shell that a run was stopped. One that keeps it
// to itself never brings the hint, and nothing else shows it: the Arpeggio
// Jumper did, as it draws its own card for a stopped run. Each drill is opened
// here on a run that is over, and asked.

import { cleanup, render } from '@solidjs/testing-library'
import type { Component, ComponentProps } from 'solid-js'
import { mergeProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AudioEngine } from '@/lib/audio-engine'
import { stoppedEarlyMark } from '@/lib/domain/exercise-contracts'
import type { PracticeEngine } from '@/lib/practice-engine'
import type * as history from '@/stores/exercise-history-store'
import ArpeggioJumperExercise from './arpeggio-jumper/ArpeggioJumperExercise'
import CallResponseExercise from './call-response/CallResponseExercise'
import ChordStackerExercise from './chord-stacker/ChordStackerExercise'
import DroneIntonationExercise from './drone-intonation/DroneIntonationExercise'
import DynamicSwellExercise from './dynamic-swell/DynamicSwellExercise'
import type * as shell from './ExerciseShell'
import IntervalTrainerExercise from './interval-trainer/IntervalTrainerExercise'
import MirrorMelodyExercise from './mirror-melody/MirrorMelodyExercise'
import RoutineRunnerExercise from './routine-runner/RoutineRunnerExercise'
import ScaleRunnerExercise from './scale-runner/ScaleRunnerExercise'
import SingInTimeExercise from './sing-in-time/SingInTimeExercise'
import SirenExercise from './siren/SirenExercise'
import StaccatoPrecisionExercise from './staccato-precision/StaccatoPrecisionExercise'
import type { ExerciseResult } from './types'
import { PLAYS_IN_A_RUN } from './unheard-hint'

type Drill = Component<{
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
}>

const DRILLS: [string, Drill][] = [
  ['Arpeggio Jumper', ArpeggioJumperExercise],
  ['Call & Response', CallResponseExercise],
  ['Chord Stacker', ChordStackerExercise],
  ['Drone Intonation', DroneIntonationExercise],
  ['Dynamic Swell', DynamicSwellExercise],
  ['Interval Trainer', IntervalTrainerExercise],
  ['Mirror Melody', MirrorMelodyExercise],
  ['Routine Runner', RoutineRunnerExercise],
  ['Scale Runner', ScaleRunnerExercise],
  ['Sing It in Time', SingInTimeExercise],
  ['Siren', SirenExercise],
  ['Staccato Precision', StaccatoPrecisionExercise],
]

type Told = ComponentProps<typeof shell.ExerciseShell>

const { page } = vi.hoisted(() => ({
  page: {
    /** The run that is over, for the drill to open on. */
    result: null as ExerciseResult | null,
    /** What the drill has told the shell. */
    told: null as Told | null,
  },
}))

vi.mock('./ExerciseShell', async (original) => ({
  ...(await original<typeof shell>()),
  ExerciseShell: (props: Told) => {
    page.told = mergeProps(props)
    return null
  },
}))
vi.mock('./use-base-exercise', () => ({
  useBaseExercise: () => ({
    state: () => ({
      status: 'complete',
      currentScore: 0,
      elapsedMs: 0,
      metrics: {},
    }),
    start: vi.fn(async () => true),
    reset: vi.fn(),
    error: () => null,
    result: () => page.result,
    pitchHistory: () => [],
    currentPitch: () => null,
    _registerDispose: vi.fn(),
    _setTargetPitch: vi.fn(),
    _setRunning: vi.fn(),
    _updateScore: vi.fn(),
    _updateMetrics: vi.fn(),
    _completeWithResult: vi.fn(),
    _getElapsed: () => 0,
  }),
}))
vi.mock('@/stores/exercise-history-store', async (original) => ({
  ...(await original<typeof history>()),
  recordExerciseResult: vi.fn(),
}))

/** The drill opened on a run that is over, and what it tells the shell. */
function open(Drill: Drill, stopped: boolean) {
  page.result = {
    type: 'interval-trainer',
    score: 50,
    metrics: stoppedEarlyMark(stopped),
    completedAt: 7,
  }
  page.told = null
  render(() => (
    <Drill
      audioEngine={{} as AudioEngine}
      practiceEngine={{} as PracticeEngine}
      onBack={() => {}}
    />
  ))
  return page.told as Told | null
}

afterEach(cleanup)

describe('a drill the volume hint watches', () => {
  it.each(DRILLS)('%s says which run was stopped', (_name, Drill) => {
    const stopped = open(Drill, true)?.resultStoppedEarly?.()
    cleanup()
    const whole = open(Drill, false)?.resultStoppedEarly?.()

    expect([stopped, whole]).toEqual([true, false])
  })

  it('is one of these, so that none is left unasked', () => {
    const asked = DRILLS.map(([, Drill]) => open(Drill, false)?.type)

    expect(new Set(asked)).toEqual(PLAYS_IN_A_RUN)
  })
})
