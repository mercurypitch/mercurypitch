// ============================================================
// The drills that hold, move or catch one note, screen by screen
// ============================================================
//
// Long Note, Pitch Hold, Vibrato, Slide, Drone Intonation, Siren, Dynamic
// Swell, Staccato Precision and Pitch Pursuit: the real drills in the real
// frame, before a run, at each point of one and after it. The English pins
// and the pseudo-language walk read the same screens.
//
// A test that uses this mocks Merc's gate, the analytics and the tracker's
// canvas; the base exercise and the note dial, for what tone-run.fixture.tsx
// has in their place; and the filing of a result, which would go on after
// the test.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import { clearExerciseLaunchOverride, setExerciseLaunchOverride, } from '@/lib/domain/exercise-launch'
import { setVocalRangePreset } from '@/stores/settings-store'
import type { DroneTuning } from './drone-intonation/drone-tuning'
import { droneTargetMidi, pureOffsetCents, } from './drone-intonation/drone-tuning'
import DroneIntonationExercise from './drone-intonation/DroneIntonationExercise'
import DynamicSwellExercise from './dynamic-swell/DynamicSwellExercise'
import LongNoteExercise from './long-note/LongNoteExercise'
import PitchHoldExercise from './pitch-hold/PitchHoldExercise'
import PitchPursuitExercise from './pitch-pursuit/PitchPursuitExercise'
import SirenExercise from './siren/SirenExercise'
import SlideExercise from './slide/SlideExercise'
import StaccatoPrecisionExercise from './staccato-precision/StaccatoPrecisionExercise'
import { countingIn, notBegun, over, underWay } from './tone-run.fixture'
import type { ExerciseConfig, ExerciseType, GuidedPracticeLaunchConfig, } from './types'
import { EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_LONG_NOTE, EXERCISE_PITCH_HOLD, EXERCISE_PITCH_PURSUIT, EXERCISE_SIREN, EXERCISE_SLIDE, EXERCISE_STACCATO, EXERCISE_VIBRATO, } from './types'
import VibratoExercise from './vibrato/VibratoExercise'

const nothing = (): void => undefined

/** What the app hands a drill: an engine that makes no sound. */
const given = {
  audioEngine: {
    playTone: async () => await Promise.resolve(),
    stopTone: nothing,
  } as never,
  practiceEngine: {} as never,
  onBack: nothing,
}

const DRILLS = {
  longNote: [EXERCISE_LONG_NOTE, () => <LongNoteExercise {...given} />],
  pitchHold: [EXERCISE_PITCH_HOLD, () => <PitchHoldExercise {...given} />],
  vibrato: [EXERCISE_VIBRATO, () => <VibratoExercise {...given} />],
  slide: [EXERCISE_SLIDE, () => <SlideExercise {...given} />],
  drone: [
    EXERCISE_DRONE_INTONATION,
    () => <DroneIntonationExercise {...given} />,
  ],
  siren: [EXERCISE_SIREN, () => <SirenExercise {...given} />],
  swell: [EXERCISE_DYNAMIC_SWELL, () => <DynamicSwellExercise {...given} />],
  staccato: [EXERCISE_STACCATO, () => <StaccatoPrecisionExercise {...given} />],
  pursuit: [EXERCISE_PITCH_PURSUIT, () => <PitchPursuitExercise {...given} />],
} satisfies Record<string, [ExerciseType, () => JSX.Element]>

export type Drill = keyof typeof DRILLS

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  // jsdom draws no canvas, and says so at length each time it is asked.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  notBegun()
  clearExerciseLaunchOverride()
  localStorage.clear()
  setVocalRangePreset('tenor')
}

const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

/** What a launch may ask of a drill. */
type Launch = Omit<ExerciseConfig, 'type'>

/** A drill as it opens, from its card or from a launch that asks for more. */
export function open(drill: Drill, launch?: Launch): HTMLElement {
  const [type, draw] = DRILLS[drill]
  if (launch !== undefined) setExerciseLaunchOverride(type, { type, ...launch })
  return find(render(draw).container, '.exercise-runner')
}

/** Taps a choice of the setup's picker, counted from 0. */
const tap = (shell: HTMLElement, choice: number): HTMLElement => {
  const picker = find(shell, '.exercise-idle-setup [role="group"]')
  const button = picker.querySelectorAll('button')[choice]
  if (button === undefined) throw new Error(`no choice ${choice}`)
  fireEvent.click(button)
  return shell
}

