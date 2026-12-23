// ============================================================
// The Time station's five drills in Merc's room: what their two test files
// share
// ============================================================
//
// ../time-drills-english.room.test.tsx holds the drills to their English, and
// ../time-drills-pseudo.room.test.tsx walks them in the pseudo-language. Both
// open a drill as the room draws it: a stand-in for its stage draws the
// console and the instrument in the room's skins (StandInStage), and keeps
// the rest of what the drill hands on, to drive and read back. It stands in
// this folder because it reads the room's skins, which nothing outside may
// import (fold.test.ts). The stage, what drives it and what a walk reads of it
// (`linesNow`, `walksThrough`) are any drill's: the tests of the Resolution,
// Shape and Color stations open theirs on them, and
// ../slip-names.room.test.tsx two of other stations.
//
// A fixture cannot register a file's mocks for it (vi.mock is hoisted within
// the file that writes it), so each file keeps its own, the same in both: the
// room switched on, the sound taken out, the stage's stand-in, and the draws
// that ask what `asked` says. Each runs `setUp` and `tearDown` from its hooks.

import { cleanup, render, screen, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { DriftWay } from '@/lib/ear/beat'
import { resolveEarSubset } from '@/lib/ear/subsets'
import { PULSE_TIMING } from '@/lib/ear/timing'
import type { Locale } from '@/lib/i18n/locale'
import { holdsNumberByHand, withLocale } from '@/lib/i18n/testing'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { earPlayerRating, recordIdentificationAnswer, resetEarLabStore, } from '@/stores/ear-lab-store'
import { clearMicLatency } from '@/stores/mic-latency-store'
import type { EarStageProps } from '../EarStage'
import { StageSkinContext } from '../EarStage'
import { InstrumentSkinContext } from '../instrument-skin'
import { setRevealRule } from '../reveal-pacing'
import type { RatingPlate, RoomBeat, RoomPlate, StageRoom, ThresholdPlate, } from '../stage-room'
import { LIT_INSTRUMENTS } from './lit'
import type { RoomState } from './room-context'
import { RoomContext } from './room-context'
import { ROOM_SKIN } from './skin'

/** What the next question asks. */
export const asked: {
  item: string
  click: number
  early: boolean
  way: DriftWay
} = {
  /** A rhythm or a meter, by its bank id. */
  item: '',
  /** The Grid's off click, by its number, and which way. */
  click: 3,
  early: true,
  /** Drift's way. */
  way: 'steady',
}

// ── The stage, drawn as the room draws it ───────────────────────

/** What the drill hands its stage, kept to drive and read back. */
const handed: { props: EarStageProps | undefined } = { props: undefined }

/** The instrument and the console as the room draws them, until the plate. */
export function StandInStage(props: { stage: EarStageProps }): JSX.Element {
  // eslint-disable-next-line solid/reactivity -- kept to read back, not drawn
  handed.props = props.stage
  const beat = (): RoomBeat => props.stage.room?.beat() ?? 'idle'
  const state: RoomState = {
    beat,
    verdict: () =>
      props.stage.tone === 'right' || props.stage.tone === 'wrong'
        ? props.stage.tone
        : null,
    sounding: () => props.stage.room?.sounding() ?? false,
    running: () => beat() !== 'idle' && beat() !== 'done',
    ritual: () => false,
    askCalibration: (begin) => begin(),
    tapped: () => undefined,
  }
  return (
    <RoomContext.Provider value={state}>
      <StageSkinContext.Provider value={ROOM_SKIN}>
        <InstrumentSkinContext.Provider value={LIT_INSTRUMENTS}>
          <Show when={props.stage.done?.() !== true}>
            <div data-testid="instrument">{props.stage.instrument()}</div>
            <div data-testid="console">{props.stage.console()}</div>
          </Show>
        </InstrumentSkinContext.Provider>
      </StageSkinContext.Provider>
    </RoomContext.Provider>
  )
}

const param = () => ({
  value: 1,
  setValueAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
  cancelScheduledValues: vi.fn(),
  setTargetAtTime: vi.fn(),
})
const ctx = {
  currentTime: 1,
  destination: {},
  createOscillator: vi.fn(() => ({
    type: 'sine',
    frequency: param(),
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    onended: null,
  })),
  createGain: vi.fn(() => ({
    gain: param(),
    context: { currentTime: 0 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  })),
}
const engine = {
  init: vi.fn(async () => undefined),
  resume: vi.fn(async () => undefined),
  getAudioContext: () => ctx,
  getVolume: () => 0.8,
  setToneTrim: vi.fn(),
  playTone: vi.fn(async () => undefined),
  playChord: vi.fn(async () => undefined),
  stopTone: vi.fn(),
}

export function open(drill: () => JSX.Element): void {
  render(() => (
    <EngineContext.Provider
      value={{
        audioEngine: engine as unknown as AudioEngine,
        practiceEngine: {} as PracticeEngine,
        playbackRuntime: {} as PlaybackRuntime,
        ready: () => true,
      }}
    >
      {drill()}
    </EngineContext.Provider>
  ))
}

/** A lesson's set of a drill's items, by their bank ids. */
export function setOf(drillId: string, ids: readonly string[]) {
  const subset = resolveEarSubset(drillId, ids)
  if (subset === null) throw new Error(`${ids.join(', ')} is no set`)
  return subset
}

/** Before each drill is opened: nothing remembered, and the room's pacing (a
 *  right answer moves on, a miss waits for Next). */
export function setUp(): void {
  localStorage.clear()
  resetEarLabStore()
  clearMicLatency()
  setRevealRule('merc')
  asked.item = ''
  asked.click = 3
  asked.early = true
  asked.way = 'steady'
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
      'performance',
    ],
  })
}

