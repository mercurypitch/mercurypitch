// ============================================================
// The frame every exercise stands in, state by state
// ============================================================
//
// What ExerciseShell draws around a drill: the header, the dose of a guided
// one, the launch (how long, an example, Start), the run with its tracker and
// its Stop, the card it ends in, and the notice that asks for the take. The
// drill is a stand-in whose own few words are GIVEN. The English pins and the
// pseudo-language walk read the same screens.
//
// A test that uses this mocks Merc's gate, the analytics, the tracker's canvas
// (it has words of its own) and the keeping of a take
// (`keepExerciseVoiceTake`), which answers as a screen asks.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { createSignal, splitProps } from 'solid-js'
import { vi } from 'vitest'
import type { ExerciseSessionVoiceTake, ExerciseVoiceCaptureController, ExerciseVoiceCaptureState, } from '@/lib/domain/exercise-voice-capture'
import { encodeVoiceAtlasContour } from '@/lib/voice-contour'
import { resetNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { afterFirstOfThree, haveSung } from '@/tests/helpers/sung-runs'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { keepExerciseVoiceTake } from './exercise-voice-take'
import { ExerciseFeedback } from './ExerciseFeedback'
import type { ExerciseShellProps } from './ExerciseShell'
import { ExerciseShell } from './ExerciseShell'
import type { RunTrace } from './last-run-trace'
import { publishRunTrace } from './last-run-trace'
import LongNoteExercise from './long-note/LongNoteExercise'
import { resetTimerPreference, setCustomTimerSeconds, setTimerMode, stopLabelForTimer, } from './timer-preference'
import type { ExerciseState, ExerciseStatus, GuidedPracticeLaunchConfig, } from './types'
import { EXERCISE_LONG_NOTE, EXERCISE_PITCH_HOLD, EXERCISE_VIBRATO, } from './types'
import { unheardHint } from './unheard-hint'
import { unscoredRunLine } from './unscored-run-line'

/** What the stand-in says itself. */
export const GIVEN = [
  'The drill',
  'The brief',
  'The settings',
  'The example',
  'What was sung',
  'On the stage',
]

const nothing = (): void => undefined

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  // jsdom draws no canvas, and says so at length each time it is asked.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  resetNotifications()
  localStorage.clear()
  resetTimerPreference()
  sang([])
  // The last run's contour stays for whoever asks: one with nothing to draw.
  publishRunTrace({
    type: EXERCISE_VIBRATO,
    completedAt: 0,
    durationMs: 0,
    samples: [],
    targets: [],
  })
  vi.mocked(keepExerciseVoiceTake).mockReset()
}

const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

/** Long Note's scores so far, the newest first. */
const sang = (scores: readonly number[]): void =>
  haveSung(scores.map((score) => ({ type: EXERCISE_LONG_NOTE, score })))

// ── The stand-in ──

interface Drill extends Partial<ExerciseShellProps> {
  /** The score the run ends with. */
  score?: number
  /** What became of the recording of the run. */
  capture?: ExerciseVoiceCaptureState
}

const take: ExerciseSessionVoiceTake = {
  blob: new Blob(['voice'], { type: 'audio/webm' }),
  durationMs: 4200,
  peaks: new Float32Array([0.2, 0.8]),
  capturedAt: '2026-11-15T12:00:00.000Z',
  contour: encodeVoiceAtlasContour([], { source: 'practice-engine-v1' }),
  config: { type: EXERCISE_LONG_NOTE, targetNote: 'E3' },
  result: {
    type: EXERCISE_LONG_NOTE,
    score: 72,
    metrics: {},
    completedAt: Date.UTC(2026, 10, 15, 12),
  },
}

const captured = (
  state: ExerciseVoiceCaptureState,
): ExerciseVoiceCaptureController => {
  const [capture, setCapture] = createSignal(state)
  return {
    state: capture,
    take: () => (capture() === 'ready' ? take : null),
    awaitOutcome: async () => await Promise.resolve({ state: 'ready', take }),
    discard: () => setCapture('idle'),
  }
}

