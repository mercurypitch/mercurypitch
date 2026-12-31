// ============================================================
// Home note's English, pinned before it moves into messages
// ============================================================
//
// Every line Home note builds with values, held to its exact English:
// Merc's lines with home in them, the band's chords as their lamps say
// them, a note as a screen reader says it, a key's lamp at the result and
// the result's time; and, through a run of the room itself, what the chip,
// the chords' lamps, the mic and the live region say at each moment of a
// key, found and missed, and the result's keys. These cases were written
// before the words moved into their messages modules and stay as they are
// through the move, so the move is seen to change no word.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as SpeechModule from '@/components/room-kit/merc-speech'
import type * as CaptureModule from '@/components/room-kit/useExerciseCapture'
import { midiToF0 } from '@/lib/glass/test-frames'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { setExerciseLevel } from '@/stores/exercise-level'
import type * as HomeNoteStoreModule from '@/stores/home-note-store'
import { chordLampsLabel, keyLampLabel, saidNote } from './home-note-lamps'
import type { RoundOutcome } from './home-note-machine'
import type { HomeRound } from './home-note-round'
import type { Chord } from './home-note-rules'
import { HOME_NOTE_ROUNDS } from './home-note-rules'
import type { HomeNoteSummary } from './home-note-run'
import { detailLine } from './home-note-run'
import type { HomeMoment } from './merc-lines'
import { createHomeLines } from './merc-lines'

// ── A capture the test feeds by hand (as HomeNoteRoom.test.tsx) ──

const fake = vi.hoisted(() => ({
  frames: [] as PitchFrame[],
  windowAt: 0,
}))

const clock = {
  get currentTime(): number {
    return performance.now() / 1000
  },
  outputLatency: 0,
  baseLatency: 0,
  state: 'running',
} as unknown as AudioContext

vi.mock('@/components/room-kit/useExerciseCapture', async () => {
  const actual = await vi.importActual<typeof CaptureModule>(
    '@/components/room-kit/useExerciseCapture',
  )
  return {
    ...actual,
    useExerciseCapture: () => ({
      acquire: () => Promise.resolve(),
      release: () => undefined,
      held: () => true,
      startWindow: () => {
        fake.windowAt = performance.now()
        fake.frames = []
      },
      peekFrames: () => fake.frames.slice(),
      takeFrames: () => {
        const taken = fake.frames
        fake.frames = []
        return taken
      },
      playTone: () => Promise.resolve(),
      audio: () => Promise.resolve(clock),
      runningAudio: () => clock,
    }),
  }
})

vi.mock('@/components/room-kit/round-voice', () => ({
  SYNTH_VOICE: {
    sing: () => ({ onsets: [], endAt: 0, stop: () => undefined }),
  },
  outputLatency: () => 0,
}))

// ── The band, as calls the test can read ───────────────────────

/** The intro's length on the fake clock, s (as HomeNoteRoom.test.tsx). */
const INTRO_SECONDS = 2.5

const band = vi.hoisted(() => ({ intros: [] as number[] }))

vi.mock('./home-note-band', () => ({
  playIntro: (ctx: AudioContext, round: HomeRound) => {
    band.intros.push(round.home)
    return { endAt: ctx.currentTime + INTRO_SECONDS, stop: () => undefined }
  },
  playResolve: (ctx: AudioContext) => ({
    endAt: ctx.currentTime + 1.5,
    stop: () => undefined,
  }),
  playKeyAgain: (ctx: AudioContext) => ({
    mercAt: ctx.currentTime + 2.3,
    endAt: ctx.currentTime + 3.5,
    stop: () => undefined,
  }),
}))

vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: true,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    destroy: () => undefined,
  }),
}))

vi.mock('@/stores/exercise-history-store', () => ({
  recordExerciseResult: () => undefined,
}))

vi.mock('@/db/services/voiceprint-service', () => ({
  loadLocalVoiceprints: () => [],
}))

vi.mock('@/stores/home-note-store', async () => ({
  ...(await vi.importActual<typeof HomeNoteStoreModule>(
    '@/stores/home-note-store',
  )),
  homeNoteDemoAutoPlays: () => false,
}))

vi.mock('@/components/room-kit/merc-speech', async () => ({
  ...(await vi.importActual<typeof SpeechModule>(
    '@/components/room-kit/merc-speech',
  )),
  createMercSpeech: () => ({
    say: () => undefined,
    hush: () => undefined,
    speaking: () => false,
    dispose: () => undefined,
  }),
}))

