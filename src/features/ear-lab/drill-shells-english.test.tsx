// ============================================================
// The two drill shells' words, held to their English
// ============================================================
//
// The staircase shell (ThresholdDrillView) and the button shell
// (IdentificationDrillView) write some of what Merc's room draws
// themselves: the console at rest, the sealed protocol's name and words,
// the level's move under a verdict, which sound of a trial is playing, the
// run line's level, why a plate has nothing to read, the verdict around a
// station's answer, where the rating lives, a missed round's name, and what
// a pair practice's player answered. Each is asserted here on a run that
// is only ever the frame it is given, with the switch on, as the room's
// own tests have it.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Rating } from '@/lib/ear/elo'
import type * as NativeBuild from '@/lib/native-build'
import type { EarStageProps } from './EarStage'
import { IdentificationDrillView } from './IdentificationDrillView'
import type { RatingPlate, StageRoom, ThresholdPlate } from './stage-room'
import { ThresholdDrillView } from './ThresholdDrillView'
import { TrackPendulums } from './TrackPendulums'
import type { IdentificationResult, useIdentificationController, } from './use-identification-controller'
import type { ThresholdRunMode, ThresholdRunPhase, ThresholdRunResult, useThresholdRun, } from './use-threshold-run'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
// The arming cue sounds through the app's engine; the words do not.
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))

/** What the shell hands its stage, kept to read back. */
const handed = vi.hoisted(() => ({
  props: undefined as EarStageProps | undefined,
}))

// A stand-in stage: the console and the instrument as the shell draws
// them, the rest kept to read back.
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => {
    // eslint-disable-next-line solid/reactivity -- kept to read back, not drawn
    handed.props = props
    return (
      <div>
        <div data-testid="stand-in-console">{props.console()}</div>
        <div data-testid="stand-in-instrument">{props.instrument()}</div>
      </div>
    )
  },
}))

afterEach(() => {
  cleanup()
  handed.props = undefined
})

function stage(): EarStageProps {
  if (!handed.props) throw new Error('the shell drew no stage')
  return handed.props
}

function room(): StageRoom {
  const given = stage().room
  if (!given) throw new Error('the shell handed its stage no room')
  return given
}

const consoleText = (): string =>
  screen.getByTestId('stand-in-console').textContent ?? ''

// ── The staircase shell ─────────────────────────────────────────

/** A staircase run that is only ever the frame it is set to. */
function stairs() {
  const [phase, setPhase] = createSignal<ThresholdRunPhase>('idle')
  const [mode, setMode] = createSignal<ThresholdRunMode>('practice')
  const [level, setLevel] = createSignal(12)
  const [nextLevel, setNextLevel] = createSignal<number | null>(null)
  const [lastCorrect, setLastCorrect] = createSignal(true)
  const [activeTrack, setActiveTrack] = createSignal(0)
  const [stimulusStep, setStimulusStep] = createSignal(0)
  const [result, setResult] = createSignal<ThresholdRunResult | null>(null)
  const run = {
    phase,
    mode,
    level,
    nextLevel,
    activeTrack,
    stimulusStep,
    result,
    start: vi.fn(),
    next: vi.fn(),
    stop: vi.fn(),
    pause: vi.fn(),
    holdQuestion: vi.fn(),
    resumeQuestion: vi.fn(),
    abandon: vi.fn(),
    replay: vi.fn(),
    parked: () => false,
    questionsLeft: () => 20,
    reversalsDone: () => 2,
    reversalTarget: () => 6,
    trackReversals: () => [2, 0, 1],
    trackTarget: () => 6,
    lastCorrect,
    trials: () => 3,
    short: () => false,
    replaying: () => false,
    replayable: false,
    replayAllowed: () => false,
    replaysLeft: () => 0,
    held: () => false,
    grade: () => null,
  }
  return {
    run: run as unknown as ReturnType<typeof useThresholdRun>,
    setPhase,
    setMode,
    setLevel,
    setNextLevel,
    setLastCorrect,
    setActiveTrack,
    setStimulusStep,
    setResult,
  }
}