export function tearDown(): void {
  cleanup()
  setRevealRule('switch')
  handed.props = undefined
  vi.useRealTimers()
}

// ── Driving it ──────────────────────────────────────────────────

export function stage(): EarStageProps {
  if (!handed.props) throw new Error('the drill handed nothing to its stage')
  return handed.props
}

export function room(): StageRoom {
  const own = stage().room
  if (!own) throw new Error('the drill handed its stage no room')
  return own
}

const noLook = (): void => undefined

/** Run the clock until the room is on `beat`, with a look each time the stage
 *  or its instrument says something new, and give every line the stage said
 *  on the way, in order. A miss that waits for its Next is sent on where the
 *  next question is what is wanted. */
export async function until(
  beat: RoomBeat,
  look: () => void = noLook,
): Promise<string[]> {
  const said: string[] = []
  let seen = ''
  for (let ms = 0; ms < 30_000; ms += 20) {
    if (said.at(-1) !== stage().status) said.push(stage().status)
    const now = `${stage().status} ${instrumentName() ?? ''}`
    if (now !== seen) look()
    seen = now
    if (room().beat() === beat) return said
    if (beat === 'listen' && room().parked()) room().next()
    await vi.advanceTimersByTimeAsync(20)
  }
  throw new Error(`the room never came to ${beat}`)
}

/** A run begun, every line said until its first answer is due. */
export async function ask(look: () => void = noLook): Promise<string[]> {
  room().again?.()
  return until('answer', look)
}

/** The next question. */
export async function askNext(look: () => void = noLook): Promise<void> {
  await until('listen', look)
  await until('answer', look)
}

/** Press a key of the stage's, as the keyboard hands it on. */
export function press(key: string): void {
  const found = stage()
    .keys?.()
    .find((entry) => entry.key === key)
  if (!found) throw new Error(`no key ${key}`)
  found.action(performance.now())
}

/** Tap a bar back, each tap at its own beat from the first one's, and give
 *  what the stage said after each. */
export async function tapBack(
  beats: readonly number[],
  look: () => void = noLook,
): Promise<string[]> {
  // The answer opens a breath before the count-in ends.
  await vi.advanceTimersByTimeAsync(PULSE_TIMING.armEarlyMs)
  const from = performance.now()
  const said: string[] = []
  for (const beat of beats) {
    await vi.advanceTimersByTimeAsync(
      from + (beat - beats[0]) * PULSE_TIMING.periodMs - performance.now(),
    )
    press('Space')
    look()
    said.push(stage().status)
  }
  return said
}

/** The verdict on a bar tapped back on these beats. */
export async function verdictOn(
  beats: readonly number[],
  look: () => void = noLook,
): Promise<string> {
  await tapBack(beats, look)
  await until('reveal', look)
  return stage().status
}

/** End the run where it is, and read the plate it leaves. */
export async function plateNow(): Promise<RatingPlate | ThresholdPlate> {
  stage().onStop?.()
  await until('done')
  const plate = room().plate?.()
  if (plate?.kind !== 'rating' && plate?.kind !== 'threshold') {
    throw new Error('the run left no plate')
  }
  return plate
}

/** Bring a drill's rating up to `rating`, or a little past it. */
export function rateAt(drillId: string, rating: number): void {
  while (earPlayerRating(drillId).rating < rating) {
    recordIdentificationAnswer({
      drillId,
      itemId: 'far-above',
      itemDifficulty: { rating: 3000, attempts: 0 },
      correct: true,
      guessRate: 0,
      expected: 'far-above',
      answered: 'far-above',
    })
  }
}

// ── Reading it ──────────────────────────────────────────────────

export const consoleNode = (): HTMLElement => screen.getByTestId('console')
/** What the instrument is to a screen reader; nothing once the plate stands
 *  in its place. */
