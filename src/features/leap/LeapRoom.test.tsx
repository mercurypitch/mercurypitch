import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as SpeechModule from '@/components/room-kit/merc-speech'
import type * as CaptureModule from '@/components/room-kit/useExerciseCapture'
import { midiToF0 } from '@/lib/glass/test-frames'
import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import { nameInterval } from '@/lib/spelled-notes'
import { setExerciseLevel } from '@/stores/exercise-level'
import type * as LeapStoreModule from '@/stores/leap-store'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { DEMO_CUES, demoCueText } from './demo/demo-cues'
import { BETWEEN_ROUNDS_MS, LEAP_ROUNDS } from './leap-rules'
import { createLeapLines, LEAP_LINES } from './merc-lines'

// ── A capture the test feeds by hand ────────────────────────────

const fake = vi.hoisted(() => ({
  frames: [] as PitchFrame[],
  acquireError: null as Error | null,
  /** When the room's last capture window opened, fake performance ms. */
  windowAt: 0,
  released: 0,
}))

/** The audio clock: the fake performance clock, in seconds. */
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
      acquire: () =>
        fake.acquireError === null
          ? Promise.resolve()
          : Promise.reject(fake.acquireError),
      release: () => {
        fake.released += 1
      },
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

// ── Merc's voice, as calls the test can read ───────────────────

const merc = vi.hoisted(() => ({
  sung: [] as number[][],
  stopped: 0,
}))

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
        stop: () => {
          merc.stopped += 1
        },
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

const recorded = vi.hoisted(() => ({ calls: [] as unknown[] }))
vi.mock('@/stores/exercise-history-store', () => ({
  recordExerciseResult: (entry: unknown) => recorded.calls.push(entry),
}))

vi.mock('@/db/services/voiceprint-service', () => ({
  loadLocalVoiceprints: () => [],
}))

// The demo has been seen, so no first visit opens on it here (demo/'s
// tests play it through the room).
vi.mock('@/stores/leap-store', async () => ({
  ...(await vi.importActual<typeof LeapStoreModule>('@/stores/leap-store')),
  leapDemoAutoPlays: () => false,
}))

// ── Frames the test advances one at a time ─────────────────────

let rafQueue: FrameRequestCallback[] = []

function flushFrame(): void {
  const due = rafQueue
  rafQueue = []
  for (const callback of due) callback(performance.now())
}

/** What the mic hears now: a note, silence, or nothing at all. */
let source: ((t: number) => PitchFrame) | null = null

function singing(midi: number): void {
  source = (t) => ({ t, f0: midiToF0(midi), conf: 0.9, rms: 0.6 })
}

function silent(): void {
  source = (t) => ({ t, f0: 0, conf: 0, rms: 0.001 })
}

/** Advance the clocks by `ms`, a 60 Hz frame at a time. */
function run(ms: number): void {
  for (let t = 0; t < ms; t += 1000 / 60) {
    vi.advanceTimersByTime(1000 / 60)
    if (source !== null) {
      fake.frames.push(source((performance.now() - fake.windowAt) / 1000))
    }
    flushFrame()
  }
}

