// ============================================================
// The Function drills and the Field Book in another language
// ============================================================
//
// Home, Gravity, The Pull, the Field Book's page and its three drills, as
// Merc's room (EAR_LAB_WITH_MERC) draws them. Each screen is opened in English
// and turned to another language as it stands: at rest, through a question, at
// its verdict and on the plate. The two languages ask two things.
//
//   - The pseudo-language accents and brackets what comes through the language
//     layer. A plain letter on its page is English left in the code, or a word
//     handed to a message as a value. None is left but a degree's syllable, a
//     chord's numeral and a key's letter, which are data in every language, and
//     a song's own name.
//   - Spanish calls the notes themselves Do, Re, Mi, so there a degree is its
//     number (src/lib/ear/degree-words.ts), and no syllable is left on a
//     screen. No catalog is loaded here, so the sentences around it are read
//     from their messages, whatever language those are in.
//
// The walk also counts what it met: every message of these screens in every
// form it has, but for the few that no screen draws, named in UNDRAWN.
//
// What only the older bench draws (a drill's mode and progress words, its own
// plate, the line it says while its sound plays) stays in English and is not
// walked.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import type * as ItemBank from '@/lib/ear/item-bank'
import { listWords, resolveEarSubset } from '@/lib/ear/subsets'
import { EAR_TENDENCY } from '@/lib/ear/tendency.messages'
import type { WildBook } from '@/lib/ear/wild'
import type { Message } from '@/lib/i18n/copy'
import { definedCopies } from '@/lib/i18n/copy'
import { PSEUDO_LOCALE, setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import { holdsNumberByHand, withLocale } from '@/lib/i18n/testing'
import type * as NativeBuild from '@/lib/native-build'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { midiToFreq } from '@/lib/scale-data'
import { earConfusions, recordIdentificationAnswer, resetEarLabStore, setEarAnswerMode, setHomeAnswerMode, } from '@/stores/ear-lab-store'
import { registerShellApi } from '@/stores/native-shell-store'
import type { UvrSession } from '@/stores/uvr-store'
import type { EarStageProps } from './EarStage'
import { StageSkinContext } from './EarStage'
import { FieldBookView } from './FieldBookView'
import { GravityDrill } from './GravityDrill'
import { HOME_DRILL } from './home-drill.messages'
import { HomeDrill } from './HomeDrill'
import { IDENTIFICATION_DRILL } from './identification-drill.messages'
import { InstrumentSkinContext } from './instrument-skin'
import { LIT_INSTRUMENTS } from './merc/lit'
import { LIT_BEAM } from './merc/lit/lit-beam.messages'
import { LIT_PROBE } from './merc/lit/lit-probe.messages'
import { LitChain } from './merc/lit/LitChain'
import type { RoomState } from './merc/room-context'
import { RoomContext } from './merc/room-context'
import { ROOM_SKIN } from './merc/skin'
import { PHRASE_ANSWER } from './phrase-answer.messages'
import { PhraseConsole, SungStrip } from './PhraseConsole'
import { PULL_DRILL } from './pull-drill.messages'
import { PullDrill } from './PullDrill'
import { setRevealRule } from './reveal-pacing'
import type { RoomBeat, RoomPlate, StageRoom } from './stage-room'
import type * as WildAnalysis from './wild-analysis'
import type { WildAnalysisDeps, WildReading } from './wild-analysis'
import { StemLoadError } from './wild-analysis'
import { primeWildReading, resetWildStore, setFieldBookSessionId, } from './wild-store'
import { WildBasslineDrill } from './WildBasslineDrill'
import { WildEchoDrill } from './WildEchoDrill'
import { WildHomeDrill } from './WildHomeDrill'

// ── What the drills ask of the browser, stood in for ────────────

/** What the next question asks. */
const asked = vi.hoisted(() => ({
  /** A degree, by its number in the drill's own set. */
  degree: 4,
  /** The Pull's pair, by its bank id. */
  pull: 'pull-7v1',
}))
const mic = vi.hoisted(() => ({
  refuse: false,
  frames: [] as Partial<PitchFrame>[],
}))
const songs = vi.hoisted(() => ({ list: [] as UvrSession[] }))
/** The reading's outside calls, held one by one: each step ends when the
 *  walk says so. */
const reading = vi.hoisted(() => ({
  instrumental: 'blob:i' as string | null,
  steps: [] as (() => void)[],
  /** What the first file's download throws, or nothing. */
  refuse: undefined as (() => unknown) | undefined,
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
  // The app: the website's line for a refused microphone is English only.
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/mic-manager', () => ({
  micManager: {
    acquire: () =>
      mic.refuse
        ? Promise.reject({ kind: 'permission-denied', message: 'refused' })
        : Promise.resolve({} as MediaStream),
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
vi.mock('./wild-player', () => ({
  playExcerpt: () => ({ done: Promise.resolve(), cancel: () => undefined }),
}))
vi.mock('@/db/services/uvr-service', () => ({
  getStemBlobUrl: async () => null,
}))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => songs.list,
  getUvrSession: (id: string) =>
    songs.list.find((session) => session.sessionId === id),
}))
vi.mock('./wild-analysis', async (importOriginal) => {
  const original = await importOriginal<typeof WildAnalysis>()
  const step = (): Promise<void> =>
    new Promise((resolve) => reading.steps.push(resolve))
  const deps: WildAnalysisDeps = {
    stemUrl: async (_session, stem) =>
      stem === 'instrumental' ? reading.instrumental : `blob:${stem}`,
    fetchBytes: async () => {
      await step()
      if (reading.refuse) throw reading.refuse()
      return new ArrayBuffer(4)
    },
    decode: async () =>
      ({
        numberOfChannels: 1,
        sampleRate: 11_025,
        length: 11_025,
        duration: 252,
        getChannelData: () => new Float32Array(11_025),
      }) as unknown as AudioBuffer,
    detectNotes: async (_mono, _rate, onProgress) => {
      onProgress?.(50)
      await step()
      return []
    },
    detectKey: () => ({
      tonic: 0,
      mode: 'major',
      confidence: 0.6,
      keyName: 'C',
      scaleType: 'major',
    }),
    chordFrames: () => [],
  }
  return { ...original, defaultDeps: () => deps }
})

// ── The stage, drawn as the room draws it ───────────────────────

/** What the screen hands its stage, kept to drive and read back. */
const handed: { props: EarStageProps | undefined } = { props: undefined }
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => {
    // eslint-disable-next-line solid/reactivity -- kept to read back, not drawn
    handed.props = props
    return <AsTheRoomDraws stage={props} />
  },
}))

