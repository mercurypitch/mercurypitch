// ============================================================
// Echo's English, pinned before it moves into messages
// ============================================================
//
// Every line Echo builds with values, called with sample values and held
// to its exact English: Merc's lines with a note, a note's place in the
// phrase, a count or a level in them; the result's count, its accuracy and
// its timing; what a screen reader hears at the result; the line the room
// hands the Warm-up; and the mic's names. These cases were written before
// the words moved into their messages modules and stay as they are through
// the move, so the move is seen to change no word. EchoRoom.test.tsx pins
// what only a live run shows: the turn's chip and Merc's lines in a run.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetPlatesForTests } from '@/components/room-kit/plate-loader'
import type { RoutineStop, StopResult, } from '@/components/room-kit/routine-stop'
import type { LandedNote, MissedNote, NoteOutcome, Phrase, } from '@/lib/sequence/sequence-engine'
import type { EchoController, EchoSummary } from './echo-controller-contract'
import type { EchoPhase } from './echo-machine'
import { phraseLine } from './echo-run'
import { EchoRoom, landedText, resultDetail } from './EchoRoom'
import { roomFixtureController } from './fixture/EchoRoomFixture'
import type { EchoMoment, LineFields } from './merc-lines'
import { createEchoLines, ECHO_LINES } from './merc-lines'
import { EMPTY_SCENE } from './sky-scene'

// Merc's renderer is WebGL: a stand-in that does nothing.
vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: true,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    destroy: () => undefined,
  }),
}))

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) =>
    setTimeout(() => cb(performance.now()), 0),
  )
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(390)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(844)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  // jsdom loads no pictures: every plate decodes at once.
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: () => Promise.resolve(),
  })
})