/** A drill in its frame, and what moves its run on. */
const drill = (options: Drill = {}) => {
  // Apart, and not spread: a word the drill reads as it is drawn stays so.
  const [{ score = 72, capture }, given] = splitProps(options, [
    'score',
    'capture',
  ])
  const [status, setStatus] = createSignal<ExerciseStatus>('idle')
  const { container } = render(() => (
    <ExerciseShell
      type={EXERCISE_LONG_NOTE}
      title="The drill"
      status={status}
      currentScore={() => 71.6}
      resultScore={() => (status() === 'complete' ? score : null)}
      voiceCapture={capture === undefined ? undefined : captured(capture)}
      idlePlaceholder={<p>The brief</p>}
      onBack={nothing}
      onStart={nothing}
      activeContent={<p>On the stage</p>}
      onStop={() => setStatus('complete')}
      resultSummary="What was sung"
      onTryAgain={nothing}
      onChangeTarget={nothing}
      {...given}
    />
  ))
  return { shell: find(container, '.exercise-runner'), setStatus }
}

const waiting = (options?: Drill): HTMLElement => drill(options).shell

const running = (options?: Drill): HTMLElement => {
  const { shell, setStatus } = drill(options)
  setStatus('active')
  return shell
}

const finished = (options?: Drill): HTMLElement => {
  const { shell, setStatus } = drill(options)
  setStatus('active')
  setStatus('complete')
  return shell
}

const card = (shell: HTMLElement): HTMLElement =>
  find(shell, '.exercise-result-card')

// ── The launch ──

const withTimer = { autoTimer: { onElapse: nothing } }

const ownLength = (seconds: number): HTMLElement => {
  setTimerMode('custom')
  setCustomTimerSeconds(seconds)
  const shell = waiting(withTimer)
  fireEvent.click(find(shell, '[aria-expanded="false"].exercise-timer-segment'))
  return find(shell, '.exercise-timer-field')
}

const example = {
  play: async () => await new Promise<void>(() => undefined),
  stop: nothing,
  line: () => 'The example',
}

// ── The contour on the card ──

const A3 = 220
const cents = (off: number): number => A3 * 2 ** (off / 1200)

const sungOff = (off: number, targets = [{ t: 0, f: A3 }]): HTMLElement => {
  const trace: RunTrace = {
    type: EXERCISE_LONG_NOTE,
    completedAt: 1,
    durationMs: 3000,
    samples: [
      { t: 0, f: A3 },
      { t: 1.25, f: cents(off) },
    ],
    targets,
  }
  publishRunTrace(trace)
  return find(card(finished()), 'figcaption')
}

// ── A guided dose ──

const DOSE: GuidedPracticeLaunchConfig = {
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
    repetitions: 2,
    sets: 1,
    comfortableRangeMidiCents: null,
    demand: 'same',
  },
  stopRuleId: 'guided.stop-on-discomfort-v1',
  targetMidiCents: 6000,
  toleranceCents: 35,
}

const guided = (options: Drill = {}) => {
  vi.useFakeTimers()
  let elapse = nothing
  const made = drill({
    guidedPractice: DOSE,
    guidedCompletionReady: () => true,
    autoTimer: { onElapse: () => elapse() },
    ...options,
  })
  elapse = () => made.setStatus('complete')
  /** A hold the timer ends. */
  const hold = (): void => {
    made.setStatus('active')
    vi.advanceTimersByTime(6000)
  }
  /** A hold the singer stops. */
  const stop = (): void => {
    made.setStatus('active')
    vi.advanceTimersByTime(1000)
    made.setStatus('complete')
  }
  return { ...made, hold, stop }
}

const guidedStopped = (then: string): HTMLElement => {
  const { shell, stop } = guided()
  stop()
  fireEvent.click(find(shell, then))
  return shell
}

// ── The take ──

const answer = (ok: boolean, roomAvailable = true) =>
  ({ ok, quotaExceeded: false, roomAvailable, value: {} }) as never

