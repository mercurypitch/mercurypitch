// ============================================================
// Home's, Gravity's and The Pull's words, held to their English
// ============================================================
//
// The three Function drills ask about a degree of the key: Home names one of
// seven, Gravity one of twelve, The Pull says which of two leans harder. Every
// word they hand Merc's room (EAR_LAB_WITH_MERC) is asserted whole: the room's
// name and its card, the task, each line of a question tapped and sung, the
// verdict, what Compare names, the mic's own name as a run goes, a refused
// microphone, a lesson's set of each size, and the plate. The stage is a
// stand-in that draws the console and the instrument as the room does, in its
// skins, and keeps the rest to read back. What only the older bench draws (the
// stage's mode and progress words, its own plate, the switch between tapping
// and singing) is not among them.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as ItemBank from '@/lib/ear/item-bank'
import { resolveEarSubset } from '@/lib/ear/subsets'
import type * as NativeBuild from '@/lib/native-build'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { midiToFreq } from '@/lib/scale-data'
import { earPlayerRating, recordIdentificationAnswer, resetEarLabStore, setHomeAnswerMode, } from '@/stores/ear-lab-store'
import { registerShellApi } from '@/stores/native-shell-store'
import type { EarStageProps } from './EarStage'
import { StageSkinContext } from './EarStage'
import { GravityDrill } from './GravityDrill'
import { HomeDrill } from './HomeDrill'
import { InstrumentSkinContext } from './instrument-skin'
import { LIT_INSTRUMENTS } from './merc/lit'
import type { RoomState } from './merc/room-context'
import { RoomContext } from './merc/room-context'
import { ROOM_SKIN } from './merc/skin'
import { PAIR_PRACTICE_ROUNDS } from './pair-practice'
import { PullDrill } from './PullDrill'
import { setRevealRule } from './reveal-pacing'
import type { PracticePlate, RatingPlate, RoomBeat, StageRoom, } from './stage-room'

/** What the next question asks, and what the microphone does. */
const asked = vi.hoisted(() => ({
  /** A degree, by its number in the drill's own set. */
  degree: 4,
  /** The Pull's pair, by its bank id. */
  pull: 'pull-7v1',
}))
const mic = vi.hoisted(() => ({
  /** Why it does not open, as the microphone manager names it. */
  fails: null as string | null,
  frames: [] as { f0: number; conf: number }[],
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
  // The app, not the website, which draws the same room: the line of a
  // refused microphone names the phone's Settings.
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/mic-manager', () => ({
  micManager: {
    acquire: () =>
      mic.fails === null
        ? Promise.resolve({} as MediaStream)
        : Promise.reject({ kind: mic.fails, message: 'not open' }),
    release: () => undefined,
  },
}))
vi.mock('@/lib/pitch-f0-stream', () => ({
  createF0Stream: () => ({
    startTask: () => undefined,
    takeFrames: () => mic.frames,
    peekFrames: () => mic.frames,
    latest: () => null,
    latestLevel: () => 0,
    dispose: () => undefined,
  }),
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))
// Every question asks the degree above, in C.
vi.mock('@/lib/ear/item-bank', async (importOriginal) => {
  const original = await importOriginal<typeof ItemBank>()
  return {
    ...original,
    roveRootMidi: () => 60,
    pickHomeItem: (
      _states: unknown,
      _rating: number,
      options?: { set?: ItemBank.DegreeSet },
    ) => {
      const set = options?.set ?? original.HOME_SET
      const degree =
        set.degrees.find((entry) => entry.degree === asked.degree) ??
        set.degrees[0]
      return {
        degree,
        itemId: set.itemId(degree.degree),
        difficulty: degree.seed,
      }
    },
  }
})
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) =>
    bank.find((item) => item.itemId === asked.pull) ?? bank[0],
}))

/** What the drill hands its stage, kept to drive and read back. */
const handed: { props: EarStageProps | undefined } = { props: undefined }
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => {
    // eslint-disable-next-line solid/reactivity -- kept to read back, not drawn
    handed.props = props
    return <AsTheRoomDraws stage={props} />
  },
}))