export const instrumentName = (): string | undefined =>
  document
    .querySelector('[data-testid="instrument"] [role="img"]')
    ?.getAttribute('aria-label') ?? undefined
/** Every text the instrument draws, in order. */
export const captions = (): (string | null)[] =>
  [...screen.getByTestId('instrument').querySelectorAll('text')].map(
    (text) => text.textContent,
  )
/** The answer pads, each by its name to a screen reader. */
export const pads = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.getAttribute('aria-label'))

// ── What a walk reads of it ─────────────────────────────────────

const SPOKEN = ['aria-label', 'aria-valuetext', 'aria-roledescription', 'title']

/** Every text the instrument and the console draw, and every name they have
 *  for a screen reader. */
function drawnNow(): (string | null)[] {
  const texts: (string | null)[] = []
  for (const part of document.querySelectorAll(
    '[data-testid="instrument"], [data-testid="console"]',
  )) {
    const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) texts.push(walker.currentNode.textContent)
    for (const element of part.querySelectorAll('*')) {
      texts.push(...SPOKEN.map((name) => element.getAttribute(name)))
    }
  }
  return texts
}

/** The words of a plate that a drill gives it. */
function plateWords(plate: RoomPlate | null): (string | undefined)[] {
  if (plate === null) return []
  if (plate.kind === 'threshold') return [plate.unit, plate.unitShort]
  return [
    plate.source,
    ...plate.outcomes.map((outcome) => outcome.title),
    ...plate.slips.flatMap((slip) => [
      slip.expected,
      slip.answered,
      slip.answeredInLine,
    ]),
    ...(plate.lines ?? []),
    ...(plate.kind === 'practice' ? plate.against : []),
  ]
}

/** What the room draws of a drill beside its instrument and its console. */
function roomLines(
  at: EarStageProps,
  own: StageRoom,
): (string | null | undefined)[] {
  const run = own.line()
  const compared = own.compare?.names() ?? null
  return [
    // While the sound plays the room says the task, or nothing.
    own.beat() === 'listen' ? null : at.status,
    own.prompt,
    own.pinned?.(),
    run?.kind === 'threshold' ? run.level : null,
    run?.kind === 'rounds' ? run.extra : null,
    ...(own.practising?.() ?? []),
    compared?.answer,
    compared?.pick,
    own.compare?.difference?.(),
    // A rated run keeps what a verdict did to the rating for its plate.
    own.run() === 'rated' ? null : at.lastCall?.()?.consequence,
    ...plateWords(own.plate?.() ?? null),
  ]
}

/** Each line the room has from the stage now, drawn or spoken. A page that
 *  opens drills hands on no room: Merc's stage writes the page's mode under
 *  its title, and its status is his line. */
export function linesNow(): string[] {
  const at = stage()
  const own = at.room
  const lines = [
    at.name,
    at.cardName,
    at.measures,
    at.description,
    ...(own === undefined ? [at.mode, at.status] : roomLines(at, own)),
    ...drawnNow(),
  ]
  return lines.filter((line): line is string => (line ?? '').trim() !== '')
}

/** The lines that still have a plain letter, or a number in the marks code
 *  types. */
export const inEnglish = (lines: Iterable<string>): string[] =>
  [...lines].filter((line) => /[a-z]/iu.test(line) || holdsNumberByHand(line))

/** The lines with a word in them, in whichever language: a number alone, and
 *  a bracket the pseudo-language left beside an element, are none. */
export const withWords = (lines: Iterable<string>): string[] =>
  [...lines].filter((line) => /\p{L}/u.test(line))

/** A drill opened and taken through its states, with a look at each. */
export type Scene = (look: () => void) => void | Promise<void>

/**
 * Plays `scenes` by name, each once in a file, and gives every line that its
 * looks read in each of `languages`. A test that asks for them all plays only
 * those that no test before it has. Run alone it plays every one, which on a
 * loaded machine takes longer than Vitest's 5 s, so it needs time of its own.
 */
export function walksThrough<Language extends string>(
  scenes: Readonly<Record<string, Scene>>,
  languages: Readonly<Record<Language, Locale>>,
): (name: string) => Promise<Record<Language, Set<string>>> {
  type Walked = Record<Language, Set<string>>
  const names = Object.keys(languages) as Language[]
  const walked = new Map<string, Promise<Walked>>()

  async function play(scene: Scene): Promise<Walked> {
    const lines = Object.fromEntries(
      names.map((name) => [name, new Set<string>()]),
    ) as Walked
    await scene(() => {
      for (const name of names) {
        for (const line of withLocale(languages[name], linesNow)) {
          lines[name].add(line)
        }
      }
    })
    return lines
  }

  return (name) => {
    const before = walked.get(name)
    if (before !== undefined) return before
    const now = play(scenes[name])
    walked.set(name, now)
    return now
  }
}