/** What Merc says while the example plays. */
const example = (shell: HTMLElement): HTMLElement => {
  fireEvent.click(find(shell, '.exercise-demo-btn'))
  return find(shell, '.exercise-stage-demo-line')
}

type Moment = Parameters<typeof underWay>

/** A drill with a run at the moment these numbers say. */
const during = (drill: Drill, ...moment: Moment): HTMLElement => {
  const shell = open(drill)
  underWay(...moment)
  return shell
}

/** Merc's line in it, and the sheet under him. */
const lineIn = (drill: Drill, ...moment: Moment): HTMLElement =>
  find(during(drill, ...moment), '.exercise-active-phase')
const sheetIn = (drill: Drill, ...moment: Moment): HTMLElement =>
  find(during(drill, ...moment), '.exercise-active-content')
const footIn = (drill: Drill, ...moment: Moment): HTMLElement =>
  find(during(drill, ...moment), '.exercise-active-footer')
/** How the round before went, in a drill of rounds. */
const lastIn = (drill: Drill, lastRoundScore: number): HTMLElement =>
  find(
    during(drill, { roundsCompleted: 1, lastRoundScore }),
    '.mirror-melody-note-feedback',
  )

/** The drill's line on the card a run ends in. */
const after = (
  drill: Drill,
  metrics: Readonly<Record<string, number>>,
): HTMLElement => {
  const shell = open(drill)
  over(DRILLS[drill][0], metrics)
  return find(shell, '.exercise-result-summary')
}

/** A run of rounds, as its drill files it, and one stopped in its first. */
const ROUNDS = { avgAccuracy: 74, bestRound: 92, roundsCompleted: 6 }
const NO_ROUND = { avgAccuracy: 0, bestRound: 0, roundsCompleted: 0 }

// ── Pitch Hold ──

/** The one guided dose Pitch Hold takes: three holds of five seconds on A4. */
const GUIDED: GuidedPracticeLaunchConfig = {
  assessmentRunId: 'run-guided',
  exercise: {
    exerciseId: EXERCISE_PITCH_HOLD,
    exerciseVersion: '1.0.0',
    configuration: {
      configurationId: 'pitch-hold.guided-pitch-centre',
      configurationVersion: '1.0.0',
    },
  },
  dose: {
    durationMilliseconds: 5000,
    repetitions: 3,
    sets: 1,
    comfortableRangeMidiCents: null,
    demand: 'same',
  },
  stopRuleId: 'guided.stop-on-discomfort-v1',
  targetMidiCents: 6900,
  toleranceCents: 35,
}

const guided = (): HTMLElement => open('pitchHold', { guidedPractice: GUIDED })

/** The count before a hold: with the microphone not open yet, or so many
 *  milliseconds before the recording starts. */
const counted = (remainingMs?: number): HTMLElement => {
  const shell = open('pitchHold')
  fireEvent.click(find(shell, '.exercise-idle-start'))
  if (remainingMs !== undefined) countingIn(remainingMs)
  return find(shell, '.pitch-hold-count-in')
}

// ── Vibrato ──

/** The readouts of a vibrato that was heard: 1 slow and wide, 2 natural, 3
 *  fast and narrow, 4 wide. */
const heard = (classification: 1 | 2 | 3 | 4): HTMLElement =>
  footIn('vibrato', { rateHz: 5.47, depthCents: 42.6, classification })

const styled = (choice: number): HTMLElement =>
  find(tap(open('vibrato'), choice), '.exercise-idle-setup')

// ── Drone Intonation ──

/** The intervals it sings, in semitones over the drone. */
export const SPANS = [0, 3, 4, 5, 7, 12] as const
type Span = (typeof SPANS)[number]

/** The drill's setup in a tuning, on a lesson's intervals or its own. */
export const droneSetup = (tuning: DroneTuning, launch?: Launch): HTMLElement =>
  tap(open('drone', launch), tuning === 'pure' ? 1 : 0)

/** What a run in it asks for, as the brief's second line has it. */
export const droneFacts = (tuning: DroneTuning, launch?: Launch): HTMLElement =>
  find(droneSetup(tuning, launch), '.idle-hint')

/** What Merc says of the example, on a lesson that asks for one interval. */
export const droneExample = (span: Span, tuning: DroneTuning): HTMLElement =>
  example(droneSetup(tuning, { intervals: [span] }))

