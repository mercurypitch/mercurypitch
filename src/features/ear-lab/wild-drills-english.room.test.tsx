// ============================================================
// The Field Book's words, held to their English
// ============================================================
//
// A song the player separated is read once and asks three drills: which
// degree the voice lands on (Home in the Wild), a phrase tapped or sung back
// (Echo in the Wild), and where the root moves (Bassline in the Wild). Every
// word the song's page and its drills hand Merc's room (EAR_LAB_WITH_MERC) is
// asserted whole, in a major key and in a minor one, where the third is Me and
// the seventh Te: the page as the song is opened, read, refused and read
// through, then each drill's card, task, question, verdict and plate, and what
// the lit instruments say of themselves. The stage is a stand-in that draws
// the console and the instrument as the room does, in its skins, and keeps
// the rest to read back. The room writes a stage's mode word under its title
// only where the stage hands it no run, which here is the page's alone. What
// only the older bench draws (the drills' mode words, every progress word, its
// own plate, its paragraph under the three drills) is not among them.
//
// A wrong answer is saved in the player's record in words. Those words are
// what a later screen counts and reads back, so they are pinned here too.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { WildBook } from '@/lib/ear/wild'
import type * as NativeBuild from '@/lib/native-build'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { midiToFreq } from '@/lib/scale-data'
import { earConfusions, recordIdentificationAnswer, resetEarLabStore, setEarAnswerMode, } from '@/stores/ear-lab-store'
import type { UvrSession } from '@/stores/uvr-store'
import type { EarStageProps } from './EarStage'
import { StageSkinContext } from './EarStage'
import { FieldBookView } from './FieldBookView'
import { InstrumentSkinContext } from './instrument-skin'
import { LIT_INSTRUMENTS } from './merc/lit'
import type { RoomState } from './merc/room-context'
import { RoomContext } from './merc/room-context'
import { ROOM_SKIN } from './merc/skin'
import { setRevealRule } from './reveal-pacing'
import type { RatingPlate, RoomBeat, StageRoom } from './stage-room'
import type * as WildAnalysis from './wild-analysis'
import type { WildAnalysisDeps, WildReading } from './wild-analysis'
import { StemLoadError } from './wild-analysis'
import { primeWildReading, resetWildStore, setFieldBookSessionId, } from './wild-store'
import { WildBasslineDrill } from './WildBasslineDrill'
import { WildEchoDrill } from './WildEchoDrill'
import { WildHomeDrill } from './WildHomeDrill'

const songs = vi.hoisted(() => ({ list: [] as UvrSession[] }))
const mic = vi.hoisted(() => ({
  frames: [] as PitchFrame[],
  refused: false,
}))
/** The reading's outside calls, held one by one: each step ends when the
 *  test says so. */
