// ============================================================
// The two drill shells in the pseudo-language: what is left in English
// ============================================================
//
// Every word the staircase shell (ThresholdDrillView) and the button shell
// (IdentificationDrillView) write for Merc's room comes through the
// language layer (threshold-drill.messages.ts,
// identification-drill.messages.ts and ear-stage.messages.ts). Walked here
// with a station that reads its own words from its module at render, as
// the stations after this move do (given here as the pseudo-language serves
// them), what the shells hand the room holds none of it in plain English:
// the console at rest, the sealed protocol's name and words, the
// pendulums, the level's move under a verdict, the run line's level, which
// sound of a trial is playing, a stopped plate's note, the verdict around
// the station's answer, where the rating lives, a round's mark and what a
// pair practice's player answered. What is left is named where it is
// asserted: the lead pads' keycap, which only the older bench draws (the
// room shows no keycap on a lead pad, merc/skin.tsx). The stage's mode
// and progress words and the last call's label are the older bench's too:
// the room never draws them, so they are not walked.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Rating } from '@/lib/ear/elo'
import { listWords, subsetLine, subsetRatingLine } from '@/lib/ear/subsets'
import { formatFixed } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import type * as NativeBuild from '@/lib/native-build'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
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

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The lead pads' keycap, drawn only by the older bench. */
const KEYCAP = 'Space'

/** A station's word, as it reads it from its own module at render. */
const said = (english: string): string => pseudoLocalize(english)

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  handed.props = undefined
  setAppLocale('en')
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

/** The text a string makes, swept as the page would show it. */
function swept(text: string | null | undefined): string[] {
  const probe = document.createElement('p')
  probe.textContent = text ?? ''
  return plainEnglish(probe)
}

const consoleNode = (): HTMLElement => screen.getByTestId('stand-in-console')
const instrumentNode = (): HTMLElement =>
  screen.getByTestId('stand-in-instrument')

// ── The staircase shell ─────────────────────────────────────────

/** A staircase run that is only ever the frame it is set to. */
function stairs() {
  const [phase, setPhase] = createSignal<ThresholdRunPhase>('idle')
  const [mode, setMode] = createSignal<ThresholdRunMode>('practice')
  const [nextLevel, setNextLevel] = createSignal<number | null>(null)
  const [activeTrack, setActiveTrack] = createSignal(0)
  const [stimulusStep, setStimulusStep] = createSignal(0)
  const [result, setResult] = createSignal<ThresholdRunResult | null>(null)
  const run = {
    phase,
    mode,
    level: () => 12,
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
    lastCorrect: () => true,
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
    setNextLevel,
    setActiveTrack,
    setStimulusStep,
    setResult,
  }
}

function drawStairs(
  run: ReturnType<typeof useThresholdRun>,
  over: { ritual?: boolean; parts?: number } = {},
) {
  render(() => (
    <ThresholdDrillView
      title={said('Hairline')}
      drillId="hairline"
      measures={said('Pitch · cents')}
      description=""
      prompt={said('Two tones. Which one was higher?')}
      listenHint={said('Listen to the two tones…')}
      answerHint={said('Which one was higher?')}
      levelLabel={() => `${formatFixed(12, 1)}¢`}
      levelCaption={said('Gap')}
      unitLabel={said('cents')}
      unitShort="¢"
      latestValue={() => null}
      run={run}
      instrument={() => null}
      pads={() => null}
      keys={() => []}
      revealLine={() => said('Right. The second was higher.')}
      ritual={over.ritual}
      parts={over.parts}
      onBack={() => undefined}
    />
  ))
}