/** The instrument and the console in the room's skins, until the plate. */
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
  playChord: vi.fn(async () => undefined),
  stopTone: vi.fn(),
}

function open(screenOf: () => JSX.Element): void {
  render(() => (
    <EngineContext.Provider
      value={{
        audioEngine: engine as unknown as AudioEngine,
        practiceEngine: {} as PracticeEngine,
        playbackRuntime: {} as PlaybackRuntime,
        ready: () => true,
      }}
    >
      {screenOf()}
    </EngineContext.Provider>
  ))
}

const back = (): void => undefined
const home = (): JSX.Element => <HomeDrill onBack={back} />
const gravity = (): JSX.Element => <GravityDrill onBack={back} />
const pull = (): JSX.Element => <PullDrill onBack={back} />
const page = (): JSX.Element => <FieldBookView onBack={back} />
const wildHome = (mode: 'major' | 'minor') => (): JSX.Element => (
  <WildHomeDrill reading={readingIn(mode)} onBack={back} />
)
const wildEcho = (mode: 'major' | 'minor') => (): JSX.Element => (
  <WildEchoDrill reading={readingIn(mode)} onBack={back} />
)
const wildBassline = (mode: 'major' | 'minor') => (): JSX.Element => (
  <WildBasslineDrill reading={readingIn(mode)} onBack={back} />
)

/** Gravity on a lesson's set of some of the twelve, by their numbers. */
function gravityOn(degrees: readonly number[]): () => JSX.Element {
  const subset = resolveEarSubset(
    'gravity',
    degrees.map((degree) => `gravity:deg-${degree}`),
  )
  if (subset === null) throw new Error(`${degrees.join(', ')} is no set`)
  return () => <GravityDrill onBack={back} subset={subset} />
}

/** One item of each kind, in C major or in E minor. */
function bookIn(mode: 'major' | 'minor'): WildBook {
  const at = (kind: string): string => `wild:s1:${kind}:0`
  return {
    sessionId: 's1',
    key:
      mode === 'major'
        ? { tonicPc: 0, mode, keyName: 'C' }
        : { tonicPc: 4, mode, keyName: 'E' },
    home: [
      {
        kind: 'home',
        itemId: at('home'),
        startS: 0,
        endS: 2,
        degree: 3,
        midi: 64,
      },
    ],
    echo: [
      {
        kind: 'echo',
        itemId: at('echo'),
        startS: 4,
        endS: 6,
        degrees: [1, 2, 3],
        midis: [60, 62, 64],
        onsetsS: [0.3, 0.6, 0.9],
      },
    ],
    bassline: [
      {
        kind: 'bassline',
        itemId: at('bassline'),
        startS: 8,
        endS: 12,
        fromDegree: 1,
        toDegree: 5,
        switchS: 2,
      },
    ],
  }
}