/** The instrument and the console as the room draws them, until the plate. */
function AsTheRoomDraws(props: { stage: EarStageProps }): JSX.Element {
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

const engine = {
  init: vi.fn(async () => undefined),
  resume: vi.fn(async () => undefined),
  getAudioContext: () => ({}) as AudioContext,
  getVolume: () => 0.8,
  setToneTrim: vi.fn(),
  playTone: vi.fn(async () => undefined),
  playChord: vi.fn().mockResolvedValue(undefined),
  stopTone: vi.fn(),
}

function open(drill: () => JSX.Element): void {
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

const home = (): JSX.Element => <HomeDrill onBack={() => undefined} />
const gravity = (): JSX.Element => <GravityDrill onBack={() => undefined} />
const pull = (): JSX.Element => <PullDrill onBack={() => undefined} />

/** Gravity on a lesson's set of some of the twelve, by their numbers. */
function gravityOn(degrees: readonly number[]): () => JSX.Element {
  const subset = resolveEarSubset(
    'gravity',
    degrees.map((degree) => `gravity:deg-${degree}`),
  )
  if (subset === null) throw new Error(`${degrees.join(', ')} is no set`)
  return () => <GravityDrill onBack={() => undefined} subset={subset} />
}

function stage(): EarStageProps {
  if (!handed.props) throw new Error('the drill handed nothing to its stage')
  return handed.props
}

function room(): StageRoom {
  const own = stage().room
  if (!own) throw new Error('the drill handed its stage no room')
  return own
}

/** Run the clock until the room is on `beat`, and give every line the stage
 *  said on the way, in order. */
async function until(beat: RoomBeat): Promise<string[]> {
  const said: string[] = []
  for (let ms = 0; ms < 20_000; ms += 50) {
    if (said.at(-1) !== stage().status) said.push(stage().status)
    if (room().beat() === beat) return said
    await vi.advanceTimersByTimeAsync(50)
  }
  throw new Error(`the room never came to ${beat}`)
}

/** A run begun, every line said until its first answer is due. */
async function ask(): Promise<string[]> {
  room().again?.()
  return until('answer')
}

/** The next question, once the verdict on the stage has been held. */
async function askNext(): Promise<string[]> {
  await until('listen')
  return until('answer')
}

/** Answer the question waiting, by its key, as a tap. */
function press(key: string): void {
  const found = stage()
    .keys?.()
    .find((entry) => entry.key === key)
  if (!found) throw new Error(`no key ${key}`)
  found.action(0)
}

/** End the run where it is, and read the plate it leaves. */
async function plateNow(): Promise<RatingPlate | PracticePlate> {
  stage().onStop?.()
  await until('done')
  const plate = room().plate?.()
  if (plate?.kind !== 'rating' && plate?.kind !== 'practice') {
    throw new Error('the run left no plate')
  }
  return plate
}

/** Ten frames of a sung note: `semitones` over C, and `cents` off it. */
function sing(semitones: number, cents = 0): void {
  mic.frames = Array.from({ length: 10 }, () => ({
    f0: midiToFreq(60 + semitones) * 2 ** (cents / 1200),
    conf: 0.9,
  }))
}

const consoleNode = (): HTMLElement => screen.getByTestId('console')
/** What the instrument is to a screen reader. */
const instrumentName = (): string | null =>
  within(screen.getByTestId('instrument'))
    .getByRole('img')
    .getAttribute('aria-label')
/** What the sung answer's mic is to a screen reader. */
const micName = (): string | null =>
  screen.getByTestId('merc-mic').getAttribute('aria-label')
/** What the answer pads ask, by the group's name. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
const pads = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.getAttribute('aria-label'))
/** The pad that begins a run: its word, then its line. */
const lead = (): string =>
  within(consoleNode()).getByRole('button', { name: /^Begin/ }).textContent ??
  ''
/** The notes and links under it. */
const under = (): string[] =>
  [...consoleNode().querySelectorAll('p, button:not([data-merc])')].map(
    (node) => node.textContent ?? '',
  )

let unregister: (() => void) | undefined

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  setHomeAnswerMode('tap')
  setRevealRule('switch')
  asked.degree = 4
  asked.pull = 'pull-7v1'
  mic.fails = null
  mic.frames = []
  vi.useFakeTimers()
  // The Pull sounds its pair in the bank's order.
  vi.spyOn(Math, 'random').mockReturnValue(0.3)
})

