// ============================================================
// Harmony's English, pinned before it moves into messages
// ============================================================
//
// Every line Harmony builds with values, held to its exact English: Merc's
// lines with the notes in them, above and below; the result's notes; and,
// through runs of the room itself, what the chip, the task's lamp, the mic
// and the live region say at each moment of a line, taking turns and
// together, a line a third above and one a third below, and the result's
// rows as a screen reader hears them. These cases were written before the
// words moved into their messages modules and stay as they are through the
// move, so the move is seen to change no word.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as SpeechModule from '@/components/room-kit/merc-speech'
import type * as CaptureModule from '@/components/room-kit/useExerciseCapture'
import { midiToF0 } from '@/lib/glass/test-frames'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import { setExerciseLevel } from '@/stores/exercise-level'
import type * as HarmonyStoreModule from '@/stores/harmony-store'
import { HARMONY_BESTS_KEY, HARMONY_WAY_KEY, resetHarmonyStoreForTests, } from '@/stores/harmony-store'
import { HARMONY_LINES } from './harmony-rules'
import type { HarmonySummary } from './harmony-run'
import { detailLine } from './harmony-run'
import type { HarmonyMoment } from './merc-lines'
import { createHarmonyLines } from './merc-lines'

// ── A capture the test feeds by hand (as HarmonyRoom.test.tsx) ──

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
    sing: (
      _ctx: AudioContext,
      notes: readonly PhraseNote[],
      startAt: number,
    ) => {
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

vi.mock('@/stores/harmony-store', async () => ({
  ...(await vi.importActual<typeof HarmonyStoreModule>(
    '@/stores/harmony-store',
  )),
  harmonyDemoAutoPlays: () => false,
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

/** The same numbers every run: Merc's lines, the run's lines below. */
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

const { HarmonyRoom } = await import('./HarmonyRoom')

const phase = (): string | null =>
  screen.getByTestId('harmony-room').getAttribute('data-phase')
const text = (id: string): string | null =>
  screen.queryByTestId(id)?.textContent ?? null
const label = (id: string): string | null =>
  screen.queryByTestId(id)?.getAttribute('aria-label') ?? null
const harmony = (): number[] =>
  screen.getAllByTestId('harmony-lamp').map((lamp) => Number(lamp.dataset.midi))

/**
 * What the room says at a moment, in each of its places, one line: the
 * phase, the chip, the task and its lamp's name, the together tag and its
 * name, the mic's name and the live region, each left out where it is not
 * there.
 */
function view(): string {
  return [
    phase(),
    text('harmony-chip'),
    text('harmony-task'),
    label('harmony-task'),
    text('harmony-together'),
    label('harmony-together'),
    label('harmony-mic'),
    text('harmony-said'),
  ]
    .filter((part) => part !== null && part !== '')
    .join(' | ')
}

/** The result, as the card and its rows say it, a row's name and its words. */
function result(): string[] {
  return [
    screen.getByTestId('harmony-result').firstElementChild?.textContent ?? '',
    text('harmony-detail') ?? '',
    text('harmony-result-level') ?? '',
    [...(screen.getByTestId('harmony-rows').firstElementChild?.children ?? [])]
      .map((part) => part.textContent)
      .join(' | '),
    ...screen
      .getAllByTestId('harmony-row')
      .map((row) => `${row.getAttribute('aria-label')} | ${row.textContent}`),
  ]
}

describe("Harmony's English", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    vi.spyOn(Math, 'random').mockImplementation(seeded(7))
    fake.frames = []
    localStorage.removeItem(HARMONY_BESTS_KEY)
    localStorage.removeItem(HARMONY_WAY_KEY)
    resetHarmonyStoreForTests()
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

  it("says each of Merc's lines with its notes, a third above and below", () => {
    const moments: HarmonyMoment[] = [
      'intro',
      'intro',
      'introBoth',
      'introTogether',
      'introBothTogether',
      'call',
      'callBoth',
      'callBelow',
      'callTogether',
      'callBothTogether',
      'landed',
      'landed',
      'landedBelow',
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
    const above = createHarmonyLines(() => 0)
    const below = createHarmonyLines(() => 0)
    const fields = (way: string) => ({ from: 'B3', note: 'D4', way })
    expect(
      moments.map((moment) => above.line(moment, fields('above'))),
    ).toEqual(ABOVE_LINES)
    expect(
      (['missed', 'missedShort', 'missedOver', 'missedSilent'] as const).map(
        (moment) =>
          below.line(moment, { from: 'E4', note: 'C4', way: 'below' }),
      ),
    ).toEqual(BELOW_LINES)
  })

  it("says the result's notes in harmony, a third above, or away where some sat below", () => {
    const summary = (
      notesLanded: number,
      notes: number,
      anyBelow: boolean,
    ): HarmonySummary => ({
      inHarmony: 1,
      lines: 6,
      notesLanded,
      notes,
      anyBelow,
      voiced: true,
    })
    expect([
      detailLine(summary(0, 1, false)),
      detailLine(summary(1, 1, false)),
      detailLine(summary(17, 18, false)),
      detailLine(summary(1, 1, true)),
      detailLine(summary(22, 30, true)),
    ]).toEqual([
      '0 of 1 notes a third above',
      '1 of 1 notes a third above',
      '17 of 18 notes a third above',
      '1 of 1 notes a third away',
      '22 of 30 notes a third away',
    ])
  })

  it('says a run taken in turns, line by line, and its result', async () => {
    setExerciseLevel('learning')
    render(() => <HarmonyRoom onDone={() => undefined} />)
    const seen = [view()]
    const ways = [label('harmony-ways')]
    fireEvent.click(screen.getByTestId('harmony-mic'))
    await settle()
    for (let line = 0; line < HARMONY_LINES; line++) {
      seen.push(view())
      const notes = harmony()
      silent()
      until(() => phase() !== 'call')
      seen.push(view())
      if (line === 1) {
        // Silent: each note misses at its deadline, then Merc's pair.
        until(() => phase() !== 'sing')
      } else {
        for (const note of notes) {
          singing(note)
          run(500)
        }
        silent()
      }
      seen.push(view())
      until(() => phase() !== 'landed' && phase() !== 'missed')
    }
    seen.push(view())
    const sung = result()
    fireEvent.click(screen.getAllByTestId('harmony-row')[1])
    await settle()
    const playing = screen
      .getAllByTestId('harmony-row')[1]
      .getAttribute('aria-label')

    expect({ ways, seen, sung, playing }).toEqual(TURNS_RUN)
  })

  it('says a line sung together with Merc', async () => {
    setExerciseLevel('learning')
    localStorage.setItem(HARMONY_WAY_KEY, 'together')
    render(() => <HarmonyRoom onDone={() => undefined} />)
    const seen = [view()]
    const ways = [label('harmony-ways')]
    fireEvent.click(screen.getByTestId('harmony-mic'))
    await settle()
    seen.push(view())
    silent()
    until(() => phase() !== 'call')
    seen.push(view())

    expect({ ways, seen }).toEqual(TOGETHER_LINE)
  })

  it('says a run at Professional, its lines above and below, missed to its result', async () => {
    setExerciseLevel('professional')
    render(() => <HarmonyRoom onDone={() => undefined} />)
    fireEvent.click(screen.getByTestId('harmony-mic'))
    await settle()
    const seen = []
    for (let line = 0; line < HARMONY_LINES; line++) {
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

const ABOVE_LINES = [
  {
    id: 'intro-third',
    text: 'I sing my line. You sing it a third higher.',
  },
  {
    id: 'intro-lamps',
    text: 'My line is the teal lamps. Yours is the gold, a third above.',
  },
  {
    id: 'both-first',
    text: 'I sing my line, then yours. Then you sing yours, a third above.',
  },
  {
    id: 'together-first',
    text: 'Headphones on. I sing my line, then we sing it together.',
  },
  {
    id: 'both-together-first',
    text: 'Headphones on. I sing my line, then yours. Then we sing them together.',
  },
  {
    id: 'call-first',
    text: 'My line first. Then yours, a third up.',
  },
  {
    id: 'call-both',
    text: 'My line, then yours. Then you sing it.',
  },
  {
    id: 'call-below',
    text: 'This one goes under me. Yours is a third down.',
  },
  {
    id: 'call-together',
    text: 'My line first. Then sing yours with me.',
  },
  {
    id: 'call-both-together',
    text: 'My line, then yours. Then sing yours with me.',
  },
  {
    id: 'landed-harmony',
    text: 'In harmony. Next line.',
  },
  {
    id: 'landed-third',
    text: 'Every note a third above.',
  },
  {
    id: 'landed-below',
    text: 'Every note a third below.',
  },
  {
    id: 'missed-listen',
    text: 'Not quite. Listen: B3, then D4 above it.',
  },
  {
    id: 'short-of',
    text: 'Short of it. Listen: B3, then D4 above it.',
  },
  {
    id: 'over-past',
    text: 'Past it. Listen: B3, then D4 above it.',
  },
  {
    id: 'silent-line',
    text: "I didn't hear that note. Listen: B3, then D4 above it.",
  },
  {
    id: 'all-harmony',
    text: 'Every line in harmony. When it feels easy, try the next level.',
  },
  {
    id: 'all-harmony-last',
    text: 'Every line in harmony.',
  },
  {
    id: 'most-harmony',
    text: 'A good run. Tap a line to hear it in two voices.',
  },
  {
    id: 'some-harmony',
    text: 'Hear my note, then find the third from it before you sing.',
  },
  {
    id: 'none-learning',
    text: 'Harmony takes a few runs. At Learning, I sing your line first.',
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

const BELOW_LINES = [
  {
    id: 'missed-listen',
    text: 'Not quite. Listen: E4, then C4 below it.',
  },
  {
    id: 'short-of',
    text: 'Short of it. Listen: E4, then C4 below it.',
  },
  {
    id: 'over-past',
    text: 'Past it. Listen: E4, then C4 below it.',
  },
  {
    id: 'silent-line',
    text: "I didn't hear that note. Listen: E4, then C4 below it.",
  },
]

const TURNS_RUN = {
  ways: ['How to sing it: taking turns'],
  seen: [
    'intro | Start: Merc sings his line, then it is your turn | I sing my line, then yours. Then you sing yours, a third above.',
    'call | Line 1 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 1 of 6. A third above. My line, then yours. Then you sing it.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    'landed | In harmony | A third above | The task: a third above, sung in harmony | The next line is coming. Tap to stop | In harmony. In harmony. Next line.',
    'call | Line 2 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 2 of 6. A third above. My line, then yours. Then you sing it.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    "missed | It was D3 | A third above | The task: a third above, a note missed | The next line is coming. Tap to stop | It was D3. I didn't hear that note. Listen: A#2, then D3 above it.",
    'call | Line 3 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 3 of 6. A third above. My line, then yours. Then you sing it.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    'landed | In harmony | A third above | The task: a third above, sung in harmony | The next line is coming. Tap to stop | In harmony. Every note a third above.',
    'call | Line 4 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 4 of 6. A third above. My line, then yours. Then you sing it.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    'landed | In harmony | A third above | The task: a third above, sung in harmony | The next line is coming. Tap to stop | In harmony. In harmony. Next line.',
    'call | Line 5 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 5 of 6. A third above. My line, then yours. Then you sing it.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    'landed | In harmony | A third above | The task: a third above, sung in harmony | The next line is coming. Tap to stop | In harmony. Every note a third above.',
    'call | Line 6 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 6 of 6. A third above. My line, then yours. Then you sing it.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    'landed | In harmony | A third above | The task: a third above, sung in harmony | Your result is coming. Tap to stop | In harmony. Every note a third above.',
    'result | 5 of 6 lines in harmony. 15 of 18 notes a third above. A good run. Tap a line to hear it in two voices.',
  ],
  sung: [
    '5 of 6',
    '15 of 18 notes a third above',
    'Lines in harmony at Learning',
    'By line | Tap one for both voices',
    'Line 1, G#3 G3 G#3, 3 of 3 in harmony. Hear it in two voices | Line 1G#3 G3 G#33 of 3',
    'Line 2, D3 E3 D3, 0 of 3 in harmony. Hear it in two voices | Line 2D3 E3 D30 of 3',
    'Line 3, D3 C#3 D3, 3 of 3 in harmony. Hear it in two voices | Line 3D3 C#3 D33 of 3',
    'Line 4, G#3 G3 F3, 3 of 3 in harmony. Hear it in two voices | Line 4G#3 G3 F33 of 3',
    'Line 5, C4 D4 C4, 3 of 3 in harmony. Hear it in two voices | Line 5C4 D4 C43 of 3',
    'Line 6, E3 D#3 E3, 3 of 3 in harmony. Hear it in two voices | Line 6E3 D#3 E33 of 3',
  ],
  playing: 'Line 2, D3 E3 D3, 0 of 3 in harmony. Playing it in two voices',
}

const TOGETHER_LINE = {
  ways: ['How to sing it: singing together'],
  seen: [
    'intro | Start: Merc sings his line, then you sing it with him | Headphones on. I sing my line, then yours. Then we sing them together.',
    'call | Line 1 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 1 of 6. A third above. My line, then yours. Then sing yours with me.',
    "together | Line 1 of 6 | A third above | The task: a third above, to sing | Together | Sung together, in headphones | Singing together. Tap to stop | Together. Sing a third above Merc's line as he sings it.",
  ],
}

const PROFESSIONAL_RUN = {
  seen: [
    'call | Line 1 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 1 of 6. A third above. My line first. Then yours, a third up.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    "missed | It was F3 | A third above | The task: a third above, a note missed | The next line is coming. Tap to stop | It was F3. I didn't hear that note. Listen: C#3, then F3 above it.",
    'call | Line 2 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 2 of 6. A third above. My line first. Then yours, a third up.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    "missed | It was G3 | A third above | The task: a third above, a note missed | The next line is coming. Tap to stop | It was G3. I didn't hear that note. Listen: D#3, then G3 above it.",
    'call | Line 3 of 6 | A third below | The task: a third below, to sing | Listen to Merc. Tap to stop | Line 3 of 6. A third below. This one goes under me. Yours is a third down.',
    "sing | Your turn | A third below | The task: a third below, to sing | Your turn. Sing a third below Merc's line. Tap to stop | Your turn. Sing a third below Merc's line.",
    "missed | It was G#3 | A third below | The task: a third below, a note missed | The next line is coming. Tap to stop | It was G#3. I didn't hear that note. Listen: C4, then G#3 below it.",
    'call | Line 4 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 4 of 6. A third above. My line first. Then yours, a third up.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    "missed | It was A3 | A third above | The task: a third above, a note missed | The next line is coming. Tap to stop | It was A3. I didn't hear that note. Listen: F#3, then A3 above it.",
    'call | Line 5 of 6 | A third above | The task: a third above, to sing | Listen to Merc. Tap to stop | Line 5 of 6. A third above. My line first. Then yours, a third up.',
    "sing | Your turn | A third above | The task: a third above, to sing | Your turn. Sing a third above Merc's line. Tap to stop | Your turn. Sing a third above Merc's line.",
    "missed | It was D3 | A third above | The task: a third above, a note missed | The next line is coming. Tap to stop | It was D3. I didn't hear that note. Listen: B2, then D3 above it.",
    'call | Line 6 of 6 | A third below | The task: a third below, to sing | Listen to Merc. Tap to stop | Line 6 of 6. A third below. This one goes under me. Yours is a third down.',
    "sing | Your turn | A third below | The task: a third below, to sing | Your turn. Sing a third below Merc's line. Tap to stop | Your turn. Sing a third below Merc's line.",
    "missed | It was C#4 | A third below | The task: a third below, a note missed | Your result is coming. Tap to stop | It was C#4. I didn't hear that note. Listen: E4, then C#4 below it.",
    "result | 0 of 6 lines in harmony. 0 of 30 notes a third away. I didn't hear a voice that run. Tap the mic when you're ready.",
  ],
  sung: [
    '0 of 6',
    '0 of 30 notes a third away',
    'Lines in harmony at Professional',
    'By line | Tap one for both voices',
    'Line 1, F3 A#3 C4 A#3 G#3, 0 of 5 in harmony. Hear it in two voices | Line 1F3 A#3 C4 A#3 G#30 of 5',
    'Line 2, G3 D#3 D3 D#3 F3, 0 of 5 in harmony. Hear it in two voices | Line 2G3 D#3 D3 D#3 F30 of 5',
    'Line 3, G#3 A#3 G#3 A#3 F#3, 0 of 5 in harmony. Hear it in two voices | Line 3G#3 A#3 G#3 A#3 F#30 of 5',
    'Line 4, A3 E3 D3 E3 F#3, 0 of 5 in harmony. Hear it in two voices | Line 4A3 E3 D3 E3 F#30 of 5',
    'Line 5, D3 E3 F3 G3 C4, 0 of 5 in harmony. Hear it in two voices | Line 5D3 E3 F3 G3 C40 of 5',
    'Line 6, C#4 G#3 F#3 E3 D#3, 0 of 5 in harmony. Hear it in two voices | Line 6C#4 G#3 F#3 E3 D#30 of 5',
  ],
}