function readingIn(mode: 'major' | 'minor', book?: Partial<WildBook>) {
  return {
    book: { ...bookIn(mode), ...book },
    stems: {
      vocal: { duration: 252 } as AudioBuffer,
      instrumental: {} as AudioBuffer,
      bass: null,
    },
  } satisfies WildReading
}

const song = (id: string, name: string): UvrSession => ({
  sessionId: id,
  status: 'completed',
  progress: 100,
  createdAt: 1,
  originalFile: { name, size: 1, mimeType: 'audio/mpeg' },
  outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
})

function stage(): EarStageProps {
  if (!handed.props) throw new Error('nothing was handed to the stage')
  return handed.props
}

function room(): StageRoom {
  const own = stage().room
  if (!own) throw new Error('the drill handed its stage no room')
  return own
}

const consoleNode = (): HTMLElement => screen.getByTestId('console')
const instrumentName = (): string | null | undefined =>
  document.querySelector('[data-testid="instrument"] [role="img"]')?.ariaLabel
/** Every word drawn on the instrument, a text at a time. */
const drawn = (): (string | null)[] =>
  [...document.querySelectorAll('svg text')].map((text) => text.textContent)
/** The words on each answer pad: its label, and the line under it. */
const pads = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.textContent)
/** The notes in so far, as the strip shows them. */
const strip = (): (string | null)[] =>
  [...document.querySelectorAll('[data-chip]')].map((chip) => chip.textContent)

/** Run the clock until the room is on `beat`, with a look at the screen each
 *  time it says something new. */
async function until(beat: RoomBeat, look: () => void = back): Promise<void> {
  let seen = ''
  for (let ms = 0; ms < 20_000; ms += 50) {
    const mics = screen.queryByTestId('merc-mic')?.ariaLabel
    const now = [stage().status, instrumentName(), mics].join('|')
    if (now !== seen) look()
    seen = now
    if (room().beat() === beat) return
    await vi.advanceTimersByTimeAsync(50)
  }
  throw new Error(`the room never came to ${beat}`)
}

/** Answer the question waiting, by its keys, as taps. */
function press(...pressed: string[]): void {
  for (const key of pressed) {
    const found = stage()
      .keys?.()
      .find((entry) => entry.key === key)
    if (!found) throw new Error(`no key ${key}`)
    found.action(0)
  }
}

/** A run begun and answered round by round, by its keys, with a look at each
 *  screen on the way, then ended where it is. */
async function play(
  answers: readonly string[][],
  look: () => void = back,
): Promise<void> {
  room().again?.()
  for (const [round, keys] of answers.entries()) {
    if (round > 0) await until('listen', look)
    await until('answer', look)
    press(...keys)
    look()
  }
  stage().onStop?.()
  await until('done', look)
}

/** The plate a run left. */
function plateNow(): Exclude<RoomPlate, { kind: 'threshold' }> {
  const plate = room().plate?.()
  if (!plate || plate.kind === 'threshold') throw new Error('no plate')
  return plate
}

/** A run begun and sung, round by round: what `hears` sets the mic to. */
async function singThrough(
  hears: readonly (() => void)[],
  look: () => void = back,
): Promise<void> {
  room().again?.()
  for (const [round, hear] of hears.entries()) {
    hear()
    if (round > 0) await until('listen', look)
    await until('answer', look)
    await until('reveal', look)
  }
  stage().onStop?.()
  await until('done', look)
}

/** A held note: `semitones` over C, and `cents` off it. */
const note =
  (semitones: number, cents = 0) =>
  (): void => {
    mic.frames = Array.from({ length: 10 }, () => ({
      f0: midiToFreq(60 + semitones) * 2 ** (cents / 1200),
      conf: 0.9,
    }))
  }
const nothing = (): void => {
  mic.frames = []
}
/** A phrase sung in free time, then silence enough to close the answer. */
const phrase =
  (...midis: number[]) =>
  (): void => {
    const at = (t: number, midi: number): Partial<PitchFrame> => ({
      t: Math.round(t * 1000) / 1000,
      f0: midi > 0 ? midiToFreq(midi) : 0,
      conf: midi > 0 ? 0.9 : 0,
      rms: midi > 0 ? 0.2 : 0.01,
    })
    const frames = midis.flatMap((midi, i) => [
      ...Array.from({ length: 22 }, (_, k) =>
        at(0.2 + i * 0.5 + k * 0.016, midi),
      ),
      ...Array.from({ length: 9 }, (_, k) => at(0.55 + i * 0.5 + k * 0.016, 0)),
    ])
    const end = 0.2 + midis.length * 0.5
    mic.frames = [
      ...frames,
      ...Array.from({ length: 90 }, (_, k) => at(end + k * 0.016, 0)),
    ]
  }