afterEach(() => {
  cleanup()
  unregister?.()
  unregister = undefined
  handed.props = undefined
  vi.useRealTimers()
  vi.restoreAllMocks()
})

// ── Home ────────────────────────────────────────────────────────

describe("Home's words", () => {
  it('says what it asks at rest', () => {
    open(home)

    expect(stage().name).toBe('Home')
    expect(stage().measures).toBe('Function · degree')
    expect(stage().description).toBe(
      'A short cadence tells your ear where home is. Then one note sounds. Name its scale degree. This is the hearing that transfers to real music: not “a major sixth”, but “that note is La, and it wants to fall to Sol”.',
    )
    expect(stage().status).toBe(
      'A cadence plants the key, then one note sounds. Name its degree.',
    )
    expect(room().prompt).toBe(
      'A cadence plants the key, then one note sounds. Name its degree.',
    )
    expect(room().modeNote?.()).toBe('tapped answers')
    expect(lead()).toBe('Begin12 rounds')
    expect(under()).toEqual([])
  })

  it('says each step of a question answered on the pads, and its verdict', async () => {
    open(home)

    expect(await ask()).toEqual([
      'Planting the key…',
      'The note. Which degree is it?',
      'Which degree was that?',
    ])
    expect(padsAsk()).toBe('Which degree was that?')
    expect(pads()).toEqual([
      '1, Do',
      '2, Re',
      '3, Mi',
      '4, Fa',
      '5, Sol',
      '6, La',
      '7, Ti',
    ])
    expect(room().pinned?.()).toBeNull()

    press('4')
    expect(stage().status).toBe('Yes. Fa (4).')
    expect(instrumentName()).toBe('A glass orb over the scale: Fa (4)')

    await askNext()
    press('5')
    expect(stage().status).toBe('That was Fa (4). Hear it fall home.')
    expect(room().compare?.names()).toEqual({ answer: 'Fa', pick: 'Sol' })
  })

  it("names a round, a slip and the rating's home on the plate", async () => {
    open(home)
    await ask()
    press('4')
    await askNext()
    press('5')

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Function rating',
      outcomes: [{ title: 'Degree 4' }, { title: 'Degree 4 (answered 5)' }],
      slips: [{ expected: '4 Fa', answered: '5 Sol' }],
      lines: [],
    })
  })

  it('names the two of a pair practice, and what was answered in it', async () => {
    open(home)
    await ask()
    press('5')
    const plate = await plateNow()
    plate.slips[0].practise?.()
    await vi.advanceTimersByTimeAsync(0)

    expect(room().practising?.()).toEqual(['4 Fa', '5 Sol'])

    // Fa every round: right when Fa sounded, a miss when Sol did.
    const consequences = new Set<string | undefined>()
    await until('answer')
    for (let round = 1; round < PAIR_PRACTICE_ROUNDS; round++) {
      press('4')
      consequences.add(stage().lastCall?.()?.consequence)
      await askNext()
    }
    expect([...consequences].sort()).toEqual(['', 'You named 4'])

    expect(await plateNow()).toMatchObject({
      kind: 'practice',
      against: ['4 Fa', '5 Sol'],
      source: 'Function rating',
    })
  })
})