// ── Frames the test advances one at a time ─────────────────────

let rafQueue: FrameRequestCallback[] = []

function flushFrame(): void {
  const due = rafQueue
  rafQueue = []
  for (const callback of due) callback(performance.now())
}

let source: ((t: number) => PitchFrame) | null = null

function singing(midi: number): void {
  source = (t) => ({ t, f0: midiToF0(midi), conf: 0.9, rms: 0.6 })
}

function silent(): void {
  source = (t) => ({ t, f0: 0, conf: 0, rms: 0.001 })
}

const FRAME_MS = 1000 / 60

function run(ms: number): void {
  for (let t = 0; t < ms; t += FRAME_MS) {
    vi.advanceTimersByTime(FRAME_MS)
    if (source !== null) {
      fake.frames.push(source((performance.now() - fake.windowAt) / 1000))
    }
    flushFrame()
  }
}

/** A frame at a time until `done`, for a minute of the room's clock at most. */
function until(done: () => boolean): void {
  for (let t = 0; t < 60_000 && !done(); t += FRAME_MS) run(FRAME_MS)
}

async function settle(): Promise<void> {
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

/** The same numbers every run: Merc's lines and the run's keys. */
function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const { HomeNoteRoom } = await import('./HomeNoteRoom')

const phase = (): string | null =>
  screen.getByTestId('home-note-room').getAttribute('data-phase')
const text = (id: string): string | null =>
  screen.queryByTestId(id)?.textContent ?? null
const label = (id: string): string | null =>
  screen.queryByTestId(id)?.getAttribute('aria-label') ?? null

/**
 * What the room says at a moment, in each of its places, one line: the
 * phase, the chip, the chords' lamps by their name, the mic's name and
 * the live region, each left out where it is not there.
 */
function view(): string {
  return [
    phase(),
    text('home-note-chip'),
    label('home-note-chords'),
    label('home-note-mic'),
    text('home-note-said'),
  ]
    .filter((part) => part !== null && part !== '')
    .join(' | ')
}

/** The result, as the card says it, and its keys, a lamp's name and its words. */
function result(): string[] {
  return [
    screen.getByTestId('home-note-result').firstElementChild?.textContent ?? '',
    text('home-note-detail') ?? '',
    text('home-note-result-level') ?? '',
    label('home-note-keys') ?? '',
    ...screen
      .getAllByTestId('home-note-key')
      .map((key) => `${key.getAttribute('aria-label')} | ${key.textContent}`),
  ]
}

const outcome = (
  index: number,
  home: number,
  landed: boolean,
): RoundOutcome => ({
  round: { index, home },
  landed,
  cents: landed ? 5 : null,
  seconds: landed ? 1.2 : null,
  voiced: true,
  heardAgain: false,
})

describe("Home note's English", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    vi.spyOn(Math, 'random').mockImplementation(seeded(5))
    fake.frames = []
    band.intros = []
    localStorage.removeItem('pitchperfect_home_note_bests')
    rafQueue = []
    source = null
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafQueue.push(cb)
      return rafQueue.length
    })
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      },
    )
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("says each of Merc's lines with home in it", () => {
    const moments: HomeMoment[] = [
      'intro',
      'intro',
      'introMatch',
      'landed',
      'landed',
      'landedQuick',
      'landedQuick',
      'missed',
      'missed',
      'missedSilent',
      'resultAll',
      'resultAllLast',
      'resultMost',
      'resultSome',
      'resultNone',
      'newBest',
      'silentRun',
    ]
    const lines = createHomeLines(() => 0)
    expect(moments.map((moment) => lines.line(moment, { note: 'D4' }))).toEqual(
      LINES,
    )
  })

  it("says the band's chords, each as it stands, at every level's length", () => {
    const four: Chord[] = ['I', 'IV', 'V', 'I']
    const three: Chord[] = ['I', 'IV', 'V']
    const two: Chord[] = ['V', 'I']
    const said = [
      ...[0, 1, 2, 3, 4].map((begun) => chordLampsLabel(four, begun, false)),
      chordLampsLabel(four, 4, true),
      ...[0, 1, 2, 3].map((begun) => chordLampsLabel(three, begun, false)),
      chordLampsLabel(three, 3, true),
      ...[0, 1, 2].map((begun) => chordLampsLabel(two, begun, false)),
      chordLampsLabel(two, 2, true),
      chordLampsLabel(['IV'], 1, true),
    ]
    expect(said).toEqual(CHORDS)
  })

  it("says a note's name, sharp or not, and a key's lamp, found and missed", () => {
    const said = [
      ...[21, 47, 48, 49, 55, 58, 61, 66, 70, 72, 73, 84, 106, 1].map(saidNote),
      keyLampLabel(outcome(0, 55, true)),
      keyLampLabel(outcome(1, 58, false)),
      keyLampLabel(outcome(5, 61, true)),
      keyLampLabel(outcome(11, 49, false)),
    ]
    expect(said).toEqual(NOTES)
  })

  it("says the result's time on average, to a tenth of a second", () => {
    const summary = (seconds: number | null): HomeNoteSummary => ({
      found: 1,
      rounds: 6,
      seconds,
      cents: 10,
      voiced: true,
    })
    const said = [0.04, 0.25, 0.35, 1.8, 2.25, 3, 7.96, null].map((seconds) =>
      detailLine(summary(seconds)),
    )
    expect(said).toEqual(DETAILS)
  })

  it('says a run key by key, found and missed, and its result', async () => {
    setExerciseLevel('singer')
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    const seen = [view()]
    fireEvent.click(screen.getByTestId('home-note-mic'))
    await settle()
    for (let round = 0; round < HOME_NOTE_ROUNDS; round++) {
      seen.push(view())
      const home = band.intros[band.intros.length - 1]
      silent()
      until(() => phase() !== 'band')
      seen.push(view())
      if (round !== 1) {
        singing(home)
        run(600)
        silent()
      }
      until(() => phase() !== 'sing')
      seen.push(view())
      until(() => phase() !== 'landed' && phase() !== 'missed')
    }
    seen.push(view())
    expect({ seen, sung: result() }).toEqual(RUN)
  })
})