/** Right answers on a drill's own track, a run of them or a single one. */
function rate(drillId: string, answers: number): void {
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

function startOver(): void {
  cleanup()
  localStorage.clear()
  resetEarLabStore()
  resetWildStore()
  setHomeAnswerMode('tap')
  setEarAnswerMode('wild-echo', 'tap')
  setRevealRule('switch')
  asked.degree = 4
  asked.pull = 'pull-7v1'
  mic.refuse = false
  mic.frames = []
  songs.list = [song('s1', 'Blue Moon.mp3')]
  reading.instrumental = 'blob:i'
  reading.steps = []
  reading.refuse = undefined
  // The Pull sounds its pair in the bank's order.
  vi.mocked(Math.random).mockReturnValue(0.3)
}

// ── Every screen of the six drills and the page ─────────────────

type Scene = (look: () => void) => void | Promise<void>

/** The page reading a song: a look at each step, the chords' among them,
 *  which are read between two paints. */
async function readTheSong(look: () => void): Promise<void> {
  setFieldBookSessionId('s1')
  open(page)
  let seen = ''
  const lookIfNew = (): void => {
    if (stage().status !== seen) look()
    seen = stage().status
  }
  lookIfNew()
  for (let i = 0; i < 6; i++) {
    await vi.advanceTimersByTimeAsync(10)
    lookIfNew()
    reading.steps.shift()?.()
    for (let turn = 0; turn < 40; turn++) {
      await Promise.resolve()
      lookIfNew()
    }
  }
}

const SCENES: Readonly<Record<string, Scene>> = {
  'Home, tapped': async (look) => {
    open(home)
    look()
    await play([['4'], ['5']], look)
  },
  'a pair practice of Home': async (look) => {
    open(home)
    await play([['5']])
    plateNow().slips[0].practise?.()
    await vi.advanceTimersByTimeAsync(0)
    // One of the two every round: right, or a miss. The line under a practice
    // verdict is made as the answer is given and kept with it, so the answer is
    // given in the language it is looked for in.
    for (let round = 0; round < 6; round++) {
      await until('answer', look)
      withLocale(PSEUDO_LOCALE, () => press('4'))
      look()
      await until('listen')
    }
    stage().onStop?.()
    await until('done', look)
  },
  'Home, sung': async (look) => {
    setHomeAnswerMode('mic')
    open(home)
    look()
    await singThrough(
      [note(5), note(5, 30), note(5, -30), note(7), nothing],
      look,
    )
  },
  "Home's ear against its voice": async (look) => {
    // Level, then each well over the other.
    for (const [ear, voice] of [
      [1, 0],
      [40, 0],
      [1, 40],
    ]) {
      startOver()
      setHomeAnswerMode('mic')
      rate('home', ear)
      rate('home-sing', voice)
      open(home)
      await singThrough([note(5)], look)
    }
  },
  'a microphone Home did not get': async (look) => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    setHomeAnswerMode('mic')
    mic.refuse = true
    open(home)
    fireEvent.click(within(consoleNode()).getAllByRole('button')[0])
    look()
    await vi.advanceTimersByTimeAsync(0)
    look()
    unregister()
  },
  Gravity: async (look) => {
    asked.degree = 9
    open(gravity)
    look()
    await play([['9'], ['0']], look)
  },
  "a lesson's sets of Gravity": async (look) => {
    for (let size = 2; size < 12; size++) {
      startOver()
      open(gravityOn(Array.from({ length: size }, (_, i) => i + 1)))
      look()
      await play([['1']], look)
    }
    startOver()
    setHomeAnswerMode('mic')
    open(gravityOn([11, 12]))
    await singThrough([note(10)], look)
  },
  'The Pull': async (look) => {
    for (const [pair, coin] of [
      ['pull-7v1', 0.3],
      ['pull-6v2', 0.8],
      ['pull-4v2', 0.8],
    ] as const) {
      startOver()
      asked.pull = pair
      vi.mocked(Math.random).mockReturnValue(coin)
      open(pull)
      look()
      await play([['1'], ['2']], look)
    }
  },
  "the Field Book's page, no song open": (look) => {
    open(page)
    look()
    songs.list = [song('8f3a9c1d', '.mp3')]
    setFieldBookSessionId('8f3a9c1d')
    look()
  },
  "the Field Book's page, reading a song": readTheSong,
  "the Field Book's page, a song it could not read": async (look) => {
    reading.instrumental = null
    await readTheSong(look)
    for (const thrown of [
      new StemLoadError(new TypeError('Failed to fetch')),
      new Error('Unable to decode audio data'),
    ]) {
      startOver()
      reading.refuse = () => thrown
      await readTheSong(look)
    }
  },
  "the Field Book's page, read": (look) => {
    setFieldBookSessionId('s1')
    rate('wild-home', 1)
    const one = bookIn('minor')
    for (const book of [
      one,
      {
        home: [...one.home, ...one.home],
        echo: [...one.echo, ...one.echo],
        bassline: [...one.bassline, ...one.bassline],
      },
      { home: [], echo: [], bassline: [] },
    ]) {
      primeWildReading('s1', readingIn('minor', book))
      open(page)
      look()
      cleanup()
    }
  },
  'Home in the Wild': async (look) => {
    for (const mode of ['major', 'minor'] as const) {
      startOver()
      open(wildHome(mode))
      look()
      await play([['3'], ['5']], look)
    }
  },
  'Echo in the Wild, tapped': async (look) => {
    for (const mode of ['major', 'minor'] as const) {
      startOver()
      open(wildEcho(mode))
      look()
      await play(
        [
          ['8', '2', '3'],
          ['1', '3', '2'],
        ],
        look,
      )
    }
  },
  'Echo in the Wild, sung': async (look) => {
    setEarAnswerMode('wild-echo', 'mic')
    open(wildEcho('major'))
    look()
    await singThrough([phrase(48, 50, 52), phrase(48, 59, 50), nothing], look)
  },
  'a microphone Echo in the Wild did not get': async (look) => {
    setEarAnswerMode('wild-echo', 'mic')
    mic.refuse = true
    open(wildEcho('major'))
    fireEvent.click(within(consoleNode()).getAllByRole('button')[0])
    await vi.advanceTimersByTimeAsync(0)
    look()
  },
  'Bassline in the Wild': async (look) => {
    for (const mode of ['major', 'minor'] as const) {
      startOver()
      open(wildBassline(mode))
      look()
      await play([['5'], ['4']], look)
    }
  },
}