describe("Home's words, answered by voice", () => {
  beforeEach(() => setHomeAnswerMode('mic'))

  it('says at rest how a sung answer is read', () => {
    open(home)

    expect(room().modeNote?.()).toBe('sung answers')
    expect(lead()).toBe('Begin12 rounds')
    expect(under()).toEqual([
      'Mic mode answers by ear alone (no buttons to luck into) and reads your intonation on every note. Octave does not matter; sing or play the degree anywhere comfortable.',
    ])
  })

  it("names the mic as the question goes, and says it is the singer's turn", async () => {
    open(home)
    sing(5)
    room().again?.()
    const names: (string | null)[] = []
    for (let ms = 0; ms < 20_000 && room().beat() !== 'reveal'; ms += 50) {
      const name =
        screen.queryByTestId('merc-mic')?.getAttribute('aria-label') ?? null
      if (name !== null && names.at(-1) !== name) names.push(name)
      if (room().beat() === 'answer') {
        expect(stage().status).toBe('Sing or play the degree you heard…')
        expect(room().pinned?.()).toBe('Listening for your note')
      }
      await vi.advanceTimersByTimeAsync(50)
    }

    expect(names).toEqual(['The key', 'The note', 'Listening'])
    expect(micName()).toBe('Next')
  })

  it.each([
    [0, 'Yes. Fa (4), dead in tune.'],
    [7, 'Yes. Fa (4), dead in tune.'],
    [8, 'Yes. Fa (4), 8¢ sharp.'],
    [22, 'Yes. Fa (4), 22¢ sharp.'],
    [-7, 'Yes. Fa (4), dead in tune.'],
    [-31, 'Yes. Fa (4), 31¢ flat.'],
  ])('says how a right note sat, %i cents off', async (cents, verdict) => {
    open(home)
    sing(5, cents)
    await ask()
    await until('reveal')

    expect(stage().status).toBe(verdict)
  })

  it('says a wrong note as a tapped one, and the plate names the voice', async () => {
    open(home)
    sing(7)
    await ask()
    await until('reveal')
    expect(stage().status).toBe('That was Fa (4). Hear it fall home.')
    sing(5, 21)
    await askNext()
    await until('reveal')

    expect(await plateNow()).toMatchObject({
      source: 'Voice rating',
      outcomes: [{ title: 'Degree 4 (answered 5)' }, { title: 'Degree 4' }],
      slips: [{ expected: '4 Fa', answered: '5 Sol' }],
      lines: ['Voice typically 21¢ off when right'],
    })
  })

  it('asks once more for a note it did not catch, then skips the round', async () => {
    open(home)
    await ask()

    expect(await until('reveal')).toEqual([
      'Sing or play the degree you heard…',
      'Did not catch that. Once more, louder and steadier.',
      'No clear take. That was Fa (4). Round skipped, rating untouched.',
    ])

    expect(await plateNow()).toMatchObject({
      outcomes: [{ title: 'Degree 4 (skipped)' }],
      lines: ['1 skipped (unclear)'],
    })
  })

  it('weighs the ear against the voice once both are rated', async () => {
    const rate = (drillId: string, answers: number): void => {
      for (let i = 0; i < answers; i++) {
        recordIdentificationAnswer({
          drillId,
          itemId: 'home:deg-4',
          itemDifficulty: { rating: 1600, attempts: 0 },
          correct: true,
          guessRate: 0,
          expected: 'deg-4',
          answered: 'deg-4',
          updateItem: false,
        })
      }
    }
    const weighed = async (): Promise<string | undefined> => {
      open(home)
      sing(5)
      await ask()
      await until('reveal')
      const plate = await plateNow()
      cleanup()
      return plate.lines?.at(-1)
    }
    const rounded = (drillId: string): number =>
      Math.round(earPlayerRating(drillId).rating)

    // One answer each, the same: within forty of each other.
    rate('home', 1)
    expect(await weighed()).toBe('Ear and voice are moving together.')

    rate('home', 10)
    expect(await weighed()).toBe(
      `Your ear (tap ${rounded('home')}) leads your voice (sing ${rounded('home-sing')}). The hearing is there; drill the production.`,
    )

    rate('home-sing', 30)
    expect(await weighed()).toBe(
      `Your voice (sing ${rounded('home-sing')}) leads your ear (tap ${rounded('home')}). That's rare, and worth more tap rounds.`,
    )
  })
})

describe("Home's words about a microphone it did not get", () => {
  it('waits for it, then says that it is off and where to turn it on, or that it did not open', async () => {
    unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    setHomeAnswerMode('mic')
    mic.fails = 'permission-denied'
    open(home)
    const begin = () =>
      within(consoleNode()).getByRole('button', { name: /^Beg/ })
    fireEvent.click(begin())

    expect(under().at(-1)).toBe('Waiting for the microphone…')

    await vi.advanceTimersByTimeAsync(0)
    expect(under().slice(1)).toEqual([
      'The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping.',
      'Open Settings',
      'Use Tap instead',
    ])

    // Turned on, but a call has it: Settings would not help.
    mic.fails = 'device-busy'
    fireEvent.click(begin())
    await vi.advanceTimersByTimeAsync(0)
    expect(under().slice(1)).toEqual([
      'The microphone did not open. Check that no other app is using it, then try again.',
      'Use Tap instead',
    ])
  })
})