describe('the staircase shell in the pseudo-language', () => {
  it('offers a practice run and a calibration at rest, but for the keycap', () => {
    drawStairs(stairs().run)

    expect(plainEnglish(consoleNode())).toEqual([KEYCAP])
  })

  it('names the sealed protocol, says what it is and stands its pendulums', () => {
    drawStairs(stairs().run, { ritual: true })

    expect(stage().name).toMatch(PSEUDO)
    expect(stage().status).toMatch(PSEUDO)
    expect(room().prompt).toMatch(PSEUDO)
    expect(plainEnglish(consoleNode())).toEqual([KEYCAP])
    expect(
      instrumentNode()
        .querySelector('[data-instrument="pendulums"]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(instrumentNode())).toEqual([])
  })

  it("says where a level goes next, or that it holds, a calibration's with its track", () => {
    const frame = stairs()
    drawStairs(frame.run)
    const verdicts: string[] = []
    const reveal = (next: number) => {
      frame.setPhase('answer')
      frame.setNextLevel(next)
      frame.setPhase('reveal')
      verdicts.push(stage().lastCall?.()?.consequence ?? '')
    }
    frame.setPhase('stimulus')
    reveal(9.5)
    reveal(12)
    frame.setMode('calibration')
    frame.setActiveTrack(1)
    reveal(15)
    reveal(12)

    expect(verdicts).toHaveLength(4)
    for (const verdict of verdicts) {
      expect(verdict).toMatch(PSEUDO)
      expect(swept(verdict), verdict).toEqual([])
    }
  })

  it("says the run line's level and which sound of a trial is playing", () => {
    const frame = stairs()
    drawStairs(frame.run, { parts: 2 })
    frame.setPhase('stimulus')
    frame.setStimulusStep(1)

    const line = room().line()
    expect(line?.kind).toBe('threshold')
    const level = line?.kind === 'threshold' ? line.level : ''
    expect(level).toMatch(PSEUDO)
    expect(swept(level)).toEqual([])
    expect(room().pinned?.()).toMatch(PSEUDO)
    expect(swept(room().pinned?.())).toEqual([])
  })

  it('says why a stopped run has nothing to read', () => {
    const frame = stairs()
    drawStairs(frame.run)
    frame.setResult({ estimate: null, trials: 4, mode: 'practice' })

    expect((room().plate?.() as ThresholdPlate).note).toMatch(PSEUDO)

    frame.setMode('calibration')
    frame.setResult({ estimate: null, trials: 9, mode: 'calibration' })

    expect((room().plate?.() as ThresholdPlate).note).toMatch(PSEUDO)
  })

  it("names the running pendulums' tracks and their turns", () => {
    const { container } = render(() => (
      <TrackPendulums
        counts={[2, 0, 5]}
        target={6}
        active={0}
        running
        sealed={false}
      />
    ))

    expect(
      container
        .querySelector('[data-instrument="pendulums"]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([])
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

/** The Pull's names for its answers, in line ("That was ...")... */
const NAMES: Record<string, string> = {
  first: 'the first, Ti leaning to Do′',
  second: 'the second, Fa leaning to Mi',
}

/** ...and standing alone ("Yes. ..."). */
const TITLES: Record<string, string> = {
  first: 'The first, Ti leaning to Do′',
  second: 'The second, Fa leaning to Mi',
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
      title={said('The Pull')}
      drillId="the-pull"
      measures={said('Function · tendency')}
      description=""
      prompt={said('A cadence, then two notes. Which one leans?')}
      listenHint={said('Listen to the pull…')}
      answerHint={said('Which one leaned?')}
      choices={[]}
      columns={2}
      controller={controller}
      revealName={(id) => said(NAMES[id] ?? id)}
      revealTitle={(id) => said(TITLES[id] ?? id)}
      answerVerb={over.answerVerb}
      lessonSet={over.lessonSet}
      slipNote={over.slipNote}
      instrument={() => null}
      onBack={() => undefined}
    />
  ))
}

describe('the button shell in the pseudo-language', () => {
  it("offers Begin at rest with the rounds and a lesson's set, but for the keycap", () => {
    drawButtons(buttons().controller)

    expect(plainEnglish(consoleNode())).toEqual([KEYCAP])

    cleanup()
    // A lesson's set, as Leap says it: its answers are data, its words the
    // set's lines (subsets.messages.ts).
    const asked = ['P4', 'TT', 'P5', 'P8']
    drawButtons(buttons().controller, {
      lessonSet: {
        asks: listWords(asked),
        note: `${subsetLine(asked, 12)} ${subsetRatingLine(said('Leap'))}`,
      },
    })

    expect(plainEnglish(consoleNode())).toEqual([KEYCAP])
  })

  it("says the verdict around the station's answer, right and wrong", () => {
    const frame = buttons()
    drawButtons(frame.controller)
    frame.setExpectedId('first')
    frame.setAnsweredId('first')
    frame.setPhase('reveal')

    expect(stage().status).toMatch(PSEUDO)
    expect(stage().status).toContain(said(TITLES.first))
    expect(swept(stage().status)).toEqual([])

    frame.setAnsweredId('second')

    expect(stage().status).toMatch(PSEUDO)
    expect(stage().status).toContain(said(NAMES.first))
    expect(swept(stage().status)).toEqual([])
  })

  it("names where the rating lives and each round's mark", () => {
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
    expect(plate.source).toMatch(PSEUDO)
    expect(swept(plate.source)).toEqual([])
    const [right, missed] = plate.outcomes.map((outcome) => outcome.title)
    // A round named right is the station's own name for it, standing.
    expect(right).toBe(said(TITLES.first))
    expect(missed).toMatch(PSEUDO)
    expect(swept(missed)).toEqual([])

    cleanup()
    const set = buttons()
    drawButtons(set.controller, {
      lessonSet: { asks: listWords(['P4', 'P5']), note: '' },
    })
    set.setResult({
      correct: 0,
      total: 0,
      rating: RATING,
      ratingDelta: 0,
      outcomes: [],
    })

    const apart = (room().plate?.() as RatingPlate).source
    expect(apart).toMatch(PSEUDO)
    expect(swept(apart)).toEqual([])
  })

  it("says whose rating a pair practice left alone, the drill's or a set's", () => {
    for (const set of [false, true]) {
      const frame = buttons()
      drawButtons(
        frame.controller,
        set ? { lessonSet: { asks: listWords(['P4', 'P5']), note: '' } } : {},
      )
      frame.setPractice(['first', 'second'])
      frame.setResult({
        correct: 0,
        total: 0,
        rating: RATING,
        ratingDelta: 0,
        outcomes: [],
      })

      // For a sentence that names the drill (merc-lines.messages.ts).
      expect(room().plate?.()).toMatchObject({
        kind: 'practice',
        owner: { drill: said('The Pull'), set },
      })
      cleanup()
    }
  })

  it("says what a pair practice's player answered, in each of the stations' verbs", () => {
    for (const verb of [undefined, 'tapped', 'sang'] as const) {
      const frame = buttons()
      drawButtons(frame.controller, {
        answerVerb: verb,
        slipNote: () => said('first slip at note 2'),
      })
      frame.setPractice(['first', 'second'])
      frame.setPhase('playing')
      frame.setExpectedId('first')
      frame.setAnsweredId('second')
      frame.setPhase('reveal')

      const consequence = stage().lastCall?.()?.consequence ?? ''
      expect(consequence, verb).toMatch(/^⟦.+⟧ · ⟦.+⟧$/su)
      expect(swept(consequence), verb).toEqual([])
      cleanup()
    }
  })
})