// ── The English each case holds, word for word ──────────────

const LINES = [
  {
    id: 'intro-feels',
    text: 'The band plays a few chords and stops. Sing the note that feels like home.',
  },
  {
    id: 'intro-karaoke',
    text: 'Like a song after its intro: hear the chords, then find home and sing it.',
  },
  {
    id: 'match-after',
    text: "I'll sing home after the band. Sing it back to me, any octave.",
  },
  {
    id: 'landed-home',
    text: "That's home. Hear the band settle on it.",
  },
  {
    id: 'landed-there',
    text: 'You found it. Next key.',
  },
  {
    id: 'quick-straight',
    text: 'Straight home, first try.',
  },
  {
    id: 'quick-ear',
    text: 'Your ear knew that one.',
  },
  {
    id: 'missed-here',
    text: 'Home was D4. Hear how the chord rests on it.',
  },
  {
    id: 'missed-close',
    text: 'Not quite. This is D4, where the chords wanted to land.',
  },
  {
    id: 'silent-sing',
    text: "I didn't hear you. When the band stops, sing. Home was D4.",
  },
  {
    id: 'all-home',
    text: 'Every key, home. When it feels easy, try the next level.',
  },
  {
    id: 'all-home-last',
    text: 'Every key, home.',
  },
  {
    id: 'most-home',
    text: 'A good run. Next time, hum along with the chords: home is the note they lean on.',
  },
  {
    id: 'some-home',
    text: 'Home gets easier the more keys you hear it in.',
  },
  {
    id: 'none-learning',
    text: 'Home takes a few runs. At Learning, I sing it first and you match me.',
  },
  {
    id: 'best-new',
    text: 'A new best at this level.',
  },
  {
    id: 'silent-run',
    text: "I didn't hear a voice that run. Tap the mic when you're ready.",
  },
]

const CHORDS = [
  "The band's chords: the one to come, the four to come, the five to come, the one to come",
  "The band's chords: the one playing, the four to come, the five to come, the one to come",
  "The band's chords: the one played, the four playing, the five to come, the one to come",
  "The band's chords: the one played, the four played, the five playing, the one to come",
  "The band's chords: the one played, the four played, the five played, the one playing",
  "The band's chords: the one played, the four played, the five played, the one played",
  "The band's chords: the one to come, the four to come, the five to come",
  "The band's chords: the one playing, the four to come, the five to come",
  "The band's chords: the one played, the four playing, the five to come",
  "The band's chords: the one played, the four played, the five playing",
  "The band's chords: the one played, the four played, the five played",
  "The band's chords: the five to come, the one to come",
  "The band's chords: the five playing, the one to come",
  "The band's chords: the five played, the one playing",
  "The band's chords: the five played, the one played",
  "The band's chords: the four played",
]