// ── Gravity ─────────────────────────────────────────────────────

describe("Gravity's words", () => {
  it('says what it asks at rest', () => {
    open(gravity)

    expect(stage().name).toBe('Gravity')
    expect(stage().measures).toBe('Function · chromatic')
    expect(stage().description).toBe(
      'A cadence plants the key and one note sounds (any of the twelve, not just the scale). Name it: the diatonic seven by number, the others by their leaning (♭2, ♭3, ♯4, ♭6, ♭7). Tap answers rate under Gravity with a one-in-twelve guess floor; sung or played answers rate on their own track and never touch the yardsticks.',
    )
    expect(room().prompt).toBe(
      'A cadence, then one note (any of the twelve). Which?',
    )
    expect(lead()).toBe('Begin12 rounds')
  })

  it('names a degree by its leaning, in the verdict and on the plate', async () => {
    asked.degree = 9
    open(gravity)

    expect((await ask()).at(-1)).toBe('Which of the twelve was that?')
    expect(padsAsk()).toBe('Which of the twelve was that?')
    expect(pads()).toEqual([
      '1, Do',
      'flat 2, Ra',
      '2, Re',
      'flat 3, Me',
      '3, Mi',
      '4, Fa',
      'sharp 4, Fi',
      '5, Sol',
      'flat 6, Le',
      '6, La',
      'flat 7, Te',
      '7, Ti',
    ])

    press('9')
    expect(stage().status).toBe('Yes. Le (♭6).')
    await askNext()
    press('0')
    expect(stage().status).toBe('That was Le (♭6). Hear it fall home.')
    expect(instrumentName()).toBe('A glass orb over the scale: Le (♭6)')
    expect(room().compare?.names()).toEqual({ answer: 'Le', pick: 'La' })

    expect(await plateNow()).toMatchObject({
      source: 'Gravity rating',
      outcomes: [{ title: 'Degree ♭6' }, { title: 'Degree ♭6 (answered 6)' }],
      slips: [{ expected: '♭6 Le', answered: '6 La' }],
    })
  })

  it.each<[readonly number[], string, string]>([
    [
      [1, 2],
      'A cadence, then one note (1 or ♭2). Which?',
      'Which of the two was that?',
    ],
    [
      [1, 2, 3],
      'A cadence, then one note (1, ♭2 or 2). Which?',
      'Which of the three was that?',
    ],
    [
      [1, 2, 3, 4],
      'A cadence, then one note (1, ♭2, 2 or ♭3). Which?',
      'Which of the four was that?',
    ],
    [
      [1, 2, 3, 4, 5],
      'A cadence, then one note (1, ♭2, 2, ♭3 or 3). Which?',
      'Which of the five was that?',
    ],
    [
      [1, 2, 3, 4, 5, 6],
      'A cadence, then one note (1, ♭2, 2, ♭3, 3 or 4). Which?',
      'Which of the six was that?',
    ],
    [
      [1, 2, 3, 4, 5, 6, 7],
      'A cadence, then one note (1, ♭2, 2, ♭3, 3, 4 or ♯4). Which?',
      'Which of the seven was that?',
    ],
    [
      [1, 2, 3, 4, 5, 6, 7, 8],
      'A cadence, then one note (1, ♭2, 2, ♭3, 3, 4, ♯4 or 5). Which?',
      'Which of the eight was that?',
    ],
    [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      'A cadence, then one note (1, ♭2, 2, ♭3, 3, 4, ♯4, 5 or ♭6). Which?',
      'Which of the nine was that?',
    ],
    [
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      'A cadence, then one note (1, ♭2, 2, ♭3, 3, 4, ♯4, 5, ♭6 or 6). Which?',
      'Which of the ten was that?',
    ],
    [
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      'A cadence, then one note (1, ♭2, 2, ♭3, 3, 4, ♯4, 5, ♭6, 6 or ♭7). Which?',
      'Which of the eleven was that?',
    ],
  ])(
    'counts a set of %j in its question',
    async (degrees, prompt, question) => {
      open(gravityOn(degrees))

      expect(room().prompt).toBe(prompt)
      expect(stage().status).toBe(prompt)

      await ask()
      expect(stage().status).toBe(question)
      expect(padsAsk()).toBe(question)
    },
  )

  it("says what a lesson's set asks, and names its rating as the set's", async () => {
    open(gravityOn([11, 12]))

    expect(lead()).toBe('Begin12 rounds · ♭7 (Te) and 7 (Ti)')
    expect(under()).toEqual([
      'Only ♭7 (Te) and 7 (Ti) this time, two of the twelve. Rated on their own: your Gravity rating stays as it is.',
    ])

    await ask()
    press('1')
    expect((await plateNow()).source).toBe('Gravity rating on this set')
    cleanup()

    setHomeAnswerMode('mic')
    open(gravityOn([11, 12]))
    sing(10)
    await ask()
    await until('reveal')
    expect((await plateNow()).source).toBe('Voice rating on this set')
  })
})