/** A round over E3, as the controller starts one. */
const droneRound = (span: Span, tuning: DroneTuning) => ({
  phase: 2,
  droneMidi: 52,
  currentMidi: droneTargetMidi(52, span, tuning),
  intervalSemitones: span,
  pureTuning: tuning === 'pure' ? 1 : 0,
  targetCents: tuning === 'pure' ? pureOffsetCents(span) : 0,
  roundsCompleted: 0,
  totalRounds: 6,
})

/** What Merc asks for in it, and the note named on the sheet. */
export const droneAsks = (span: Span, tuning: DroneTuning): HTMLElement =>
  lineIn('drone', droneRound(span, tuning))
export const droneNote = (span: Span, tuning: DroneTuning): HTMLElement =>
  find(during('drone', droneRound(span, tuning)), '.mirror-melody-target-label')

// ── Dynamic Swell ──

/** What is said of a hold sung this loud from one frame to the next. */
const swelled = (...rms: number[]): HTMLElement =>
  find(
    during('swell', { phase: 2, currentMidi: 52 }, { rms }),
    '.swell-dynamics',
  )

// ── Pitch Pursuit ──

/** What a run asks for at a level. */
export const pursuitFacts = (difficulty: number): HTMLElement =>
  find(open('pursuit', { difficulty }), '.idle-hint')

/** A game on its way. A word that pops up goes by itself on the clock, which
 *  stands still here. */
const pursued = (...moments: Moment[]): HTMLElement => {
  vi.useFakeTimers()
  const shell = open('pursuit')
  for (const moment of moments) underWay(...moment)
  return shell
}