function drawStairs(
  run: ReturnType<typeof useThresholdRun>,
  over: {
    ritual?: boolean
    parts?: number
    widens?: string
    revealReserve?: string
  } = {},
) {
  render(() => (
    <ThresholdDrillView
      title="Hairline"
      drillId="hairline"
      measures="Pitch · cents"
      description=""
      prompt="Two tones. Which one was higher?"
      listenHint="Listen to the two tones…"
      answerHint="Which one was higher?"
      levelLabel={() => '12.0¢'}
      levelCaption="Gap"
      unitLabel="cents"
      unitShort="¢"
      latestValue={() => null}
      run={run}
      instrument={() => null}
      pads={() => null}
      keys={() => []}
      revealLine={() => 'Right. The second was higher.'}
      widens={over.widens}
      revealReserve={over.revealReserve}
      ritual={over.ritual}
      parts={over.parts}
      onBack={() => undefined}
    />
  ))
}

describe("the staircase shell's words", () => {
  it('offers a practice run and a calibration at rest, with what each takes', () => {
    drawStairs(stairs().run)

    expect(consoleText()).toBe(
      'Practice runabout a minuteSpaceCalibrationabout 50 questions',
    )
    expect(stage().name).toBe('Hairline')
  })

  it('names the sealed protocol and says what it is before Begin', () => {
    drawStairs(stairs().run, { ritual: true })

    expect(stage().name).toBe('Calibration')
    expect(stage().cardName).toBe('Hairline')
    expect(stage().status).toBe(
      'Three separate measurements run at once, shuffled trial by trial and pooled. Only this reading marks the glass.',
    )
    expect(room().prompt).toBe(
      'Three separate measurements run at once, shuffled trial by trial and pooled. Only this reading marks the glass.',
    )
    expect(consoleText()).toBe(
      'Beginabout 50 questions · marks the glassSpaceNo hints, no retries, no adaptation beyond the staircase itself. Stopping it marks nothing.',
    )
  })

  it("says where a practice run's level goes next, or that it holds", () => {
    const frame = stairs()
    drawStairs(frame.run)
    frame.setPhase('stimulus')
    frame.setPhase('answer')
    frame.setNextLevel(9.5)
    frame.setPhase('reveal')

    expect(stage().lastCall?.()?.consequence).toBe('Gap 12.0¢ → 9.5¢')
    expect(room().line()).toMatchObject({
      kind: 'threshold',
      level: 'Gap 12.0¢',
    })

    frame.setPhase('answer')
    frame.setNextLevel(12)
    frame.setPhase('reveal')

    expect(stage().lastCall?.()?.consequence).toBe('Gap holds at 12.0¢')
  })

  it('says after a miss that the level widens, but not where it stays', () => {
    const frame = stairs()
    drawStairs(frame.run, { widens: 'The gap widens.' })
    frame.setPhase('stimulus')
    const verdict = (correct: boolean, next: number) => {
      frame.setPhase('answer')
      frame.setLastCorrect(correct)
      frame.setNextLevel(next)
      frame.setPhase('reveal')
      const said = stage().lastCall?.()
      expect(stage().status).toBe(said?.line)
      return [said?.line, said?.consequence]
    }
    const fact = 'Right. The second was higher.'

    expect(verdict(false, 24)).toEqual([
      `${fact} The gap widens.`,
      'Gap 12.0¢ → 24.0¢',
    ])
    // At its widest the level stays, and one line does not deny the other.
    expect(verdict(false, 12)).toEqual([fact, 'Gap holds at 12.0¢'])
    // A right answer says nothing of the level, wherever it goes.
    expect(verdict(true, 9.5)).toEqual([fact, 'Gap 12.0¢ → 9.5¢'])
    // The console keeps room for the longer of the two.
    expect(stage().reserve?.()?.lastCall?.line).toBe(`${fact} The gap widens.`)
  })

  it("keeps room from the first question for the drill's longest miss", () => {
    const frame = stairs()
    drawStairs(frame.run, {
      revealReserve: 'The second was higher by 50.0¢.',
      widens: 'The gap widens.',
    })
    frame.setPhase('stimulus')

    expect(stage().reserve?.()?.lastCall?.line).toBe(
      'The second was higher by 50.0¢. The gap widens.',
    )
  })

  it("names a calibration's track before its level's move", () => {
    const frame = stairs()
    drawStairs(frame.run)
    frame.setMode('calibration')
    frame.setActiveTrack(1)
    frame.setPhase('stimulus')
    frame.setPhase('answer')
    frame.setNextLevel(15)
    frame.setPhase('reveal')

    expect(stage().lastCall?.()?.consequence).toBe(
      'Track B · Gap 12.0¢ → 15.0¢',
    )

    frame.setPhase('answer')
    frame.setNextLevel(12)
    frame.setPhase('reveal')

    expect(stage().lastCall?.()?.consequence).toBe(
      'Track B · Gap holds at 12.0¢',
    )
  })

  it('says which sound of a trial is playing', () => {
    const frame = stairs()
    drawStairs(frame.run, { parts: 2 })
    frame.setPhase('stimulus')
    frame.setStimulusStep(1)

    expect(room().pinned?.()).toBe('Playing 1 of 2')

    frame.setStimulusStep(2)

    expect(room().pinned?.()).toBe('Playing 2 of 2')
  })

  it('says why a stopped run has nothing to read', () => {
    const frame = stairs()
    drawStairs(frame.run)
    frame.setResult({ estimate: null, trials: 4, mode: 'practice' })

    expect((room().plate?.() as ThresholdPlate).note).toBe(
      'Stopped before the staircase turned. Nothing to read yet, and nothing marked.',
    )

    frame.setMode('calibration')
    frame.setResult({ estimate: null, trials: 9, mode: 'calibration' })

    expect((room().plate?.() as ThresholdPlate).note).toBe(
      'Stopped before the tracks could finish. A calibration only counts when all three run to the end, so nothing was marked.',
    )
  })

  it("names the pendulums' tracks and their turns for a screen reader", () => {
    render(() => (
      <TrackPendulums
        counts={[2, 0, 5]}
        target={6}
        active={0}
        running
        sealed={false}
      />
    ))

    expect(
      document
        .querySelector('[data-instrument="pendulums"]')
        ?.getAttribute('aria-label'),
    ).toBe('Three track pendulums: A 2 of 6, B 0 of 6, C 5 of 6')
  })
})