/** A finished run whose take the singer asked to keep, once `says` is up. */
const kept = async (
  outcome: Promise<never>,
  says: string,
): Promise<HTMLElement> => {
  vi.mocked(keepExerciseVoiceTake).mockReturnValue(outcome)
  const notice = (): HTMLElement =>
    find(shell, '[data-testid="exercise-take-notice"]')
  const shell = finished({ capture: 'ready' })
  fireEvent.click(find(notice(), 'button'))
  return await vi.waitFor(() => {
    if (notice().dataset.kind !== says) throw new Error(`not ${says} yet`)
    return notice()
  })
}

// ── A microphone that is not allowed ──

/** A real drill, whose start the browser refuses. */
const refused = async (): Promise<HTMLElement> => {
  const { container } = render(() => (
    <LongNoteExercise
      audioEngine={{ stopTone: nothing } as never}
      practiceEngine={
        {
          isMicActive: () => false,
          startMic: async () => await Promise.resolve(false),
          stopMic: nothing,
        } as never
      }
      onBack={nothing}
    />
  ))
  fireEvent.click(find(container, '.exercise-idle-start'))
  return await vi.waitFor(() => find(container, '.exercise-error'))
}

// ── The flash over a run ──

const flashAt = (score: number): HTMLElement => {
  const [notes, setNotes] = createSignal(0)
  const state = (): ExerciseState => ({
    status: 'active',
    currentScore: 0,
    elapsedMs: 0,
    metrics: { notesCompleted: notes(), lastNoteScore: score },
  })
  const { container } = render(() => <ExerciseFeedback state={state} silent />)
  setNotes(1)
  setNotes(2)
  return container
}

/** What is said to a singer who gave a drill up at its start, by what they
 *  hold. */
export const unheardOn = {
  phone: () => unheardHint(),
  iPad: () => {
    const putBack = actAsIpad()
    const said = unheardHint()
    putBack()
    return said
  },
  tablet: () => {
    const putBack = actAsAndroidTablet()
    const said = unheardHint()
    putBack()
    return said
  },
}