afterEach(() => {
  vi.useRealTimers()
  resetPlatesForTests()
  Reflect.deleteProperty(HTMLImageElement.prototype, 'decode')
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

/** Every line of a moment, in the table's order, its fields filled. */
function linesOf(moment: EchoMoment, fields: LineFields = {}): string[] {
  const n = ECHO_LINES[moment].length
  return Array.from({ length: n }, (_, i) =>
    createEchoLines(() => (i + 0.5) / n).next(moment, fields),
  )
}

describe("Merc's lines", () => {
  it('say every line of every moment that names no count, word for word', () => {
    expect(linesOf('intro')).toEqual([
      'I sing it first. Then you sing it back.',
      'Listen to my phrase, then sing it back to me.',
    ])
    expect(linesOf('routine')).toEqual([
      'I sing it first. Then you sing it back.',
    ])
    expect(linesOf('introAny')).toEqual([
      "Sing any easy note first. I'll start my phrases there.",
      "Start on a note that feels easy. I'll build my phrases on it.",
    ])
    expect(linesOf('early')).toEqual([
      'Wait for my last note, then sing.',
      'Let me finish, then sing it back.',
    ])
    expect(linesOf('slid')).toEqual([
      'Land on each note before you move on.',
      'Stay on each note a moment, then move.',
    ])
    expect(linesOf('silent')).toEqual([
      "I didn't hear you. Sing it back after my last note.",
      'Nothing reached me. When my last note ends, it is your turn.',
    ])
    expect(linesOf('replay')).toEqual([
      'Once more. Listen.',
      'Here it is again.',
    ])
    expect(linesOf('resultLeapsFlat')).toEqual([
      'Your jumps up landed flat. Aim higher on the leaps.',
    ])
    expect(linesOf('resultStepsSharp')).toEqual([
      'Steps down ran sharp. Let them fall a little further.',
    ])
    expect(linesOf('resultEnds')).toEqual([
      'The last notes slipped. Hold the end of each phrase a moment.',
    ])
    expect(linesOf('again')).toEqual([
      'New phrases, same level.',
      'Fresh phrases. Same level.',
    ])
    expect(linesOf('rest')).toEqual([
      'No voice for a minute, so the mic is off. Tap it to sing.',
    ])
    expect(linesOf('left')).toEqual([
      'That run stopped when you left. Tap the mic to start again.',
    ])
  })

  it('name the note found, and the note sung beside the note asked for', () => {
    expect(linesOf('found', { note: 'A3' })).toEqual([
      "Got it: A3. Here's the first phrase.",
      "A3 it is. Here's my first phrase.",
    ])
    expect(linesOf('found', { note: 'C#4' })).toEqual([
      "Got it: C#4. Here's the first phrase.",
      "C#4 it is. Here's my first phrase.",
    ])
    expect(linesOf('otherNote', { sung: 'D4', target: 'E4' })).toEqual([
      'You sang D4. That note was E4.',
      'That was D4. I sang E4.',
    ])
  })

  it("count a phrase's notes, landed or all, the same at every count", () => {
    expect(linesOf('phraseAll', { count: 3 })).toEqual([
      'All 3 notes. Next phrase.',
      "All on pitch. Here's the next one.",
    ])
    expect(linesOf('phraseAll', { count: 1 })).toEqual([
      'All 1 notes. Next phrase.',
      "All on pitch. Here's the next one.",
    ])
    expect(linesOf('phraseSome', { landed: 1, count: 3 })).toEqual([
      '1 of 3. Next one.',
      '1 of 3 on pitch. Next phrase.',
    ])
    expect(linesOf('phraseSome', { landed: 0, count: 5 })).toEqual([
      '0 of 5. Next one.',
      '0 of 5 on pitch. Next phrase.',
    ])
  })

  it("count the run's notes at the result, and name the level of a new best", () => {
    expect(linesOf('resultAll', { landed: 15, total: 15 })).toEqual([
      'All 15 notes on pitch.',
      'Every note on pitch: 15 of 15.',
    ])
    expect(linesOf('resultAll', { landed: 1, total: 1 })).toEqual([
      'All 1 notes on pitch.',
      'Every note on pitch: 1 of 1.',
    ])
    expect(linesOf('result', { landed: 17, total: 20 })).toEqual([
      '17 of 20 on pitch.',
      '17 of 20 stars lit.',
    ])
    expect(linesOf('result', { landed: 1, total: 1 })).toEqual([
      '1 of 1 on pitch.',
      '1 of 1 stars lit.',
    ])
    expect(
      linesOf('newBest', { level: 'Singer', landed: 18, total: 20 }),
    ).toEqual(['New best at Singer: 18 of 20.'])
    expect(
      linesOf('newBest', { level: 'Professional', landed: 1, total: 25 }),
    ).toEqual(['New best at Professional: 1 of 25.'])
  })
})

// ── A note named by its place in the phrase ─────────────────────

/** A phrase of eight notes, longer than any level's, so every place is reached. */
const EIGHT: Phrase = {
  notes: [60, 62, 64, 65, 67, 69, 71, 72].map((midi, i) => ({
    midi,
    at: i * 0.65,
    seconds: 0.65,
  })),
}

const landed = (index: number): LandedNote => ({
  index,
  landed: true,
  cents: 0,
  onset: index,
  landedAt: index + 0.25,
  timeToLandMs: 250,
})

/** Every note landed but the one at `place` (from 0), held `cents` off it. */
function offAt(place: number, cents: number) {
  const outcomes: NoteOutcome[] = EIGHT.notes.map((note, index) => {
    if (index !== place) return landed(index)
    const miss: MissedNote = {
      index,
      landed: false,
      missedAt: index + 3,
      cause: 'deadline',
      voiced: true,
      closest: { midi: note.midi, cents },
    }
    return miss
  })
  return { phrase: EIGHT, outcomes }
}

/** Both of a moment's lines about the note at `place`, as the room says them. */
function aboutPlace(place: number, cents: number): string[] {
  const said = phraseLine(offAt(place, cents), 35)
  return [0.25, 0.75].map((sample) =>
    createEchoLines(() => sample).next(said.moment, said.fields),
  )
}

const PLACES = [0, 1, 2, 3, 4, 5, 6, 7]

describe("Merc's line about a note held flat or sharp", () => {
  it('names a flat note by its place, and past the sixth by its number', () => {
    expect(PLACES.map((place) => aboutPlace(place, -48))).toEqual([
      [
        'The first note sat flat. Lift it a little.',
        'The first note was a touch flat. Aim higher.',
      ],
      [
        'The second note sat flat. Lift it a little.',
        'The second note was a touch flat. Aim higher.',
      ],
      [
        'The third note sat flat. Lift it a little.',
        'The third note was a touch flat. Aim higher.',
      ],
      [
        'The fourth note sat flat. Lift it a little.',
        'The fourth note was a touch flat. Aim higher.',
      ],
      [
        'The fifth note sat flat. Lift it a little.',
        'The fifth note was a touch flat. Aim higher.',
      ],
      [
        'The sixth note sat flat. Lift it a little.',
        'The sixth note was a touch flat. Aim higher.',
      ],
      [
        'The number 7 note sat flat. Lift it a little.',
        'The number 7 note was a touch flat. Aim higher.',
      ],
      [
        'The number 8 note sat flat. Lift it a little.',
        'The number 8 note was a touch flat. Aim higher.',
      ],
    ])
  })

  it('names a sharp note by its place, and past the sixth by its number', () => {
    expect(PLACES.map((place) => aboutPlace(place, 41))).toEqual([
      [
        'The first note went sharp. Ease it down.',
        'The first note was a touch sharp. Come down a little.',
      ],
      [
        'The second note went sharp. Ease it down.',
        'The second note was a touch sharp. Come down a little.',
      ],
      [
        'The third note went sharp. Ease it down.',
        'The third note was a touch sharp. Come down a little.',
      ],
      [
        'The fourth note went sharp. Ease it down.',
        'The fourth note was a touch sharp. Come down a little.',
      ],
      [
        'The fifth note went sharp. Ease it down.',
        'The fifth note was a touch sharp. Come down a little.',
      ],
      [
        'The sixth note went sharp. Ease it down.',
        'The sixth note was a touch sharp. Come down a little.',
      ],
      [
        'The number 7 note went sharp. Ease it down.',
        'The number 7 note was a touch sharp. Come down a little.',
      ],
      [
        'The number 8 note went sharp. Ease it down.',
        'The number 8 note was a touch sharp. Come down a little.',
      ],
    ])
  })
})

// ── The result, as the room shows it and says it ───────────────

const summary = (over: Partial<EchoSummary> = {}): EchoSummary => ({
  landed: 17,
  notes: 20,
  accuracy: 80.4,
  inTime: null,
  improved: false,
  levelName: 'Singer',
  ...over,
})

describe("the result's count and the line under it", () => {
  it('counts the notes landed of the run', () => {
    expect(landedText(summary())).toBe('17 of 20')
    expect(landedText(summary({ landed: 1, notes: 1 }))).toBe('1 of 1')
    expect(landedText(summary({ landed: 0, notes: 15 }))).toBe('0 of 15')
  })

  it('gives the accuracy, and the timing where a level judges it', () => {
    expect(resultDetail(summary())).toBe('Accuracy 80')
    expect(resultDetail(summary({ accuracy: 79.5 }))).toBe('Accuracy 80')
    expect(resultDetail(summary({ accuracy: 80, inTime: 15 }))).toBe(
      'Accuracy 80 · In time 15 of 20',
    )
    expect(resultDetail(summary({ accuracy: 100, inTime: 1, notes: 1 }))).toBe(
      'Accuracy 100 · In time 1 of 1',
    )
    expect(resultDetail(summary({ accuracy: null, inTime: 0 }))).toBe(
      'In time 0 of 20',
    )
    expect(resultDetail(summary({ accuracy: null, inTime: null }))).toBeNull()
  })
})

interface Frame {
  readonly phase: EchoPhase
  readonly summary?: EchoSummary | null
  readonly line?: string
}

/** The room on a run that is only ever this one frame. */
function controllerAt(frame: Frame): EchoController {
  return roomFixtureController({
    phase: frame.phase,
    scene: EMPTY_SCENE,
    summary: frame.summary ?? null,
    line: frame.line ?? '',
    merc: 'idle',
  })
}

const LINE = '17 of 20 on pitch.'

function renderAt(frame: Frame, routine?: RoutineStop) {
  return render(() => (
    <EchoRoom
      onDone={() => undefined}
      controller={controllerAt(frame)}
      still
      routine={routine}
    />
  ))
}

describe('what a screen reader hears at the result', () => {
  it('the count, then the accuracy and the timing where there are any, then Merc', () => {
    const heard = (over: Partial<EchoSummary>): string | null => {
      const view = renderAt({
        phase: 'result',
        summary: summary(over),
        line: LINE,
      })
      const text = screen.getByTestId('echo-said').textContent
      view.unmount()
      return text
    }

    expect(heard({})).toBe(
      '17 of 20 notes on pitch. Accuracy 80. 17 of 20 on pitch.',
    )
    expect(heard({ accuracy: 80, inTime: 15 })).toBe(
      '17 of 20 notes on pitch. Accuracy 80 · In time 15 of 20. 17 of 20 on pitch.',
    )
    expect(heard({ accuracy: null, inTime: 0, landed: 0 })).toBe(
      '0 of 20 notes on pitch. In time 0 of 20. 17 of 20 on pitch.',
    )
    expect(heard({ accuracy: null, inTime: null, landed: 0 })).toBe(
      '0 of 20 notes on pitch. 17 of 20 on pitch.',
    )
  })

  it('draws the count over what it counts', () => {
    renderAt({ phase: 'result', summary: summary(), line: LINE })

    expect(screen.getByTestId('echo-result').textContent).toBe(
      '17 of 20notes on pitch',
    )
    expect(screen.getByTestId('echo-result-label').textContent).toBe(
      'notes on pitch',
    )
    expect(screen.getByTestId('echo-result-detail').textContent).toBe(
      'Accuracy 80',
    )
  })
})

describe('the line Echo hands the Warm-up', () => {
  it('counts the notes on pitch', async () => {
    vi.useFakeTimers()
    const finished: StopResult[] = []
    const stop: RoutineStop = {
      index: 3,
      count: 5,
      settledNote: null,
      finish: (result) => finished.push(result),
      skip: () => undefined,
    }
    renderAt(
      {
        phase: 'result',
        summary: summary({ landed: 8, notes: 9 }),
        line: LINE,
      },
      stop,
    )
    await vi.advanceTimersByTimeAsync(60_000)

    expect(finished.map((result) => result.line)).toEqual(['8 of 9 on pitch'])
  })
})

describe("the mic's name and the replay's", () => {
  it('says what a tap does at rest, and what the mic is doing as it opens', () => {
    const named = (phase: EchoPhase): string | null => {
      const view = renderAt({ phase })
      const name = screen.getByTestId('echo-mic').getAttribute('aria-label')
      view.unmount()
      return name
    }

    expect(named('intro')).toBe('Start: Merc sings, you sing it back')
    expect(named('starting')).toBe('Opening the microphone')
    expect(named('settle')).toBe('Listening for your note. Tap to stop')
  })

  it('names the button that sings the phrase again', () => {
    render(() => (
      <EchoRoom
        onDone={() => undefined}
        controller={{
          ...controllerAt({ phase: 'call' }),
          canReplay: () => true,
        }}
        still
      />
    ))

    expect(screen.getByTestId('echo-replay').getAttribute('aria-label')).toBe(
      'Hear it again',
    )
  })
})