// ── The button shell ────────────────────────────────────────────

const RATING: Rating = { rating: 1240, attempts: 30 } as Rating

/** A button drill's run that is only ever the frame it is set to. */
function buttons() {
  const [phase, setPhase] = createSignal<
    'idle' | 'playing' | 'answer' | 'reveal' | 'done'
  >('idle')
  const [expectedId, setExpectedId] = createSignal<string | null>(null)
  const [answeredId, setAnsweredId] = createSignal<string | null>(null)
  const [practice, setPractice] = createSignal<
    readonly [string, string] | null
  >(null)
  const [result, setResult] = createSignal<IdentificationResult | null>(null)
  const controller = {
    phase,
    expectedId,
    answeredId,
    practice,
    result,
    start: vi.fn(),
    answer: vi.fn(),
    next: vi.fn(),
    stop: vi.fn(),
    pause: vi.fn(),
    holdQuestion: vi.fn(),
    resumeQuestion: vi.fn(),
    abandon: vi.fn(),
    replay: vi.fn(),
    compare: vi.fn(),
    practise: vi.fn(),
    practicePair: () => null,
    parked: () => false,
    rating: () => RATING,
    round: () => 2,
    totalRounds: 12,
    short: () => false,
    replaying: () => false,
    replayAllowed: () => false,
    comparable: () => false,
    compareAllowed: () => false,
    held: () => false,
    replays: () => 0,
  }
  return {
    controller: controller as unknown as ReturnType<
      typeof useIdentificationController
    >,
    setPhase,
    setExpectedId,
    setAnsweredId,
    setPractice,
    setResult,
  }
}

/** The Pull's way of naming its answers: written to follow "That was". */
const NAMES: Record<string, string> = {
  first: 'the first, Ti leaning to Do′',
  second: 'the second, Fa leaning to Mi',
}