export const SCREENS = {
  'long note, before a run': () => open('longNote'),
  'long note, the example': () => example(open('longNote')),
  'long note, a run with nothing measured': () => during('longNote'),
  'long note, a run': () =>
    sheetIn('longNote', {}, { elapsedMs: 3440, midi: 52 }),
  'long note, its readouts': () =>
    footIn('longNote', { pitchStabilityCents: 7, steadyZonePct: 84 }),
  'long note, a run that is over': () =>
    after('longNote', { durationSec: 9.8, pitchStabilityCents: 12 }),
  'long note, a run nobody sang in': () =>
    after('longNote', { durationSec: 10.016, pitchStabilityCents: 0 }),

  'pitch hold, before a run': () => open('pitchHold'),
  'pitch hold, the example': () => example(open('pitchHold')),
  'pitch hold, a guided dose': guided,
  'pitch hold, a guided hold': () => {
    const shell = guided()
    underWay({ zoneRadius: 35, zonePct: 91 }, { elapsedMs: 1200, midi: 69 })
    return find(shell, '.exercise-canvas-area')
  },
  'pitch hold, the microphone is not open yet': () => counted(),
  'pitch hold, three to go': () => counted(3000),
  'pitch hold, two to go': () => counted(1990),
  'pitch hold, one to go': () => counted(980),
  'pitch hold, a run with nothing measured': () => during('pitchHold'),
  'pitch hold, a run': () =>
    sheetIn('pitchHold', { zoneRadius: 38.4 }, { elapsedMs: 6240, midi: 52 }),
  'pitch hold, its readouts': () =>
    footIn('pitchHold', { zoneRadius: 38.4, zonePct: 72 }),
  'pitch hold, a run that is over': () =>
    after('pitchHold', { zonePct: 64, survivedSec: 8.2 }),

  'vibrato, before a run': () => open('vibrato'),
  'vibrato, slow and wide': () => styled(0),
  'vibrato, natural': () => styled(1),
  'vibrato, fine and fast': () => styled(2),
  'vibrato, a run with no voice': () => during('vibrato'),
  'vibrato, a note': () => sheetIn('vibrato', {}, { midi: 52 }),
  'vibrato, a slow one was heard': () => heard(1),
  'vibrato, a natural one was heard': () => heard(2),
  'vibrato, a fast one was heard': () => heard(3),
  'vibrato, a wide one was heard': () => heard(4),
  'vibrato, a run that is over': () =>
    after('vibrato', { rateHz: 5.5, depthCents: 43 }),
  'vibrato, a run with none in it': () =>
    after('vibrato', { rateHz: 0, depthCents: 0 }),

  'slide, before a run': () => open('slide'),
  'slide, the example': () => example(open('slide')),
  'slide, a run with no voice': () => during('slide'),
  'slide, a run': () => sheetIn('slide', {}, { midi: 54 }),
  'slide, its readouts': () =>
    footIn('slide', { smoothness: 66, arrivalAccuracy: 81, slideTimeMs: 350 }),
  'slide, a run that is over': () =>
    after('slide', { smoothness: 71, arrivalAccuracy: 88 }),

  'drone, before a run': () => open('drone'),
  'drone, before a run in pure tuning': () => droneSetup('pure'),
  'drone, before a run on two intervals': () =>
    droneFacts('piano', { intervals: [4, 3] }),
  'drone, before a run on three, pure': () =>
    droneFacts('pure', { intervals: [12, 5, 7] }),
  'drone, a run': () => during('drone', droneRound(4, 'piano')),
  'drone, a pure third': () => sheetIn('drone', droneRound(4, 'pure')),
  'drone, a pure fifth': () => sheetIn('drone', droneRound(7, 'pure')),
  'drone, after the first': () => lastIn('drone', 77),
  'drone, a run that is over': () =>
    after('drone', { ...ROUNDS, pureTuning: 0 }),
  'drone, a pure run that is over': () =>
    after('drone', { ...ROUNDS, pureTuning: 1 }),
  'drone, a run stopped in its first round': () =>
    after('drone', { ...NO_ROUND, pureTuning: 0 }),

  'siren, before a run': () => open('siren'),
  'siren, the example': () => example(open('siren')),
  'siren, a run': () =>
    during('siren', { phase: 1, startMidi: 50, endMidi: 57, currentMidi: 50 }),
  'siren, a breath before it': () =>
    lineIn('siren', { phase: 3, startMidi: 50, endMidi: 57, readyIn: 2 }),
  'siren, a glide': () =>
    lineIn('siren', { phase: 2, startMidi: 50, endMidi: 57 }),
  'siren, the note to reach': () =>
    sheetIn('siren', { phase: 2, startMidi: 50, endMidi: 57, currentMidi: 57 }),
  'siren, after the first': () => lastIn('siren', 68),
  'siren, a run that is over': () => after('siren', ROUNDS),
  'siren, a run stopped in its first round': () => after('siren', NO_ROUND),

  'swell, before a run': () => open('swell'),
  'swell, the example': () => example(open('swell')),
  'swell, a run': () => during('swell', { phase: 1, currentMidi: 52 }),
  'swell, a note to hold': () => lineIn('swell', { phase: 2, currentMidi: 52 }),
  'swell, no swell': () => swelled(0.1, 0.11),
  'swell, some swell': () => swelled(0.1, 0.2),
  'swell, a good swell': () => swelled(0.1, 0.4, 0.1),
  'swell, a big swell': () => swelled(0.05, 0.5, 0.05),
  'swell, after the first': () => lastIn('swell', 83),
  'swell, a run that is over': () => after('swell', ROUNDS),
  'swell, a run stopped in its first round': () => after('swell', NO_ROUND),

  'staccato, before a run': () => open('staccato'),
  'staccato, the example': () => example(open('staccato')),
  'staccato, a run': () => during('staccato', { phase: 1, currentMidi: 52 }),
  'staccato, a note to sing': () =>
    lineIn('staccato', { phase: 2, currentMidi: 52 }),
  'staccato, after the first': () => lastIn('staccato', 59),
  'staccato, a run that is over': () => after('staccato', ROUNDS),
  'staccato, a run stopped in its first round': () =>
    after('staccato', NO_ROUND),

  'pursuit, before a run': () => open('pursuit'),
  'pursuit, a game with nothing in it yet': () => pursued([]),
  'pursuit, a hit and then a miss': () =>
    find(
      pursued(
        [{ hits: 4, misses: 0, combo: 4, totalNotes: 4, plannedNotes: 12 }],
        [
          { hits: 4, misses: 1, combo: 0, totalNotes: 5, plannedNotes: 12 },
          { midi: 52 },
        ],
      ),
      '.exercise-active-content',
    ),
  'pursuit, a game that is over': () =>
    after('pursuit', { hits: 9, totalNotes: 12, accuracy: 75, maxCombo: 5 }),
  'pursuit, a game stopped before a note was due': () =>
    after('pursuit', { hits: 0, accuracy: 0, maxCombo: 0 }),
} satisfies Record<string, () => HTMLElement>

export type Screen = keyof typeof SCREENS