const reading = vi.hoisted(() => ({
  stems: {
    vocal: 'blob:v',
    instrumental: 'blob:i',
    bass: 'blob:b',
  } as Record<string, string | null>,
  steps: [] as (() => void)[],
  heard: undefined as ((pct: number) => void) | undefined,
  refuse: undefined as (() => unknown) | undefined,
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
    acquire: async () => {
      if (mic.refused) return Promise.reject({ kind: 'permission-denied' })
      return {} as MediaStream
    },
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
// The reading itself is the app's own; only what it asks of the browser and
// of the note finder is stood in for.
vi.mock('./wild-analysis', async (importOriginal) => {
  const original = await importOriginal<typeof WildAnalysis>()
  const step = (): Promise<void> =>
    new Promise((resolve) => reading.steps.push(resolve))
  const buffer = {
    numberOfChannels: 1,
    sampleRate: 11_025,
    length: 11_025,
    duration: 252,
    getChannelData: () => new Float32Array(11_025),
  } as unknown as AudioBuffer
  const deps: WildAnalysisDeps = {
    stemUrl: async (_session, stem) => reading.stems[stem] ?? null,
    fetchBytes: async () => {
      await step()
      const refused = reading.refuse?.()
      if (refused !== undefined) throw refused
      return new ArrayBuffer(4)
    },
    decode: async () => buffer,
    detectNotes: async (_mono, _rate, onProgress) => {
      reading.heard = onProgress
      await step()
      return [{ midi: 64, tickOn: 960, tickOff: 1920 }]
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

/** What the page or the drill hands its stage, kept to drive and read back. */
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
  getAudioContext: vi.fn((): AudioContext | null => ({}) as AudioContext),
  getVolume: () => 0.8,
  setToneTrim: vi.fn(),
  playTone: vi.fn(async () => undefined),
  playChord: vi.fn().mockResolvedValue(undefined),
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

/** A song in C major and one in E minor, one item of each kind. */
function bookIn(mode: 'major' | 'minor'): WildBook {
  return {
    sessionId: 's1',
    key:
      mode === 'major'
        ? { tonicPc: 0, mode, keyName: 'C' }
        : { tonicPc: 4, mode, keyName: 'E' },
    home: [
      {
        kind: 'home',
        itemId: 'wild:s1:home:0',
        startS: 0,
        endS: 2,
        degree: 3,
        midi: 64,
      },
    ],
    echo: [
      {
        kind: 'echo',
        itemId: 'wild:s1:echo:0',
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
        itemId: 'wild:s1:bassline:0',
        startS: 8,
        endS: 12,
        fromDegree: 1,
        toDegree: mode === 'major' ? 5 : 4,
        switchS: 2,
      },
    ],
  }
}

function readingIn(mode: 'major' | 'minor'): WildReading {
  return {
    book: bookIn(mode),
    stems: {
      vocal: { duration: 252 } as AudioBuffer,
      instrumental: {} as AudioBuffer,
      bass: null,
    },
  }
}

const song = (id: string, name?: string): UvrSession => ({
  sessionId: id,
  status: 'completed',
  progress: 100,
  createdAt: 1,
  originalFile:
    name === undefined ? undefined : { name, size: 1, mimeType: 'audio/mpeg' },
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

/** End the run where it is, and read the plate it leaves. */
async function plateNow(): Promise<RatingPlate> {
  stage().onStop?.()
  await until('done')
  const plate = room().plate?.()
  if (plate?.kind !== 'rating') throw new Error('the run left no plate')
  return plate
}

/** Notes sung in free time: 350 ms each with a 150 ms breath between, at the
 *  stream's hop, then silence enough for the answer to close itself. */
function sing(...midis: number[]): void {
  const frames: PitchFrame[] = []
  const push = (t: number, midi: number): void => {
    frames.push({
      t: Math.round(t * 1000) / 1000,
      f0: midi > 0 ? midiToFreq(midi) : 0,
      conf: midi > 0 ? 0.9 : 0,
      rms: midi > 0 ? 0.2 : 0.01,
    } as PitchFrame)
  }
  let t = 0.2
  for (const midi of midis) {
    for (let k = 0; k < 22; k++) push(t + k * 0.016, midi)
    t += 0.35
    for (let k = 0; k < 9; k++) push(t + k * 0.016, 0)
    t += 0.15
  }
  for (let k = 0; k < 90; k++) push(t + k * 0.016, 0)
  mic.frames = frames
}

const consoleNode = (): HTMLElement => screen.getByTestId('console')
/** What the instrument is to a screen reader. */
const instrumentName = (): string | null =>
  within(screen.getByTestId('instrument'))
    .getByRole('img')
    .getAttribute('aria-label')
/** Every word drawn on the instrument, a text at a time. */
const drawn = (): (string | null)[] =>
  [...screen.getByTestId('instrument').querySelectorAll('text')].map(
    (text) => text.textContent,
  )
const heading = (): string | null | undefined =>
  document.querySelector('[data-part="heading"]')?.textContent
/** What the answer pads ask, by the group's name, and each pad's. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
const pads = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.getAttribute('aria-label'))
/** The page's three tiles, each its name and its line. */
const tiles = (): (string | null)[] =>
  within(consoleNode())
    .getAllByRole('button')
    .map((tile) => tile.textContent)
/** The pad that begins a run: its word, then its line. */
const lead = (): string | null =>
  within(consoleNode()).getByRole('button', { name: /^Begin/ }).textContent

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  resetWildStore()
  setEarAnswerMode('wild-echo', 'tap')
  setRevealRule('switch')
  songs.list = [song('s1', 'Blue Moon.mp3')]
  mic.frames = []
  mic.refused = false
  reading.stems = { vocal: 'blob:v', instrumental: 'blob:i', bass: 'blob:b' }
  reading.steps = []
  reading.heard = undefined
  reading.refuse = undefined
  engine.getAudioContext.mockReturnValue({} as AudioContext)
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  handed.props = undefined
  vi.useRealTimers()
})

// ── The song's page ─────────────────────────────────────────────

describe("The Field Book's page", () => {
  const page = (): JSX.Element => <FieldBookView onBack={() => undefined} />

  it('says no song is open', () => {
    open(page)

    expect(stage().name).toBe('The Field Book')
    expect(stage().room).toBeUndefined()
    expect(stage().mode).toBe('the Field Book')
    expect(stage().chip?.()).toEqual({ label: 'Key', value: 'reading' })
    expect(stage().status).toBe(
      'No song is open. Choose one from the Field Book on the bench.',
    )
    expect(instrumentName()).toBe("The song's timeline, not read yet")
    expect(heading()).toBe('Not read yet')
    expect(drawn()).toEqual([
      'Not read yet',
      'Landings',
      'Phrases',
      'Root motions',
    ])
    expect(tiles()).toEqual([
      'Home in the Wildonce the song is read',
      'Echo in the Wildonce the song is read',
      'Bassline in the Wildonce the song is read',
    ])
  })

  it("names the song by its file, and one without a name by its id's start", () => {
    songs.list = [song('s1', 'Blue Moon.mp3'), song('8f3a9c1d', '.mp3')]
    engine.getAudioContext.mockReturnValue(null)
    setFieldBookSessionId('s1')
    open(page)

    expect(stage().name).toBe('Blue Moon')
    expect(stage().status).toBe('Opening the song…')

    setFieldBookSessionId('8f3a9c1d')
    expect(stage().name).toBe('Song 8f3a9c')
  })

  it('says each step of the reading, with how far it is', async () => {
    setFieldBookSessionId('s1')
    open(page)
    const said: string[] = []
    const headed: (string | null | undefined)[] = []
    const look = async (): Promise<void> => {
      await vi.advanceTimersByTimeAsync(10)
      said.push(stage().status)
      headed.push(heading())
    }
    const step = async (): Promise<void> => {
      reading.steps.shift()?.()
      await look()
    }
    await look()
    expect(instrumentName()).toBe("The song's timeline: reading, 0%")
    expect(document.querySelector('[data-part="pct"]')?.textContent).toBe('0%')
    await step()
    await step()
    await step()
    reading.heard?.(50)
    await look()
    expect(instrumentName()).toBe("The song's timeline: reading, 45%")
    await step()

    expect(said).toEqual([
      'Reading the song: opening the vocal · 0%',
      'Reading the song: opening the instrumental · 7%',
      'Reading the song: opening the bass · 13%',
      'Reading the song: opening the stems · 20%',
      'Reading the song: listening to the vocal · 45%',
      'C major: 1 landing, 0 phrases, 0 root motions.',
    ])
    expect(headed).toEqual([
      'Reading: opening the vocal',
      'Reading: opening the instrumental',
      'Reading: opening the bass',
      'Reading: opening the stems',
      'Reading: listening to the vocal',
      'Read: C major · 4:12',
    ])
  })

  it('says it is reading the chords while it does', async () => {
    setFieldBookSessionId('s1')
    open(page)
    await vi.advanceTimersByTimeAsync(0)
    const said = new Set<string>()
    for (let i = 0; i < 6; i++) {
      reading.steps.shift()?.()
      // The chords are read between two paints: look before the second.
      for (let k = 0; k < 40; k++) {
        await Promise.resolve()
        said.add(stage().status)
      }
      await vi.advanceTimersByTimeAsync(0)
    }

    expect([...said]).toContain('Reading the song: reading the chords · 72%')
  })

  it('says a song without its stems cannot be read, there and in the console', async () => {
    reading.stems = { vocal: 'blob:v', instrumental: null, bass: null }
    setFieldBookSessionId('s1')
    open(page)
    await vi.advanceTimersByTimeAsync(0)
    reading.steps.shift()?.()
    await vi.advanceTimersByTimeAsync(0)

    const refusal = 'This song has no vocal and instrumental stems yet.'
    expect(stage().status).toBe(refusal)
    expect(consoleNode().querySelector('p')?.textContent).toBe(refusal)
    expect(heading()).toBe('Not read yet')
  })

  it("says why a song could not be read in its own words, never in the browser's", async () => {
    const logged = vi.spyOn(console, 'warn').mockReturnValue()
    const failing = async (thrown: unknown): Promise<string> => {
      resetWildStore()
      reading.steps = []
      reading.refuse = () => thrown
      setFieldBookSessionId('s1')
      open(page)
      await vi.advanceTimersByTimeAsync(0)
      reading.steps.shift()?.()
      await vi.advanceTimersByTimeAsync(0)
      const said = stage().status
      expect(consoleNode().querySelector('p')?.textContent).toBe(said)
      // No key, and nothing is being read for one.
      expect(stage().chip?.()).toBeNull()
      expect(logged).toHaveBeenLastCalledWith(expect.any(String), thrown)
      cleanup()
      return said
    }

    const unreadable = 'The song could not be read.'
    expect(await failing('no reason given')).toBe(unreadable)
    expect(await failing(new Error('Unable to decode audio data'))).toBe(
      unreadable,
    )
    expect(
      await failing(new StemLoadError(new TypeError('Failed to fetch'))),
    ).toBe(
      'The song could not be loaded. Check your connection, then open this page again.',
    )
  })

  it('reads a song that failed again the next time its page opens', async () => {
    vi.spyOn(console, 'warn').mockReturnValue()
    reading.refuse = () => new StemLoadError(new TypeError('Failed to fetch'))
    setFieldBookSessionId('s1')
    open(page)
    await vi.advanceTimersByTimeAsync(0)
    reading.steps.shift()?.()
    await vi.advanceTimersByTimeAsync(60_000)
    // Once: a failure does not start itself over while the page is open.
    expect(reading.steps).toEqual([])
    expect(stage().status).toContain('could not be loaded')
    cleanup()

    reading.refuse = undefined
    open(page)
    await vi.advanceTimersByTimeAsync(0)
    expect(stage().status).toBe('Reading the song: opening the vocal · 0%')
    expect(stage().chip?.()).toEqual({ label: 'Key', value: 'reading' })
  })

  it("counts what a song's reading found, and says each drill's rating", () => {
    primeWildReading('s1', readingIn('minor'))
    setFieldBookSessionId('s1')
    recordIdentificationAnswer({
      drillId: 'wild-home',
      itemId: 'wild:s1:home:0',
      itemDifficulty: { rating: 1100, attempts: 0 },
      correct: true,
      guessRate: 1 / 7,
      expected: '3',
      answered: '3',
      updateItem: false,
    })
    open(page)

    expect(stage().chip?.()).toEqual({ label: 'Key', value: 'E minor' })
    expect(stage().status).toBe('E minor: 1 landing, 1 phrase, 1 root motion.')
    expect(instrumentName()).toBe(
      "The song's timeline: E minor; 1 landing, 1 phrase, 1 root motion",
    )
    expect(heading()).toBe('Read: E minor · 4:12')
    expect(tiles()).toEqual([
      expect.stringMatching(/^Home in the Wild1 landing · rating \d{3,4}$/),
      'Echo in the Wild1 phrase · unrated',
      'Bassline in the Wild1 root motion · unrated',
    ])
  })

  it('says which of the three a song has none of', () => {
    primeWildReading('s1', {
      ...readingIn('major'),
      book: { ...bookIn('major'), home: [], echo: [], bassline: [] },
    })
    setFieldBookSessionId('s1')
    open(page)

    expect(stage().status).toBe(
      'C major: 0 landings, 0 phrases, 0 root motions.',
    )
    expect(tiles()).toEqual([
      'Home in the Wildnone found · unrated',
      'Echo in the Wildnone found · unrated',
      'Bassline in the Wildnone found · unrated',
    ])
    expect(drawn()).toContain('none found in this song')
  })

  it('opens each drill from its tile', () => {
    primeWildReading('s1', readingIn('major'))
    setFieldBookSessionId('s1')
    for (const name of [
      'Home in the Wild',
      'Echo in the Wild',
      'Bassline in the Wild',
    ]) {
      open(page)
      fireEvent.click(
        within(consoleNode()).getByRole('button', {
          name: new RegExp(`^${name}`),
        }),
      )
      expect(stage().name).toBe(name)
      cleanup()
    }
  })
})

// ── Home in the Wild ────────────────────────────────────────────

describe("Home in the Wild's words", () => {
  const drillIn = (mode: 'major' | 'minor') => (): JSX.Element => (
    <WildHomeDrill reading={readingIn(mode)} onBack={() => undefined} />
  )

  it('says what it asks at rest, in the key of the song', () => {
    open(drillIn('major'))

    expect(stage().name).toBe('Home in the Wild')
    expect(stage().measures).toBe('Function · C major')
    expect(stage().description).toBe(
      "The song's own key, read from its vocal. A chord plants it, then the song plays up to a note the singer held: name the degree that note lands on, one to seven. A miss plays the end of the excerpt again. Rated on the Field Book's own track; the Column never moves for it.",
    )
    expect(room().prompt).toBe('Which degree does the voice land on?')
    expect(lead()).toBe('Begin12 rounds')
    cleanup()

    open(drillIn('minor'))
    expect(stage().measures).toBe('Function · E minor')
  })

  it('says each step, names the degree, and saves the two numbers', async () => {
    open(drillIn('major'))

    expect(await ask()).toEqual([
      'A chord plants the key, then the song. Listen for where the voice lands…',
      "Which degree of the song's key was that?",
    ])
    expect(padsAsk()).toBe("Which degree of the song's key was that?")
    expect(pads()).toEqual([
      '1, Do',
      '2, Re',
      '3, Mi',
      '4, Fa',
      '5, Sol',
      '6, La',
      '7, Ti',
    ])

    press('3')
    expect(stage().status).toBe('Yes. 3 (Mi).')
    expect(instrumentName()).toBe('A glass orb over the scale: Mi (3)')

    await askNext()
    press('5')
    expect(stage().status).toBe('That was 3 (Mi). Listen again.')
    expect(earConfusions('wild-home')).toEqual({ '3>5': 1 })

    expect(await plateNow()).toMatchObject({
      source: 'Home in the Wild rating',
      outcomes: [{ title: '3 (Mi)' }, { title: '3 (Mi) (answered 5 (Sol))' }],
      slips: [{ expected: 'Mi', answered: 'Sol' }],
    })
  })

  it("names a minor song's degrees by its own syllables", async () => {
    open(drillIn('minor'))
    await ask()
    // The scale beside the orb, as the pads under it.
    expect(drawn().slice(-8)).toEqual([
      'Do',
      'Re',
      'Me',
      'Fa',
      'Sol',
      'Le',
      'Te',
      'home',
    ])

    expect(pads()).toEqual([
      '1, Do',
      '2, Re',
      '3, Me',
      '4, Fa',
      '5, Sol',
      '6, Le',
      '7, Te',
    ])

    press('7')
    expect(stage().status).toBe('That was 3 (Me). Listen again.')
    expect(instrumentName()).toBe('A glass orb over the scale: Me (3)')
    expect(await plateNow()).toMatchObject({
      outcomes: [{ title: '3 (Me) (answered 7 (Te))' }],
      slips: [{ expected: 'Me', answered: 'Te' }],
    })
  })
})

// ── Echo in the Wild ────────────────────────────────────────────

describe("Echo in the Wild's words", () => {
  const drillIn = (mode: 'major' | 'minor') => (): JSX.Element => (
    <WildEchoDrill reading={readingIn(mode)} onBack={() => undefined} />
  )
  /** The notes in so far, as the strip shows them. */
  const strip = (): (string | null)[] =>
    [
      ...screen
        .getByTestId('ear-phrase-strip')
        .querySelectorAll('[data-chip], [data-count]'),
    ].map((chip) => chip.textContent)

  it('says what it asks at rest', () => {
    open(drillIn('major'))

    expect(stage().name).toBe('Echo in the Wild')
    expect(stage().measures).toBe('Shape · C major')
    expect(stage().description).toBe(
      "A chord plants the song's key, then the singer's own phrase plays: three to six notes the reading found. Tap it back on the ladder in order; 1′ counts as 1, since the song's degrees are named within the octave. A miss plays the phrase again. Rated on the Field Book's own track; the Column never moves for it.",
    )
    expect(room().prompt).toBe(
      'A phrase the singer sang. Give it back in order.',
    )
    expect(lead()).toBe('Begin12 rounds')
    expect(consoleNode().querySelector('p')).toBeNull()
  })

  it('says each step of a phrase tapped back, and saves a miss in syllables', async () => {
    open(drillIn('major'))

    expect(await ask()).toEqual([
      'A chord plants the key, then the phrase…',
      'Tap it back on the ladder, note by note.',
    ])
    expect(padsAsk()).toBe('Tap the 3 notes back')
    expect(pads()).toEqual([
      '1, Do',
      '2, Re',
      '3, Mi',
      '4, Fa',
      '5, Sol',
      '6, La',
      '7, Ti',
      '1′, Do',
    ])
    expect(drawn()).toEqual(['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do'])

    // The octave above counts as the tonic.
    press('8', '2')
    expect(strip()).toEqual(['Do', 'Re', '2 of 3'])
    press('3')
    expect(stage().status).toBe('Yes. Do Re Mi.')

    await askNext()
    press('1', '3', '2')
    expect(stage().status).toBe('That was Do Re Mi. Listen again.')
    expect(earConfusions('wild-echo')).toEqual({
      'wild:s1:echo:0>Do Mi Re': 1,
    })

    expect(await plateNow()).toMatchObject({
      source: 'Echo in the Wild rating',
      rightWord: 'tapped',
      outcomes: [
        { title: 'Do Re Mi' },
        { title: 'Do Re Mi (answered Do Mi Re)' },
      ],
      slips: [{ expected: 'Do Re Mi', answered: 'Do Mi Re' }],
    })
  })

  it("names a minor song's phrase by its own syllables", async () => {
    open(drillIn('minor'))
    await ask()

    expect(pads()).toEqual([
      '1, Do',
      '2, Re',
      '3, Me',
      '4, Fa',
      '5, Sol',
      '6, Le',
      '7, Te',
      '1′, Do',
    ])
    press('7', '6', '5')
    expect(stage().status).toBe('That was Do Re Me. Listen again.')
    expect(earConfusions('wild-echo')).toEqual({
      'wild:s1:echo:0>Te Le Sol': 1,
    })
    expect((await plateNow()).outcomes[0].title).toBe(
      'Do Re Me (answered Te Le Sol)',
    )
  })

  it('says how a phrase is sung back, and names the mic as the round goes', async () => {
    setEarAnswerMode('wild-echo', 'mic')
    open(drillIn('major'))
    expect(lead()).toBe('Begin12 rounds')
    expect(consoleNode().querySelector('p')?.textContent).toBe(
      "Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Sung runs rate on their own track.",
    )

    sing(48, 50, 52)
    room().again?.()
    const names: (string | null)[] = []
    const said: string[] = []
    for (let ms = 0; ms < 20_000; ms += 50) {
      await vi.advanceTimersByTimeAsync(50)
      if (said.at(-1) !== stage().status) said.push(stage().status)
      const name = screen.queryByTestId('merc-mic')?.getAttribute('aria-label')
      if (name !== undefined && names.at(-1) !== name) names.push(name)
      if (room().beat() === 'reveal') break
    }

    expect(said).toEqual([
      'A chord plants the key, then the phrase…',
      'Sing or play it back at your own pace, then take a breath.',
      'Yes. Do Re Mi.',
    ])
    expect(names).toEqual([
      'Sing or play it back, the mic opens after the phrase',
      'Done, or wait for silence to close it',
      'Judged, the chain shows each note',
    ])
    expect(strip()).toEqual(['Do', 'Re', 'Mi', '3 of 3'])
  })

  it('says the microphone is off, and takes tapped answers once asked to', async () => {
    setEarAnswerMode('wild-echo', 'mic')
    mic.refused = true
    open(drillIn('major'))
    room().again?.()
    await vi.advanceTimersByTimeAsync(5000)

    expect(room().beat()).toBe('idle')
    expect(lead()).toBe('Begin12 rounds')
    expect([...consoleNode().querySelectorAll('p')].at(-1)?.textContent).toBe(
      'The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Use Tap instead' }))
    for (let ms = 0; ms < 20_000 && room().beat() !== 'answer'; ms += 50) {
      await vi.advanceTimersByTimeAsync(50)
    }
    expect(stage().status).toBe('Tap it back on the ladder, note by note.')
  })

  it('saves what was sung, or that nothing was heard, on the voice track', async () => {
    setEarAnswerMode('wild-echo', 'mic')
    open(drillIn('major'))
    // Do, then the leading tone, then Re.
    sing(48, 59, 50)
    room().again?.()
    await until('answer')
    await until('reveal')
    expect(stage().status).toBe('That was Do Re Mi. Listen again.')

    mic.frames = []
    await askNext()
    await until('reveal')

    expect(earConfusions('wild-echo')).toEqual({})
    expect(earConfusions('wild-echo-sing')).toEqual({
      'wild:s1:echo:0>Do Ti Re': 1,
      'wild:s1:echo:0>nothing the mic could hear': 1,
    })
    expect(await plateNow()).toMatchObject({
      rightWord: 'sang',
      outcomes: [
        { title: 'Do Re Mi (answered Do Ti Re)' },
        { title: 'Do Re Mi (answered nothing the mic could hear)' },
      ],
      slips: [
        { expected: 'Do Re Mi', answered: 'Do Ti Re' },
        { expected: 'Do Re Mi', answered: 'nothing the mic could hear' },
      ],
    })
  })
})

// ── Bassline in the Wild ────────────────────────────────────────

describe("Bassline in the Wild's words", () => {
  const drillIn = (mode: 'major' | 'minor') => (): JSX.Element => (
    <WildBasslineDrill reading={readingIn(mode)} onBack={() => undefined} />
  )

  it('says what it asks at rest', () => {
    open(drillIn('major'))

    expect(stage().name).toBe('Bassline in the Wild')
    expect(stage().measures).toBe('Function · C major')
    expect(stage().description).toBe(
      "A chord plants the song's key, then two chords of the song play (the bass part when the song has a stem split). The first root is named; answer the degree the root moved to. A miss plays the pair again. Rated on the Field Book's own track; the Column never moves for it.",
    )
    expect(room().prompt).toBe('The root moves. To which degree?')
    expect(lead()).toBe('Begin12 rounds')
  })

  it('names the first root, asks for the second, and saves the two numbers', async () => {
    open(drillIn('major'))

    expect(await ask()).toEqual([
      'A chord plants the key, then the song. The root starts on I…',
      'The root moved from I. To which degree?',
    ])
    expect(padsAsk()).toBe('The root moved from I. To which degree?')
    expect(pads()).toEqual([
      'I, Do',
      'ii, Re',
      'iii, Mi',
      'IV, Fa',
      'V, Sol',
      'vi, La',
      'vii°, Ti',
    ])

    press('5')
    expect(stage().status).toBe('Yes. V.')
    expect(instrumentName()).toBe('2 chord orbs lifted to their roots: I to V')

    await askNext()
    press('4')
    expect(stage().status).toBe('That was V. Listen again.')
    expect(earConfusions('wild-bassline')).toEqual({ '5>4': 1 })

    expect(await plateNow()).toMatchObject({
      source: 'Bassline in the Wild rating',
      outcomes: [{ title: 'V' }, { title: 'V (answered IV)' }],
      slips: [{ expected: 'Sol', answered: 'Fa' }],
    })
  })

  it("names a minor song's roots by its own numerals and syllables", async () => {
    open(drillIn('minor'))
    await ask()

    expect(stage().status).toBe('The root moved from i. To which degree?')
    expect(pads()).toEqual([
      'i, Do',
      'ii°, Re',
      'III, Me',
      'iv, Fa',
      'v, Sol',
      'VI, Le',
      'VII, Te',
    ])

    press('4')
    expect(stage().status).toBe('Yes. iv.')
    expect(instrumentName()).toBe('2 chord orbs lifted to their roots: i to iv')
    expect(drawn()).toEqual(['i', 'iv', 'i to iv'])

    await askNext()
    press('6')
    expect(await plateNow()).toMatchObject({
      outcomes: [{ title: 'iv' }, { title: 'iv (answered VI)' }],
      slips: [{ expected: 'Fa', answered: 'Le' }],
    })
  })
})
