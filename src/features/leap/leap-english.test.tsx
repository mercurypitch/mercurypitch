// ============================================================
// Leap's English, pinned before it moves into messages
// ============================================================
//
// Every line Leap builds with values, held to its exact English: each
// leap's name and each size's, Merc's lines with the leap, the song and
// the notes in them, up and down, and the result's time; and, through runs
// of the room itself, what the chip, the leap's lamp, the mic and the live
// region say at each moment of a leap, with songs at Learning and up and
// down at Professional, and the result's rows as a screen reader hears
// them. These cases were written before the words moved into their
// messages modules and stay as they are through the move, so the move is
// seen to change no word.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as SpeechModule from '@/components/room-kit/merc-speech'
import type * as CaptureModule from '@/components/room-kit/useExerciseCapture'
import { midiToF0 } from '@/lib/glass/test-frames'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import { setExerciseLevel } from '@/stores/exercise-level'
import type * as LeapStoreModule from '@/stores/leap-store'
import type { LeapKind, LeapSize } from './leap-rules'
import { LEAP_ROUNDS, leapName, sizeName } from './leap-rules'
import type { LeapSummary } from './leap-run'
import { detailLine } from './leap-run'
import type { LeapMoment } from './merc-lines'
import { createLeapLines } from './merc-lines'

// ── A capture the test feeds by hand (as LeapRoom.test.tsx) ──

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

const merc = vi.hoisted(() => ({ sung: [] as number[][] }))