export const SCREENS = {
  // Before a run.
  'a drill that waits': () => waiting(),
  'a drill that waits, after three runs': () => {
    sang([72, 64, 58])
    return find(waiting(), '.exercise-score-history')
  },
  'a drill with a start of its own': () =>
    find(waiting({ startLabel: 'The brief' }), '.exercise-idle-launch'),
  'a timed drill': () => find(waiting(withTimer), '.exercise-timer-field'),
  'a timed drill, at a length of its own': () => ownLength(45),
  'a timed drill, past a minute': () => ownLength(90),
  'a drill that records': () =>
    find(waiting({ capture: 'idle' }), '.exercise-capture-note'),
  'a drill that records and never grades': () =>
    find(
      waiting({
        capture: 'idle',
        ungraded: { resultTitle: () => 'What was sung' },
      }),
      '.exercise-capture-note',
    ),
  'a drill the microphone was refused to': refused,
  'a drill with an example': () =>
    find(waiting({ demo: example }), '.exercise-demo-btn'),
  'a drill as its example sounds': () => {
    const button = find(waiting({ demo: example }), '.exercise-demo-btn')
    fireEvent.click(button)
    return button
  },

  // A run.
  'a run': () => running({ tracker: { pitchHistory: () => [] } }),
  'a run without its tracker': () => {
    const shell = running({ tracker: { pitchHistory: () => [] } })
    fireEvent.click(find(shell, '.exercise-active-stage button'))
    return find(shell, '.exercise-active-stage')
  },
  'a run on the timer': () => {
    vi.useFakeTimers()
    setTimerMode(10)
    const shell = running({
      ...withTimer,
      get stopLabel() {
        return stopLabelForTimer()
      },
    })
    vi.advanceTimersByTime(2500)
    return find(shell, '.exercise-active-controls')
  },
  'a run the singer ends': () => {
    setTimerMode('manual')
    return find(
      running({
        ...withTimer,
        get stopLabel() {
          return stopLabelForTimer()
        },
      }),
      '.exercise-active-controls',
    )
  },
  'a note sung at 95': () => flashAt(95),
  'a note sung at 80': () => flashAt(80),
  'a note sung at 60': () => flashAt(60),
  'a note sung at 20': () => flashAt(20),

  // After one.
  'a run that is over': () => finished(),
  'a best run': () => {
    sang([64, 60])
    return card(finished({ score: 96 }))
  },
  'a run better than the last': () => {
    sang([64, 90])
    return card(finished({ score: 72 }))
  },
  'a run worse than the last': () => {
    sang([90])
    return card(finished({ score: 72 }))
  },
  'a run stopped early': () =>
    card(finished({ resultStoppedEarly: () => true })),
  'a run stopped early, in a drill that can say why': () =>
    card(
      finished({
        resultStoppedEarly: () => true,
        unscoredLine: () => unscoredRunLine({ stoppedEarly: 1 }),
      }),
    ),
  'a run too short for a score': () =>
    card(
      finished({
        resultStoppedEarly: () => true,
        unscoredLine: () => unscoredRunLine({ stoppedEarly: 1, tooShort: 1 }),
      }),
    ),
  'a run furthest off above its note': () => sungOff(41),
  'a run furthest off below its note': () => sungOff(-33),
  'a run with no note to hold': () => sungOff(0, []),
  'the second of three runs': () => {
    // Of a drill no other screen here runs: the routine stays up.
    afterFirstOfThree(EXERCISE_VIBRATO)
    return find(finished({ type: EXERCISE_VIBRATO }), '.exercise-idle-start')
  },

  // Its recording.
  'a browser that cannot record': () =>
    find(finished({ capture: 'unsupported' }), '.exercise-result-replay-note'),
  'a browser that cannot record a run without a score': () =>
    find(
      finished({ capture: 'unsupported', resultStoppedEarly: () => true }),
      '.exercise-result-replay-note',
    ),
  'a recording that failed': () =>
    find(finished({ capture: 'error' }), '.exercise-result-replay-note'),
  'a recording that failed in a run without a score': () =>
    find(
      finished({ capture: 'error', resultStoppedEarly: () => true }),
      '.exercise-result-replay-note',
    ),
  'a take to keep or not': () =>
    find(
      finished({ capture: 'ready' }),
      '[data-testid="exercise-take-notice"]',
    ),
  'a take that is being kept': async () =>
    await kept(new Promise(() => undefined), 'keeping'),
  'a take that was kept': async () =>
    await kept(Promise.resolve(answer(true)), 'kept'),
  'a take there is no room for': async () =>
    await kept(Promise.resolve(answer(false, false)), 'full'),
  'a take that could not be kept': async () =>
    await kept(Promise.resolve(answer(false)), 'failed'),

  // A guided dose.
  'a guided dose': () => guided().shell,
  'a guided dose under way': () => {
    const { shell, setStatus } = guided()
    setStatus('active')
    return find(shell, '.exercise-guided-dose')
  },
  'a guided hold that counts': () => {
    const { shell, hold } = guided()
    hold()
    return shell
  },
  'a guided hold nothing was heard in': () => {
    const { shell, hold } = guided({ guidedCompletionReady: () => false })
    hold()
    return shell
  },
  'a guided hold stopped': () => {
    const { shell, stop } = guided()
    stop()
    return shell
  },
  'a guided hold stopped for a pause': () =>
    guidedStopped('.exercise-guided-pause'),
  'a guided hold stopped for comfort': () =>
    guidedStopped('.exercise-guided-discomfort'),
  'a guided dose that is done': () => {
    const { shell, hold } = guided()
    hold()
    hold()
    return shell
  },
  'a guided dose of three sets, under another rule': () =>
    find(
      guided({
        guidedPractice: {
          ...DOSE,
          dose: {
            ...DOSE.dose,
            sets: 3,
            repetitions: 1,
            durationMilliseconds: 90_000,
          },
          stopRuleId: 'guided.another-rule',
        },
      }).shell,
      '.exercise-guided-dose',
    ),
  'a guided dose without a count': () =>
    find(
      guided({
        guidedPractice: {
          ...DOSE,
          dose: { ...DOSE.dose, sets: null, repetitions: null },
        },
      }).shell,
      '.exercise-guided-dose',
    ),
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