// ── What a screen says ──────────────────────────────────────────

const SPOKEN = ['aria-label', 'aria-valuetext', 'title', 'alt', 'placeholder']

/** Every text under a node, and every name it has for a screen reader. */
function textsOf(node: Element): (string | null)[] {
  const texts: (string | null)[] = []
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) texts.push(walker.currentNode.textContent)
  for (const element of node.querySelectorAll('*')) {
    texts.push(...SPOKEN.map((name) => element.getAttribute(name)))
  }
  return texts
}

/** The words of a plate that a drill gives it. */
function plateWords(plate: RoomPlate | null): string[] {
  if (plate === null || plate.kind === 'threshold') return []
  return [
    plate.source,
    ...plate.outcomes.map((outcome) => outcome.title),
    ...plate.slips.flatMap((slip) => [slip.expected, slip.answered]),
    ...(plate.lines ?? []),
    ...(plate.kind === 'practice' ? plate.against : []),
  ]
}

/** Each line the screen has now, drawn or spoken: what it hands the room, and
 *  what stands on its instrument and its console. */
function linesNow(): string[] {
  const at = stage()
  const own = at.room
  const chip = at.chip?.() ?? null
  const compared = own?.compare?.names() ?? null
  const lines = [
    at.name,
    at.measures,
    at.description,
    // The room writes a stage's mode only where it has no run to write of.
    own === undefined ? at.mode : null,
    // While a sound plays the room says the task, or nothing.
    own?.beat() === 'listen' ? null : at.status,
    chip?.label,
    chip?.value,
    own?.prompt,
    own?.modeNote?.(),
    own?.pinned?.(),
    ...(own?.practising?.() ?? []),
    compared?.answer,
    compared?.pick,
    // A rated run keeps what a verdict did to the rating for its plate.
    own?.run() === 'rated' ? null : at.lastCall?.()?.consequence,
    ...plateWords(own?.plate?.() ?? null),
    ...[...document.querySelectorAll('[data-testid="instrument"]')].flatMap(
      textsOf,
    ),
    ...[...document.querySelectorAll('[data-testid="console"]')].flatMap(
      textsOf,
    ),
  ]
  return lines.filter((line): line is string => (line ?? '') !== '')
}

const SYLLABLES = 'Do|Ra|Re|Me|Mi|Fa|Fi|Sol|Le|La|Te|Ti'
const NUMERALS = 'vii°|VII|vii|vi|VI|iv|IV|iii|III|ii°|II|ii|i|I|v|V'
const word = (words: string): RegExp =>
  new RegExp(`(?<![A-Za-z])(?:${words})(?![A-Za-z])`, 'gu')
const SYLLABLE = word(SYLLABLES)
/** A degree's syllable, a chord's numeral, a key's letter, and what the player
 *  called a song: data, the same in every language. */
const DATA = word(`${SYLLABLES}|${NUMERALS}|C|E|Blue Moon|8f3a9c`)

/** The lines in which a plain letter is left once the data is taken out, or a
 *  number in the marks code types. */
const inEnglish = (lines: Iterable<string>): string[] =>
  [...lines].filter(
    (line) =>
      /[a-z]/iu.test(line.replaceAll(DATA, '')) || holdsNumberByHand(line),
  )