function drawButtons(
  controller: ReturnType<typeof useIdentificationController>,
  over: {
    answerVerb?: 'tapped' | 'sang'
    lessonSet?: { asks: string; note: string }
    slipNote?: () => string | undefined
  } = {},
) {
  render(() => (
    <IdentificationDrillView
      title="Leap"
      drillId="leap"
      measures="Shape · interval"
      description=""
      prompt="Two notes. Name the interval."
      listenHint="Listen to the leap…"
      answerHint="Which interval was that?"
      choices={[]}
      columns={2}
      controller={controller}
      revealName={(id) => NAMES[id] ?? id}
      answerVerb={over.answerVerb}
      lessonSet={over.lessonSet}
      slipNote={over.slipNote}
      instrument={() => null}
      onBack={() => undefined}
    />
  ))
}

describe("the button shell's words", () => {
  it("offers Begin at rest, with the rounds and a set's answers", () => {
    drawButtons(buttons().controller)

    expect(consoleText()).toBe('Begin12 roundsSpace')

    cleanup()
    drawButtons(buttons().controller, {
      lessonSet: {
        asks: 'P4, TT, P5 and P8',
        note: 'Only P4, TT, P5 and P8 this time, four of the twelve.',
      },
    })

    expect(consoleText()).toBe(
      'Begin12 rounds · P4, TT, P5 and P8SpaceOnly P4, TT, P5 and P8 this time, four of the twelve.',
    )
  })

  it("says the verdict around the station's answer, as a sentence of its own after Yes", () => {
    const frame = buttons()
    drawButtons(frame.controller)
    frame.setExpectedId('first')
    frame.setAnsweredId('first')
    frame.setPhase('reveal')

    expect(stage().status).toBe('Yes. The first, Ti leaning to Do′.')

    frame.setAnsweredId('second')

    expect(stage().status).toBe(
      'That was the first, Ti leaning to Do′. Listen again.',
    )
  })

  it("names where the rating lives, and a lesson's set's apart", () => {
    const frame = buttons()
    drawButtons(frame.controller)
    frame.setResult({
      correct: 1,
      total: 2,
      rating: RATING,
      ratingDelta: 4,
      outcomes: [
        { expectedId: 'first', answeredId: 'first', correct: true },
        { expectedId: 'second', answeredId: 'first', correct: false },
      ],
    })

    const plate = room().plate?.() as RatingPlate
    expect(plate.source).toBe('Leap rating')
    expect(plate.outcomes.map((outcome) => outcome.title)).toEqual([
      'The first, Ti leaning to Do′',
      'The second, Fa leaning to Mi (answered the first, Ti leaning to Do′)',
    ])

    cleanup()
    const set = buttons()
    drawButtons(set.controller, {
      lessonSet: { asks: 'P4 and P5', note: '' },
    })
    set.setResult({
      correct: 0,
      total: 0,
      rating: RATING,
      ratingDelta: 0,
      outcomes: [],
    })

    expect((room().plate?.() as RatingPlate).source).toBe(
      'Leap rating on this set',
    )
  })

  it("says what a pair practice's player answered, in the station's verb", () => {
    for (const [verb, said] of [
      [undefined, 'You named the second, Fa leaning to Mi'],
      ['tapped', 'You tapped the second, Fa leaning to Mi'],
      ['sang', 'You sang the second, Fa leaning to Mi'],
    ] as const) {
      const frame = buttons()
      drawButtons(frame.controller, { answerVerb: verb })
      frame.setPractice(['first', 'second'])
      frame.setPhase('playing')
      frame.setExpectedId('first')
      frame.setAnsweredId('second')
      frame.setPhase('reveal')

      expect(stage().lastCall?.()?.consequence).toBe(said)
      cleanup()
    }
  })

  it("puts the station's slip after what was answered", () => {
    const frame = buttons()
    drawButtons(frame.controller, {
      answerVerb: 'tapped',
      slipNote: () => 'first slip at note 2',
    })
    frame.setPractice(['first', 'second'])
    frame.setPhase('playing')
    frame.setExpectedId('first')
    frame.setAnsweredId('second')
    frame.setPhase('reveal')

    expect(stage().lastCall?.()?.consequence).toBe(
      'You tapped the second, Fa leaning to Mi · first slip at note 2',
    )
  })
})