// ── The Pull ────────────────────────────────────────────────────

describe("The Pull's words", () => {
  it('says what it asks at rest', () => {
    open(pull)

    expect(stage().name).toBe('The Pull')
    expect(stage().measures).toBe('Function · tendency')
    expect(stage().description).toBe(
      'A cadence plants the key, then two degrees sound, one after the other. Which one wants to move? The leading tone leans hardest, up to home; 4 leans down to 3; 6 and 2 lean more gently; 1, 3 and 5 rest. A miss plays the leaning note again and lets it resolve, so you hear the pull.',
    )
    expect(room().prompt).toBe(
      'Two degrees over the key. Which one leans harder?',
    )
    expect(lead()).toBe('Begin12 rounds')
  })

  it('says each step of a question, and names the two pads', async () => {
    open(pull)

    expect(await ask()).toEqual([
      'Listen to the two notes…',
      'Which note leans harder: the first, or the second?',
    ])
    expect(padsAsk()).toBe('Which note leans harder: the first, or the second?')
    expect(pads()).toEqual(['The first', 'The second'])
  })

  it.each([
    // The pair, the coin, the verdict once named right and once wrong, and
    // what the beam says of the two.
    [
      'pull-7v1',
      0.3,
      'Yes. The first, Ti leaning to Do′.',
      'That was the first, Ti leaning to Do′. Listen again.',
      'A beam tipped toward the first note: Ti leaning to Do′; Do at rest',
    ],
    [
      'pull-7v1',
      0.8,
      'Yes. The second, Ti leaning to Do′.',
      'That was the second, Ti leaning to Do′. Listen again.',
      'A beam tipped toward the second note: Ti leaning to Do′; Do at rest',
    ],
    [
      'pull-4v3',
      0.3,
      'Yes. The first, Fa leaning to Mi.',
      'That was the first, Fa leaning to Mi. Listen again.',
      'A beam tipped toward the first note: Fa leaning to Mi; Mi at rest',
    ],
    [
      'pull-6v5',
      0.8,
      'Yes. The second, La leaning to Sol.',
      'That was the second, La leaning to Sol. Listen again.',
      'A beam tipped toward the second note: La leaning to Sol; Sol at rest',
    ],
    [
      'pull-7v2',
      0.3,
      'Yes. The first, Ti leaning to Do′.',
      'That was the first, Ti leaning to Do′. Listen again.',
      'A beam tipped toward the first note: Ti leaning to Do′; Re leaning to Do',
    ],
  ])(
    'says where %s leans, the coin at %d',
    async (pair, coin, yes, no, beam) => {
      asked.pull = pair
      vi.mocked(Math.random).mockReturnValue(coin)
      const [harder, softer] = coin < 0.5 ? ['1', '2'] : ['2', '1']
      open(pull)
      await ask()
      press(harder)

      expect(stage().status).toBe(yes)
      expect(instrumentName()).toBe(beam)

      await askNext()
      press(softer)

      expect(stage().status).toBe(no)
    },
  )

  // The answers are the places a coin put the notes in: no slip to name.
  it('names the rounds and the rating on the plate, and no slip', async () => {
    open(pull)
    await ask()
    press('1')
    await askNext()
    press('2')

    expect(await plateNow()).toMatchObject({
      source: 'The Pull rating',
      outcomes: [
        { title: 'The first, Ti leaning to Do′' },
        { title: 'The first, Ti leaning to Do′ (answered the second)' },
      ],
      slips: [],
    })
  })
})