// ── What the walk met ───────────────────────────────────────────

/** The modules these screens read, by id. */
const WALKED = [
  'i18n:ear-home-drill',
  'i18n:ear-mic-refused',
  'i18n:ear-gravity-drill',
  'i18n:ear-pull-drill',
  'i18n:ear-tendency',
  'i18n:ear-wild',
  'i18n:ear-field-book',
  'i18n:ear-song-reading',
  'i18n:ear-phrase-answer',
  'i18n:ear-wild-drills',
  'i18n:ear-lit-probe',
  'i18n:ear-lit-beam',
  'i18n:ear-lit-orbs',
  'i18n:ear-lit-field-book',
]

/** Their messages that no screen draws today, and Gravity's question over a
 *  set of a size no lesson has. */
const UNDRAWN = [
  'i18n:ear-gravity-drill questionOfMany other',
  'i18n:ear-tendency pair',
  'i18n:ear-tendency pairShort',
  'i18n:ear-field-book read',
  'i18n:ear-lit-beam tippedAlone first',
  'i18n:ear-lit-beam tippedAlone second',
  'i18n:ear-lit-field-book readingSong',
  'i18n:ear-lit-field-book readSong',
  'i18n:ear-lit-field-book nameReadSong',
]

/** Each form of a message: a text's one, a count's, a choice's cases. */
function formsOf(key: string, message: Message): [string, string][] {
  if (typeof message === 'string') return [[key, message]]
  if (typeof message === 'function') throw new Error(`${key} is a function`)
  const forms = message.kind === 'select' ? message.cases : message.forms
  return Object.entries(forms).map(([name, text]) => [`${key} ${name}`, text])
}

/** A form as the pseudo-language writes it: a count in digits, and for any
 *  other value a word or a message of its own, whole. */
function asWritten(text: string): RegExp {
  const parts = pseudoLocalize(text)
    .split(/(\{\w+\})/u)
    .map((part, i) => {
      if (i % 2 === 0) return part.replaceAll(/[.*+?^${}()|[\]\\]/gu, '\\$&')
      return part === '{n}' ? '\\d+' : '(?:⟦[^⟦⟧]*⟧|[^⟦⟧])+'
    })
  return new RegExp(parts.join(''), 'u')
}

describe('Every screen of the Function drills and the Field Book', () => {
  /** The lines each scene had, in the two languages. */
  const walked: {
    scene: string
    pseudo: ReadonlySet<string>
    spanish: ReadonlySet<string>
  }[] = []

  beforeAll(async () => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random')
    for (const [scene, run] of Object.entries(SCENES)) {
      const pseudo = new Set<string>()
      const spanish = new Set<string>()
      startOver()
      await run(() => {
        for (const line of withLocale(PSEUDO_LOCALE, linesNow)) pseudo.add(line)
        for (const line of withLocale('es', linesNow)) spanish.add(line)
      })
      walked.push({ scene, pseudo, spanish })
    }
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  }, 60_000)

  it('leaves no word in English in the pseudo-language', () => {
    for (const { scene, pseudo } of walked) {
      expect(inEnglish(pseudo), scene).toEqual([])
    }
  })

  it('leaves no syllable in Spanish, but in what Home says of itself', () => {
    const description = withLocale('es', () => HOME_DRILL.description)
    for (const { scene, spanish } of walked) {
      expect(
        [...spanish].filter(
          (line) => line !== description && line.search(SYLLABLE) >= 0,
        ),
        scene,
      ).toEqual([])
    }
  })

  it('met every message these screens draw, in every form', () => {
    const lines = [...new Set(walked.flatMap(({ pseudo }) => [...pseudo]))]
    const unmet = WALKED.flatMap((id) => {
      const copy = definedCopies().get(id)
      if (!copy) throw new Error(`no copy is called ${id}`)
      return Object.entries(copy.english)
        .flatMap(([key, message]) => formsOf(key, message))
        .filter(([, text]) => !lines.some((line) => asWritten(text).test(line)))
        .map(([name]) => `${id} ${name}`)
    })

    expect(unmet.sort()).toEqual([...UNDRAWN].sort())
  })
})

// ── A degree in Spanish ─────────────────────────────────────────