vi.mock('@/components/room-kit/round-voice', () => ({
  SYNTH_VOICE: {
    sing: (
      _ctx: AudioContext,
      notes: readonly PhraseNote[],
      startAt: number,
    ) => {
      merc.sung.push(notes.map((note) => note.midi))
      const last = notes[notes.length - 1]
      return {
        onsets: notes.map((note) => startAt + note.at),
        endAt: startAt + (last === undefined ? 0 : last.at + last.seconds),
        stop: () => undefined,
      }
    },
  },
  outputLatency: () => 0,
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

vi.mock('@/stores/leap-store', async () => ({
  ...(await vi.importActual<typeof LeapStoreModule>('@/stores/leap-store')),
  leapDemoAutoPlays: () => false,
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

/** The same numbers every run: Merc's lines, the run's leaps and notes. */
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

const { LeapRoom } = await import('./LeapRoom')

const phase = (): string | null =>
  screen.getByTestId('leap-room').getAttribute('data-phase')
const text = (id: string): string | null =>
  screen.queryByTestId(id)?.textContent ?? null
const label = (id: string): string | null =>
  screen.queryByTestId(id)?.getAttribute('aria-label') ?? null

/**
 * What the room says at a moment, in each of its places, one line: the
 * phase, the chip, the leap's lamp and its name, the mic's name and the
 * live region, each left out where it is not there.
 */
function view(): string {
  return [
    phase(),
    text('leap-chip'),
    text('leap-lamp'),
    label('leap-lamp'),
    label('leap-mic'),
    text('leap-said'),
  ]
    .filter((part) => part !== null && part !== '')
    .join(' | ')
}

/** The result, as the card and its rows say it, a row's name and its words. */
function result(): string[] {
  return [
    screen.getByTestId('leap-result').firstElementChild?.textContent ?? '',
    text('leap-detail') ?? '',
    text('leap-result-level') ?? '',
    [...(screen.getByTestId('leap-rows').firstElementChild?.children ?? [])]
      .map((part) => part.textContent)
      .join(' | '),
    ...screen
      .getAllByTestId('leap-row')
      .map((row) => `${row.getAttribute('aria-label')} | ${row.textContent}`),
  ]
}

const SIZES: readonly LeapSize[] = [3, 4, 5, 7, 8, 9, 12]
const KINDS: readonly LeapKind[] = SIZES.flatMap((size) => [
  { size, up: true },
  { size, up: false },
])

describe("Leap's English", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    vi.spyOn(Math, 'random').mockImplementation(seeded(11))
    fake.frames = []
    merc.sung = []
    localStorage.removeItem('pitchperfect_leap_bests')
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

  it('names every leap and every size, the sixth "major" where the level asks for the minor one', () => {
    expect([
      ...KINDS.map((kind) => leapName(kind)),
      leapName({ size: 9, up: true }, true),
      leapName({ size: 9, up: false }, true),
    ]).toEqual(LEAP_NAMES)
    expect([...SIZES.map((size) => sizeName(size)), sizeName(9, true)]).toEqual(
      SIZE_NAMES,
    )
  })

  it("says each of Merc's lines with its leap, its song and its notes, up and down", () => {
    const moments: LeapMoment[] = [
      'intro',
      'intro',
      'introMatch',
      'call',
      'callMatch',
      'callPlain',
      'landed',
      'landed',
      'landedSong',
      'landedSong',
      'missed',
      'missedShort',
      'missedOver',
      'missedSilent',
      'resultAll',
      'resultAllLast',
      'resultMost',
      'resultSome',
      'resultNone',
      'newBest',
      'silentRun',
    ]
    const fields = {
      leap: 'Up a fifth',
      size: 'fifth',
      song: 'Twinkle, Twinkle',
      from: 'G3',
      note: 'D4',
      way: 'up',
    }
    const down = { from: 'D4', note: 'G3', way: 'down' }
    const missed = [
      'missed',
      'missedShort',
      'missedOver',
      'missedSilent',
    ] as const
    const up = createLeapLines(() => 0)
    expect(moments.map((moment) => up.line(moment, fields))).toEqual(UP_LINES)
    expect(
      missed.map((moment) => createLeapLines(() => 0).line(moment, down)),
    ).toEqual(DOWN_LINES)
  })

  it("says the result's time on average, to a tenth of a second", () => {
    const summary = (seconds: number | null): LeapSummary => ({
      landed: 1,
      rounds: 6,
      seconds,
      cents: 10,
      voiced: true,
    })
    expect(
      [0.04, 0.25, 0.35, 0.6, 1.25, 2, 3.96, null].map((seconds) =>
        detailLine(summary(seconds)),
      ),
    ).toEqual(DETAILS)
  })

  it('says a run at Learning, leap by leap with its song, and its result', async () => {
    setExerciseLevel('learning')
    render(() => <LeapRoom onDone={() => undefined} />)
    const seen = [view()]
    fireEvent.click(screen.getByTestId('leap-mic'))
    await settle()
    for (let round = 0; round < LEAP_ROUNDS; round++) {
      seen.push(view())
      const [from, to] = merc.sung[merc.sung.length - 1]
      silent()
      until(() => phase() !== 'call')
      seen.push(view())
      if (round !== 1) {
        singing(from)
        run(450)
        singing(to)
        run(500)
        silent()
      }
      until(() => phase() !== 'sing')
      seen.push(view())
      until(() => phase() !== 'landed' && phase() !== 'missed')
    }
    seen.push(view())
    expect({ seen, sung: result() }).toEqual(LEARNING_RUN)
  })

  it('says a run at Professional, its leaps up and down, missed to its result', async () => {
    // A run that draws an octave each way and a major sixth.
    vi.spyOn(Math, 'random').mockImplementation(seeded(26))
    setExerciseLevel('professional')
    render(() => <LeapRoom onDone={() => undefined} />)
    fireEvent.click(screen.getByTestId('leap-mic'))
    await settle()
    const seen = []
    for (let round = 0; round < LEAP_ROUNDS; round++) {
      seen.push(view())
      silent()
      until(() => phase() !== 'call')
      seen.push(view())
      until(() => phase() !== 'sing')
      seen.push(view())
      until(() => phase() !== 'missed')
    }
    seen.push(view())
    expect({ seen, sung: result() }).toEqual(PROFESSIONAL_RUN)
  })
})

// ── The English each case holds, word for word ──────────────

const LEAP_NAMES = [
  'Up a minor third',
  'Down a minor third',
  'Up a major third',
  'Down a major third',
  'Up a fourth',
  'Down a fourth',
  'Up a fifth',
  'Down a fifth',
  'Up a minor sixth',
  'Down a minor sixth',
  'Up a sixth',
  'Down a sixth',
  'Up an octave',
  'Down an octave',
  'Up a major sixth',
  'Down a major sixth',
]

const SIZE_NAMES = [
  'minor third',
  'major third',
  'fourth',
  'fifth',
  'minor sixth',
  'sixth',
  'octave',
  'major sixth',
]

const UP_LINES = [
  {
    id: 'intro-ledges',
    text: 'I sing a note and name a leap. Sing my note, then leap to the far ledge.',
  },
  {
    id: 'intro-lantern',
    text: "Each note is a ledge. Sing mine, then leap: the lantern lights when you're there.",
  },
  {
    id: 'match-both',
    text: "I'll sing both notes of each leap. Sing them back to me.",
  },
  {
    id: 'call-song',
    text: "Up a fifth: the leap that opens Twinkle, Twinkle. Here's my note.",
  },
  {
    id: 'match-song',
    text: 'Up a fifth, as Twinkle, Twinkle opens. Both notes, then you.',
  },
  {
    id: 'plain-note',
    text: "Up a fifth. Here's my note.",
  },
  {
    id: 'landed-on',
    text: 'Landed on D4.',
  },
  {
    id: 'landed-leap',
    text: 'That was the fifth. Next leap.',
  },
  {
    id: 'song-opens',
    text: "That's the fifth, the way Twinkle, Twinkle opens.",
  },
  {
    id: 'song-landed',
    text: 'Landed. Twinkle, Twinkle starts on that leap.',
  },
  {
    id: 'missed-listen',
    text: 'Not quite. Listen: G3, up to D4.',
  },
  {
    id: 'short-of',
    text: 'Short of it. Listen: G3, up to D4.',
  },
  {
    id: 'over-past',
    text: 'Past it. Listen: G3, up to D4.',
  },
  {
    id: 'silent-leap',
    text: "I didn't hear you. Sing my note, then leap. Listen: G3, up to D4.",
  },
  {
    id: 'all-landed',
    text: 'Every leap landed. When it feels easy, try the next level.',
  },
  {
    id: 'all-landed-last',
    text: 'Every leap landed.',
  },
  {
    id: 'most-landed',
    text: 'A good run. Tap a leap below to hear it again.',
  },
  {
    id: 'some-landed',
    text: "Hear each leap's song in your head before you leap.",
  },
  {
    id: 'none-learning',
    text: 'Leaps take a few runs. At Learning, I sing both notes first and you match me.',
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

const DOWN_LINES = [
  {
    id: 'missed-listen',
    text: 'Not quite. Listen: D4, down to G3.',
  },
  {
    id: 'short-of',
    text: 'Short of it. Listen: D4, down to G3.',
  },
  {
    id: 'over-past',
    text: 'Past it. Listen: D4, down to G3.',
  },
  {
    id: 'silent-leap',
    text: "I didn't hear you. Sing my note, then leap. Listen: D4, down to G3.",
  },
]

const DETAILS = [
  'Landed in 0.0 s on average',
  'Landed in 0.3 s on average',
  'Landed in 0.3 s on average',
  'Landed in 0.6 s on average',
  'Landed in 1.3 s on average',
  'Landed in 2.0 s on average',
  'Landed in 4.0 s on average',
  null,
]

const LEARNING_RUN = {
  seen: [
    "intro | Start: hear Merc's note, then leap | I'll sing both notes of each leap. Sing them back to me.",
    'call | Leap 1 of 6 | Up a fifth | The leap: up a fifth, to sing | Listen to Merc. Tap to stop | Leap 1 of 6. Up a fifth. Up a fifth, as Twinkle, Twinkle opens. Both notes, then you.',
    "sing | Your turn | Up a fifth | The leap: up a fifth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fifth.",
    'landed | Landed: B3 | Up a fifth | The leap: up a fifth, landed | The next leap is coming. Tap to stop | Landed: B3. Landed. Twinkle, Twinkle starts on that leap.',
    'call | Leap 2 of 6 | Up a fourth | The leap: up a fourth, to sing | Listen to Merc. Tap to stop | Leap 2 of 6. Up a fourth. Up a fourth, as Here Comes the Bride opens. Both notes, then you.',
    "sing | Your turn | Up a fourth | The leap: up a fourth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fourth.",
    "missed | It was B3 | Up a fourth | The leap: up a fourth, missed | The next leap is coming. Tap to stop | It was B3. I didn't hear you. Sing my note, then leap. Listen: F#3, up to B3.",
    'call | Leap 3 of 6 | Up a fifth | The leap: up a fifth, to sing | Listen to Merc. Tap to stop | Leap 3 of 6. Up a fifth. Up a fifth, as Twinkle, Twinkle opens. Both notes, then you.',
    "sing | Your turn | Up a fifth | The leap: up a fifth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fifth.",
    "landed | Landed: B3 | Up a fifth | The leap: up a fifth, landed | The next leap is coming. Tap to stop | Landed: B3. That's the fifth, the way Twinkle, Twinkle opens.",
    'call | Leap 4 of 6 | Up a fourth | The leap: up a fourth, to sing | Listen to Merc. Tap to stop | Leap 4 of 6. Up a fourth. Up a fourth, as Here Comes the Bride opens. Both notes, then you.',
    "sing | Your turn | Up a fourth | The leap: up a fourth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fourth.",
    'landed | Landed: A#3 | Up a fourth | The leap: up a fourth, landed | The next leap is coming. Tap to stop | Landed: A#3. Landed. Here Comes the Bride starts on that leap.',
    'call | Leap 5 of 6 | Up a fifth | The leap: up a fifth, to sing | Listen to Merc. Tap to stop | Leap 5 of 6. Up a fifth. Up a fifth, as Twinkle, Twinkle opens. Both notes, then you.',
    "sing | Your turn | Up a fifth | The leap: up a fifth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fifth.",
    "landed | Landed: C#4 | Up a fifth | The leap: up a fifth, landed | The next leap is coming. Tap to stop | Landed: C#4. That's the fifth, the way Twinkle, Twinkle opens.",
    'call | Leap 6 of 6 | Up a fourth | The leap: up a fourth, to sing | Listen to Merc. Tap to stop | Leap 6 of 6. Up a fourth. Up a fourth, as Here Comes the Bride opens. Both notes, then you.',
    "sing | Your turn | Up a fourth | The leap: up a fourth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fourth.",
    'landed | Landed: A3 | Up a fourth | The leap: up a fourth, landed | Your result is coming. Tap to stop | Landed: A3. Landed. Here Comes the Bride starts on that leap.',
    'result | 5 of 6 landed. Landed in 0.2 s on average. A good run. Tap a leap below to hear it again.',
  ],
  sung: [
    '5 of 6',
    'Landed in 0.2 s on average',
    'Leaps landed at Learning',
    'By leap | Tap one to hear it',
    'Up a fifth, Twinkle, Twinkle, Little Star, 3 of 3 landed. Hear it again | Up a fifthTwinkle, Twinkle, Little Star3 of 3',
    'Up a fourth, Here Comes the Bride, 2 of 3 landed. Hear it again | Up a fourthHere Comes the Bride2 of 3',
  ],
}

const PROFESSIONAL_RUN = {
  seen: [
    "call | Leap 1 of 6 | Down a fifth | The leap: down a fifth, to sing | Listen to Merc. Tap to stop | Leap 1 of 6. Down a fifth. Down a fifth. Here's my note.",
    "sing | Your turn | Down a fifth | The leap: down a fifth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap down a fifth.",
    "missed | It was F#3 | Down a fifth | The leap: down a fifth, missed | The next leap is coming. Tap to stop | It was F#3. I didn't hear you. Sing my note, then leap. Listen: C#4, down to F#3.",
    "call | Leap 2 of 6 | Down an octave | The leap: down an octave, to sing | Listen to Merc. Tap to stop | Leap 2 of 6. Down an octave. Down an octave. Here's my note.",
    "sing | Your turn | Down an octave | The leap: down an octave, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap down an octave.",
    "missed | It was D3 | Down an octave | The leap: down an octave, missed | The next leap is coming. Tap to stop | It was D3. I didn't hear you. Sing my note, then leap. Listen: D4, down to D3.",
    "call | Leap 3 of 6 | Up an octave | The leap: up an octave, to sing | Listen to Merc. Tap to stop | Leap 3 of 6. Up an octave. Up an octave. Here's my note.",
    "sing | Your turn | Up an octave | The leap: up an octave, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up an octave.",
    "missed | It was C#4 | Up an octave | The leap: up an octave, missed | The next leap is coming. Tap to stop | It was C#4. I didn't hear you. Sing my note, then leap. Listen: C#3, up to C#4.",
    "call | Leap 4 of 6 | Up a major sixth | The leap: up a major sixth, to sing | Listen to Merc. Tap to stop | Leap 4 of 6. Up a major sixth. Up a major sixth. Here's my note.",
    "sing | Your turn | Up a major sixth | The leap: up a major sixth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a major sixth.",
    "missed | It was C#4 | Up a major sixth | The leap: up a major sixth, missed | The next leap is coming. Tap to stop | It was C#4. I didn't hear you. Sing my note, then leap. Listen: E3, up to C#4.",
    "call | Leap 5 of 6 | Up a fifth | The leap: up a fifth, to sing | Listen to Merc. Tap to stop | Leap 5 of 6. Up a fifth. Up a fifth. Here's my note.",
    "sing | Your turn | Up a fifth | The leap: up a fifth, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a fifth.",
    "missed | It was C4 | Up a fifth | The leap: up a fifth, missed | The next leap is coming. Tap to stop | It was C4. I didn't hear you. Sing my note, then leap. Listen: F3, up to C4.",
    "call | Leap 6 of 6 | Up a minor third | The leap: up a minor third, to sing | Listen to Merc. Tap to stop | Leap 6 of 6. Up a minor third. Up a minor third. Here's my note.",
    "sing | Your turn | Up a minor third | The leap: up a minor third, to sing | Listening. Tap to stop | Your turn. Sing Merc's note, then leap up a minor third.",
    "missed | It was B3 | Up a minor third | The leap: up a minor third, missed | Your result is coming. Tap to stop | It was B3. I didn't hear you. Sing my note, then leap. Listen: G#3, up to B3.",
    "result | 0 of 6 landed. I didn't hear a voice that run. Tap the mic when you're ready.",
  ],
  sung: [
    '0 of 6',
    '',
    'Leaps landed at Professional',
    'By leap | Tap one to hear it',
    'Down a fifth, 0 of 1 landed. Hear it again | Down a fifth0 of 1',
    'Down an octave, 0 of 1 landed. Hear it again | Down an octave0 of 1',
    'Up an octave, 0 of 1 landed. Hear it again | Up an octave0 of 1',
    'Up a major sixth, 0 of 1 landed. Hear it again | Up a major sixth0 of 1',
    'Up a fifth, 0 of 1 landed. Hear it again | Up a fifth0 of 1',
    'Up a minor third, 0 of 1 landed. Hear it again | Up a minor third0 of 1',
  ],
}