const NOTES = [
  'A0',
  'B2',
  'C3',
  'C sharp 3',
  'G3',
  'A sharp 3',
  'C sharp 4',
  'F sharp 4',
  'A sharp 4',
  'C5',
  'C sharp 5',
  'C6',
  'A sharp 7',
  'C sharp -1',
  'Key 1, home G3, found. Hear it again',
  'Key 2, home A sharp 3, missed. Hear it again',
  'Key 6, home C sharp 4, found. Hear it again',
  'Key 12, home C sharp 3, missed. Hear it again',
]

const DETAILS = [
  'Found in 0.0 s on average',
  'Found in 0.3 s on average',
  'Found in 0.3 s on average',
  'Found in 1.8 s on average',
  'Found in 2.3 s on average',
  'Found in 3.0 s on average',
  'Found in 8.0 s on average',
  null,
]

const RUN = {
  seen: [
    'intro | Start: hear the band, then sing home | Like a song after its intro: hear the chords, then find home and sing it.',
    "band | Key 1 of 6 | The band's chords: the one to come, the four to come, the five to come | Listen to the band. Tap to stop | Key 1 of 6. Listen to the band.",
    'sing | Your turn | Listening. Tap to stop | Your turn. Sing home.',
    'landed | Home: C4 | The next key is coming. Tap to stop | Home: C4. Straight home, first try.',
    "band | Key 2 of 6 | The band's chords: the one to come, the four to come, the five to come | Listen to the band. Tap to stop | Key 2 of 6. Listen to the band.",
    'sing | Your turn | Listening. Tap to stop | Your turn. Sing home.',
    "missed | Home was E3 | The next key is coming. Tap to stop | Home was E3. I didn't hear you. When the band stops, sing. Home was E3.",
    "band | Key 3 of 6 | The band's chords: the one to come, the four to come, the five to come | Listen to the band. Tap to stop | Key 3 of 6. Listen to the band.",
    'sing | Your turn | Listening. Tap to stop | Your turn. Sing home.',
    'landed | Home: A#3 | The next key is coming. Tap to stop | Home: A#3. Your ear knew that one.',
    "band | Key 4 of 6 | The band's chords: the one to come, the four to come, the five to come | Listen to the band. Tap to stop | Key 4 of 6. Listen to the band.",
    'sing | Your turn | Listening. Tap to stop | Your turn. Sing home.',
    'landed | Home: D#3 | The next key is coming. Tap to stop | Home: D#3. Straight home, first try.',
    "band | Key 5 of 6 | The band's chords: the one to come, the four to come, the five to come | Listen to the band. Tap to stop | Key 5 of 6. Listen to the band.",
    'sing | Your turn | Listening. Tap to stop | Your turn. Sing home.',
    'landed | Home: A3 | The next key is coming. Tap to stop | Home: A3. Your ear knew that one.',
    "band | Key 6 of 6 | The band's chords: the one to come, the four to come, the five to come | Listen to the band. Tap to stop | Key 6 of 6. Listen to the band.",
    'sing | Your turn | Listening. Tap to stop | Your turn. Sing home.',
    'landed | Home: B3 | Your result is coming. Tap to stop | Home: B3. Straight home, first try.',
    'result | 5 of 6 found. Found in 0.0 s on average. A good run. Next time, hum along with the chords: home is the note they lean on.',
  ],
  sung: [
    '5 of 6',
    'Found in 0.0 s on average',
    'Keys found at Singer',
    "The run's keys. Tap one to hear its intro and home again",
    'Key 1, home C4, found. Hear it again | C4',
    'Key 2, home E3, missed. Hear it again | E3',
    'Key 3, home A sharp 3, found. Hear it again | A#3',
    'Key 4, home D sharp 3, found. Hear it again | D#3',
    'Key 5, home A3, found. Hear it again | A3',
    'Key 6, home B3, found. Hear it again | B3',
  ],
}