describe('A degree in Spanish', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random')
    startOver()
    setAppLocale('es')
  })

  afterEach(() => {
    cleanup()
    handed.props = undefined
    setAppLocale('en')
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  const NUMBERS = ['1', '2', '3', '4', '5', '6', '7']
  /** A phrase of numbers as a screen writes it: on one line. */
  const inARow = (numbers: string): string => numbers.replaceAll(' ', '\u00a0')
  /** The cadence's lamps, over the orb and over the beam. */
  const LAMPS = ['I', 'IV', 'V', 'I']

  it('is its number alone on the pads of Home, in its verdict and on its plate', async () => {
    open(home)
    room().again?.()
    await until('answer')
    expect(pads()).toEqual(NUMBERS)

    press('4')
    expect(stage().status).toBe(IDENTIFICATION_DRILL.right({ answer: '4' }))
    expect(instrumentName()).toBe(LIT_PROBE.told({ degree: '4' }))
    // The orb's own degree, then the column's seven from the foot.
    expect(drawn()).toEqual([...LAMPS, '4', ...NUMBERS, LIT_PROBE.home])

    await until('listen')
    await until('answer')
    press('5')
    expect(stage().status).toBe(HOME_DRILL.wrong({ degree: '4' }))
    expect(room().compare?.names()).toEqual({ answer: '4', pick: '5' })

    stage().onStop?.()
    await until('done')
    expect(plateNow().slips).toMatchObject([{ expected: '4', answered: '5' }])
    // The record is what it is in English.
    expect(earConfusions('home')).toEqual({ 'deg-4>deg-5': 1 })

    plateNow().slips[0].practise?.()
    await vi.advanceTimersByTimeAsync(0)
    expect(room().practising?.()).toEqual(['4', '5'])
  })

  it('is its number where Home says how a sung note sat', async () => {
    setHomeAnswerMode('mic')
    open(home)
    const said = new Set<string>()
    await singThrough([note(5), note(5, 22), nothing], () => {
      if (room().beat() === 'reveal') said.add(stage().status)
    })

    expect([...said]).toEqual([
      HOME_DRILL.rightInTune({ degree: '4' }),
      HOME_DRILL.rightOff('sharp', { degree: '4', cents: 22 }),
      HOME_DRILL.skipped({ degree: '4' }),
    ])
  })

  it('keeps its leaning on the twelve of Gravity, and in a set of them', async () => {
    asked.degree = 9
    open(gravity)
    await play([['0']])
    expect(plateNow().slips).toMatchObject([{ expected: '♭6', answered: '6' }])

    room().again?.()
    await until('answer')
    expect(pads()).toEqual('1 ♭2 2 ♭3 3 4 ♯4 5 ♭6 6 ♭7 7'.split(' '))
    press('0')
    expect(stage().status).toBe(HOME_DRILL.wrong({ degree: '♭6' }))
    expect(room().compare?.names()).toEqual({ answer: '♭6', pick: '6' })
    cleanup()

    open(gravityOn([11, 12]))
    const set = listWords(['♭7', '7'], 'and')
    expect(within(consoleNode()).getAllByRole('button')[0].textContent).toMatch(
      new RegExp(`${set}$`, 'u'),
    )
    expect(consoleNode().querySelector('p')?.textContent).toContain(` ${set} `)
  })

  it('leans to a number in The Pull, the tonic above to 8', async () => {
    open(pull)
    await play([['1']])
    const leaning = EAR_TENDENCY.leaning({ degree: '7', home: '8' })
    expect(plateNow().outcomes).toMatchObject([
      { title: PULL_DRILL.aloneLeaning('first', { leaning }) },
    ])

    room().again?.()
    await until('answer')
    press('2')
    const other = EAR_TENDENCY.atRest({ degree: '1' })
    expect(stage().status).toBe(
      IDENTIFICATION_DRILL.wrong({
        answer: PULL_DRILL.inLineLeaning('first', { leaning }),
      }),
    )
    expect(instrumentName()).toBe(LIT_BEAM.tipped('first', { leaning, other }))
    expect(drawn()).toEqual([
      ...LAMPS,
      LIT_BEAM.pan('first'),
      leaning,
      LIT_BEAM.pan('second'),
      other,
    ])
  })

  it.each(['major', 'minor'] as const)(
    'is its number in Home in the Wild, in a %s key',
    async (mode) => {
      open(wildHome(mode))
      room().again?.()
      await until('answer')
      expect(pads()).toEqual(NUMBERS)

      press('5')
      expect(stage().status).toBe(IDENTIFICATION_DRILL.wrong({ answer: '3' }))
      expect(instrumentName()).toBe(LIT_PROBE.told({ degree: '3' }))
      stage().onStop?.()
      await until('done')
      expect(plateNow()).toMatchObject({
        source: IDENTIFICATION_DRILL.ratingSource({
          drill: stage().name,
        }),
        outcomes: [
          { title: IDENTIFICATION_DRILL.missed({ answer: '3', pick: '5' }) },
        ],
        slips: [{ expected: '3', answered: '5' }],
      })
      expect(earConfusions('wild-home')).toEqual({ '3>5': 1 })
    },
  )

  it.each([
    ['major', 'Do Mi Re'],
    ['minor', 'Do Me Re'],
  ] as const)(
    'writes a phrase in numbers in Echo in the Wild, in a %s key, and saves it in syllables',
    async (mode, saved) => {
      open(wildEcho(mode))
      room().again?.()
      await until('answer')
      expect(pads()).toEqual([...NUMBERS, '8'])
      expect(drawn()).toEqual([...NUMBERS, '8'])

      press('8', '3')
      expect(strip()).toEqual(['1', '3'])
      press('2')
      expect(stage().status).toBe(
        IDENTIFICATION_DRILL.wrong({ answer: inARow('1 2 3') }),
      )
      expect(earConfusions('wild-echo')).toEqual({
        [`wild:s1:echo:0>${saved}`]: 1,
      })

      stage().onStop?.()
      await until('done')
      expect(plateNow()).toMatchObject({
        outcomes: [
          {
            title: IDENTIFICATION_DRILL.missed({
              answer: inARow('1 2 3'),
              pick: inARow('1 3 2'),
            }),
          },
        ],
        slips: [{ expected: inARow('1 2 3'), answered: inARow('1 3 2') }],
      })
    },
  )

  it('writes a phrase sung in numbers, and says when nothing was heard', async () => {
    setEarAnswerMode('wild-echo', 'mic')
    open(wildEcho('major'))
    await singThrough([phrase(48, 59, 50), nothing])

    // The silent round says so on its mark, and is no slip of the ear.
    expect(plateNow()).toMatchObject({
      outcomes: [
        {
          title: IDENTIFICATION_DRILL.missed({
            answer: inARow('1 2 3'),
            pick: inARow('1 7 2'),
          }),
        },
        {
          title: IDENTIFICATION_DRILL.missed({
            answer: inARow('1 2 3'),
            pick: PHRASE_ANSWER.nothingHeard,
          }),
        },
      ],
      slips: [{ expected: inARow('1 2 3'), answered: inARow('1 7 2') }],
    })
    expect(earConfusions('wild-echo-sing')).toEqual({
      'wild:s1:echo:0>Do Ti Re': 1,
      'wild:s1:echo:0>nothing the mic could hear': 1,
    })
  })

  it('leaves the numerals of Bassline in the Wild to stand alone', async () => {
    open(wildBassline('major'))
    room().again?.()
    await until('answer')
    expect(pads()).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'])

    press('4')
    expect(stage().status).toBe(IDENTIFICATION_DRILL.wrong({ answer: 'V' }))
    stage().onStop?.()
    await until('done')
    expect(earConfusions('wild-bassline')).toEqual({ '5>4': 1 })
  })

  it('takes its article in a sentence, and stands bare after a right answer', async () => {
    // Here alone: a catalog is there from its import on, and the walk above
    // counts on English standing where there is none.
    await import('./wild-drills.messages.es')
    await import('./identification-drill.messages.es')

    open(wildHome('minor'))
    await play([['3'], ['5']])
    expect(plateNow().outcomes.map(({ title }) => title)).toEqual([
      '3',
      '3 (tu respuesta: el 5)',
    ])
    room().again?.()
    await until('answer')
    press('5')
    expect(stage().status).toBe('Era el 3. Escucha otra vez.')
    cleanup()

    open(wildBassline('minor'))
    room().again?.()
    await until('answer')
    press('4')
    expect(stage().status).toBe('Era el v. Escucha otra vez.')
  })

  it('is a number by default on the ladder and the strip of any phrase drill', () => {
    const { unmount } = render(() => (
      <PhraseConsole
        expectedLength={4}
        answered={[1, 3, 8]}
        armed
        label={PHRASE_ANSWER.tap}
        onTap={back}
        onUndo={back}
      />
    ))
    expect(strip()).toEqual(['1', '3', '8'])
    // The key that taps it, then its number: what the strip, the drawing and
    // the verdict call the tonic above, its pad calls it too.
    expect(pads()).toEqual([...NUMBERS, '8'].map((name) => name + name))
    unmount()

    const sung = render(() => (
      <SungStrip degrees={[5, 7]} expectedLength={2} level={0} listening />
    ))
    expect(strip()).toEqual(['5', '7'])
    sung.unmount()

    render(() => <LitChain count={3} sounding={0} reveal={null} />)
    expect(drawn()).toEqual([...NUMBERS, '8'])
  })

  it('has its syllable again where the app is back in English', async () => {
    const syllables = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti']
    open(home)
    room().again?.()
    await until('answer')
    setAppLocale('en')
    expect(pads()).toEqual(syllables.map((word, i) => `${i + 1}${word}`))

    setAppLocale('es')
    press('4')
    setAppLocale('en')
    expect(stage().status).toBe('Yes. Fa (4).')
    expect(stage().name).toBe(EAR_DRILLS.home)
    // The orb has both again, and the whole column its syllables.
    expect(drawn()).toEqual([...LAMPS, 'Fa', '4', ...syllables, LIT_PROBE.home])
  })
})