async function settle(): Promise<void> {
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

const { LeapRoom } = await import('./LeapRoom')

function phase(): string | null {
  return screen.getByTestId('leap-room').getAttribute('data-phase')
}

/** Merc's last call: his note, and at Learning the target after it. */
function lastCall(): number[] {
  const last = merc.sung[merc.sung.length - 1]
  if (last === undefined) throw new Error('Merc has not sung.')
  return last
}

const SEMITONES: Readonly<Record<string, number>> = {
  'minor third': 3,
  'major third': 4,
  fourth: 5,
  fifth: 7,
  'minor sixth': 8,
  'major sixth': 9,
  octave: 12,
}

/** The leap asked for, as its lamp names it: "Down a fifth" is -7. */
function askedSemitones(): number {
  const name = screen.getByTestId('leap-lamp').textContent
  const [, way, size] = /^(Up|Down) an? (.+)$/u.exec(name) ?? []
  return SEMITONES[size] * (way === 'Down' ? -1 : 1)
}

async function startRun(): Promise<void> {
  fireEvent.click(screen.getByTestId('leap-mic'))
  await settle()
}

/** Past Merc's call and the gate, the singer quiet: the singer's turn. */
function toTurn(): void {
  silent()
  // Learning's call: two notes of 0.9 s, a breath, his voice's tail, the
  // gate. Singer's: one note.
  run(2600)
  expect(phase()).toBe('sing')
}

// ── Merc's spoken lines, as calls the test can read ───────────

const spoken = vi.hoisted(() => ({ said: [] as string[], hushed: 0 }))
vi.mock('@/components/room-kit/merc-speech', async () => ({
  ...(await vi.importActual<typeof SpeechModule>(
    '@/components/room-kit/merc-speech',
  )),
  createMercSpeech: () => ({
    say: (id: string) => {
      spoken.said.push(id)
    },
    hush: () => {
      spoken.hushed += 1
    },
    speaking: () => false,
    dispose: () => {
      spoken.hushed += 1
    },
  }),
}))

describe('Leap', () => {
  beforeEach(() => {
    spoken.said = []
    spoken.hushed = 0
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'performance'],
    })
    setExerciseLevel('learning')
    fake.frames = []
    fake.acquireError = null
    fake.released = 0
    merc.sung = []
    merc.stopped = 0
    recorded.calls = []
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

  it('opens at rest, on the dark stage, with Merc saying the task', () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    expect(phase()).toBe('intro')
    expect(screen.getByTestId('leap-room').classList).toContain('mp-dark-stage')
    expect(screen.getByTestId('leap-bubble').textContent).toMatch(/both notes/)
    expect(screen.getByTestId('leap-level')).toBeTruthy()
    expect(screen.getByTestId('leap-mic').getAttribute('aria-label')).toBe(
      "Start: hear Merc's note, then leap",
    )
  })

  it('names the leap, has Merc sing both notes at Learning, then hears the singer leap', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    expect(phase()).toBe('call')
    expect(screen.getByTestId('leap-chip').textContent).toBe('Leap 1 of 6')
    const lamp = screen.getByTestId('leap-lamp')
    expect(lamp.textContent).toMatch(/^Up a (fourth|fifth)$/)
    expect(lamp.dataset.lamp).toBe('toCome')
    // Merc's line names the song that opens on it.
    expect(screen.getByTestId('leap-bubble').textContent).toMatch(
      /Here Comes the Bride|Twinkle, Twinkle/,
    )
    const [from, to] = lastCall()
    expect([5, 7]).toContain(to - from)
    expect(screen.getByTestId('leap-mic').dataset.state).toBe('wait')

    toTurn()
    expect(screen.getByTestId('leap-mic').dataset.state).toBe('sing')
    expect(screen.getByTestId('leap-chip').textContent).toBe('Your turn')

    // His note, then the leap.
    singing(from)
    run(450)
    expect(phase()).toBe('sing')
    singing(to)
    run(500)
    expect(phase()).toBe('landed')
    expect(screen.getByTestId('leap-lamp').dataset.lamp).toBe('landed')
    expect(screen.getByTestId('leap-chip').textContent).toMatch(/^Landed: /)
  })

  it('hears a voice that goes straight to the target as a leap landed', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    const [, to] = lastCall()
    toTurn()
    singing(to)
    run(600)
    expect(phase()).toBe('landed')
  })

  it('never lands a leap the wrong way, an octave out', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    const [from, to] = lastCall()
    toTurn()
    singing(from)
    run(450)
    // The target an octave down: the leap's own size the wrong way round.
    singing(to - 12)
    run(1500)
    expect(phase()).toBe('sing')
  })

  it('misses a silent turn, and Merc sings both notes', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    const call = lastCall()
    toTurn()
    // Learning: 5 s for his note, then 5 s for the target.
    run(10_200)
    expect(phase()).toBe('missed')
    expect(screen.getByTestId('leap-lamp').dataset.lamp).toBe('missed')
    expect(screen.getByTestId('leap-chip').textContent).toMatch(/^It was /)
    expect(lastCall()).toEqual(call)
    expect(screen.getByTestId('leap-scene').className).toMatch(/answering/)
  })

  it('names its two notes alike in the picture, on the chip and in his line', async () => {
    // Learning leaps fourths and fifths up; the draw starts each run from
    // another note, so that some of them need a flat.
    const flats: string[] = []
    for (const draw of [0.05, 0.25, 0.45, 0.65, 0.85]) {
      vi.spyOn(Math, 'random').mockReturnValue(draw)
      const room = render(() => <LeapRoom onDone={() => undefined} />)
      await startRun()
      const [from, to] = lastCall()
      const pair = nameInterval(from, to)
      toTurn()
      run(10_200)
      expect(phase()).toBe('missed')
      const name = (id: string) => screen.getByTestId(id).textContent
      expect(name('leap-from-name')).toBe(pair.from)
      expect(name('leap-to-name')).toBe(pair.to)
      expect(name('leap-chip')).toBe(`It was ${pair.to}`)
      expect(name('leap-bubble')).toContain(`${pair.from}, up to ${pair.to}`)
      if (`${pair.from}${pair.to}`.includes('♭')) flats.push(pair.to)
      room.unmount()
    }
    expect(flats.length).toBeGreaterThan(0)
  })

  it('goes on through the run to the result, its leaps as rows that play again', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    for (let round = 0; round < LEAP_ROUNDS; round++) {
      const [from, to] = lastCall()
      toTurn()
      if (round === 1) {
        // The second leap: silent, missed, and Merc's answer after it.
        run(10_200)
        expect(phase()).toBe('missed')
        run(2_000 + 700 + 400)
        continue
      }
      singing(from)
      run(450)
      singing(to)
      run(500)
      expect(phase()).toBe('landed')
      silent()
      run(BETWEEN_ROUNDS_MS)
    }
    expect(phase()).toBe('result')
    expect(screen.getByTestId('leap-result').textContent).toContain('5 of 6')
    expect(screen.getByTestId('leap-detail').textContent).toMatch(
      /^Landed in \d\.\d s on average$/,
    )
    expect(recorded.calls).toHaveLength(1)
    expect(recorded.calls[0]).toMatchObject({ type: 'leap-cliffs', score: 83 })

    // Merc says the result aloud; a row's leap hushes him.
    expect(spoken.said.at(-1)).toBe('most-landed')
    const hushes = spoken.hushed

    const rows = screen.getAllByTestId('leap-row')
    expect(rows.length).toBeGreaterThanOrEqual(1)
    expect(rows.length).toBeLessThanOrEqual(2)
    const sungBefore = merc.sung.length
    fireEvent.click(rows[0])
    await settle()
    expect(spoken.hushed).toBeGreaterThan(hushes)
    expect(merc.sung).toHaveLength(sungBefore + 1)
    expect(lastCall()).toHaveLength(2)
    expect(screen.getAllByTestId('leap-row')[0].dataset.playing).toBe('true')
    run(3000)
    expect(screen.getAllByTestId('leap-row')[0].dataset.playing).toBe('false')
    // Nothing more is kept for it.
    expect(recorded.calls).toHaveLength(1)
  })

  it('offers Merc again once a leap at Singer, and calls it again', async () => {
    setExerciseLevel('singer')
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    // Singer: Merc sings his note alone.
    expect(lastCall()).toHaveLength(1)
    toTurn()
    fireEvent.click(screen.getByTestId('leap-hear-again'))
    expect(phase()).toBe('call')
    expect(merc.sung).toHaveLength(2)
    toTurn()
    expect(screen.queryByTestId('leap-hear-again')).toBeNull()
  })

  it('names no next leap once the last one is sung, in his line or on the mic', async () => {
    // Professional names no song; the first line of a moment, then its other.
    setExerciseLevel('professional')
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    const lines: (string | null)[] = []
    const names: (string | null)[] = []
    for (let round = 0; round < LEAP_ROUNDS; round++) {
      const [from] = lastCall()
      toTurn()
      singing(from)
      run(450)
      singing(from + askedSemitones())
      run(500)
      expect(phase()).toBe('landed')
      lines.push(screen.getByTestId('leap-bubble').textContent)
      names.push(screen.getByTestId('leap-mic').getAttribute('aria-label'))
      silent()
      run(BETWEEN_ROUNDS_MS)
    }
    expect(phase()).toBe('result')
    const landedOn = expect.stringMatching(
      /^Landed on [A-G][♯♭]?\d\.$/,
    ) as string
    const nextLeap = expect.stringMatching(/ Next leap\.$/) as string
    expect(lines).toEqual([
      ...[landedOn, nextLeap, landedOn, nextLeap, landedOn],
      landedOn,
    ])
    expect(names).toEqual([
      ...Array<string>(LEAP_ROUNDS - 1).fill(
        'The next leap is coming. Tap to stop',
      ),
      'Your result is coming. Tap to stop',
    ])
  })

  it('stops a run on the mic, keeping nothing', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    toTurn()
    fireEvent.click(screen.getByTestId('leap-mic'))
    expect(phase()).toBe('intro')
    expect(recorded.calls).toEqual([])
  })

  it('has Merc say his opening line aloud, quiet through a run and again after a stop', async () => {
    setExerciseLevel('singer')
    render(() => <LeapRoom onDone={() => undefined} />)
    expect(spoken.said).toHaveLength(1)
    expect(['intro-ledges', 'intro-lantern']).toContain(spoken.said[0])
    const before = spoken.hushed
    await startRun()
    // Hushed on the tap, before the mic opens.
    expect(spoken.hushed).toBeGreaterThan(before)
    toTurn()
    expect(spoken.said).toHaveLength(1)
    fireEvent.click(screen.getByTestId('leap-mic'))
    expect(spoken.said).toHaveLength(2)
    expect(spoken.said[1]).not.toBe(spoken.said[0])
  })

  it("says Learning's opening line aloud at Learning", () => {
    setExerciseLevel('learning')
    render(() => <LeapRoom onDone={() => undefined} />)
    expect(spoken.said).toEqual(['match-both'])
  })

  it('says nothing aloud when the singer leaves the app mid-run', async () => {
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    toTurn()
    const before = spoken.hushed
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(phase()).toBe('intro')
    expect(spoken.said).toHaveLength(1)
    expect(spoken.hushed).toBeGreaterThan(before)
  })

  it('shows the blocked notice when the mic is refused', async () => {
    fake.acquireError = new Error('no mic')
    render(() => <LeapRoom onDone={() => undefined} />)
    await startRun()
    expect(phase()).toBe('blocked')
    expect(screen.getByTestId('leap-retry')).toBeTruthy()
  })

  describe('in the pseudo-language', () => {
    // Every word Leap writes itself comes through the language layer
    // (leap.messages.ts, merc-lines.messages.ts, demo-cues.messages.ts),
    // and so does every word of the room kit it shows. What a
    // pseudo-language page still shows in plain English is the titles of
    // the songs that open on a leap, which are names and stay as they are.
    // Note names never change, and the sweep lets them through. The level's
    // note under the count and a row's count draw their values as text of
    // their own, as the screen always has, so each is read as the one line
    // it is.
    const PSEUDO = /^⟦.*⟧$/su
    const SONGS = [
      'Here Comes the Bride',
      'Twinkle, Twinkle, Little Star',
      'My Bonnie Lies over the Ocean',
    ]
    const LINES =
      '[data-testid="leap-result-level"], [data-testid="leap-row"] [class*="count"]'
    const left = (): string[] =>
      plainEnglishAcross(document.body, LINES, { names: SONGS })

    beforeEach(() => {
      setAppLocale('en-XA')
    })

    it("shows the room, a run leap by leap and its result in the layer's words", async () => {
      render(() => <LeapRoom onDone={() => undefined} />)
      expect(left()).toEqual([])

      await startRun()
      const during: string[] = []
      for (let round = 0; round < LEAP_ROUNDS; round++) {
        during.push(...left())
        const [from, to] = lastCall()
        toTurn()
        expect(screen.getByTestId('leap-lamp').textContent).toMatch(PSEUDO)
        during.push(...left())
        if (round === 1) {
          run(10_200)
          during.push(...left())
          run(2_000 + 700 + 400)
          continue
        }
        singing(from)
        run(450)
        singing(to)
        run(500)
        during.push(...left())
        silent()
        run(BETWEEN_ROUNDS_MS)
      }
      expect(during).toEqual([])
      expect(phase()).toBe('result')
      expect(screen.getByTestId('leap-detail').textContent).toMatch(PSEUDO)
      expect(left()).toEqual([])

      fireEvent.click(screen.getAllByTestId('leap-row')[0])
      await settle()
      expect(
        screen.getAllByTestId('leap-row')[0].getAttribute('aria-label'),
      ).toMatch(PSEUDO)
      expect(left()).toEqual([])
    })

    it("reads the demo's tooltips in the language shown", () => {
      expect(
        DEMO_CUES.map((cue) => demoCueText(cue.id)).filter(
          (text) => !PSEUDO.test(text),
        ),
      ).toEqual([])
    })

    it("reads Merc's lines in the language shown, each keeping its id", () => {
      const read = (): string[][] =>
        Object.values(LEAP_LINES).flatMap((lines) =>
          lines.map((line) => [line.id, line.text]),
        )
      const shown = read()
      const english = withLocale('en', read)
      expect(shown.map(([id]) => id)).toEqual(english.map(([id]) => id))
      expect(shown.filter(([, text]) => !PSEUDO.test(text))).toEqual([])
      // A missed line's words are picked by the way, its notes filled in.
      expect(
        createLeapLines(() => 0).line('missed', {
          from: 'D4',
          note: 'G3',
          way: 'down',
        }),
      ).toEqual({
        id: 'missed-listen',
        text: expect.stringMatching(/^⟦[^⟧]*D4[^⟧]*G3[^⟧]*⟧$/su),
      })
    })
  })
})
