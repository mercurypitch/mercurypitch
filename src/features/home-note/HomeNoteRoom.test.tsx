import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as SpeechModule from '@/components/room-kit/merc-speech'
import { MERC_FEET } from '@/components/room-kit/MercView'
import type * as CaptureModule from '@/components/room-kit/useExerciseCapture'
import { midiToF0 } from '@/lib/glass/test-frames'
import { setAppLocale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { setExerciseLevel } from '@/stores/exercise-level'
import type * as HomeNoteStoreModule from '@/stores/home-note-store'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { DEMO_CUES, demoCueText } from './demo/demo-cues'
import { LANDSCAPE_PLATE_MEDIA, layoutHarbour } from './harbour-layout'
import type { HomeRound } from './home-note-round'
import type { HomeNoteLevel } from './home-note-rules'
import { BETWEEN_ROUNDS_MS, HOME_NOTE_ROUNDS } from './home-note-rules'
import { createHomeLines, HOME_LINES } from './merc-lines'

// ── A capture the test feeds by hand ────────────────────────────

const fake = vi.hoisted(() => ({
  frames: [] as PitchFrame[],
  acquireError: null as Error | null,
  windows: 0,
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
        fake.windows += 1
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

// ── The band, as calls the test can read ───────────────────────

/**
 * The intro's length on the fake clock, s: Singer's three chords, scheduled
 * 0.1 s ahead and closing on the house release (0.1 + 3 x 0.72 + 0.18),
 * rounded up.
 */
const INTRO_SECONDS = 2.5

const band = vi.hoisted(() => ({
  intros: [] as { home: number; level: string }[],
  resolves: [] as { home: number; withMerc: boolean }[],
  /** Keys played again from their lamps at the result. */
  replays: [] as { home: number; level: string }[],
  stopped: 0,
}))

/** A key played again, on the fake clock: Merc sings at 2.3 s, done at 3.5 s. */
const KEY_AGAIN = { mercAt: 2.3, endAt: 3.5 }

vi.mock('@/components/room-kit/round-voice', () => ({
  SYNTH_VOICE: {
    sing: () => ({ onsets: [], endAt: 0, stop: () => undefined }),
  },
  outputLatency: () => 0,
}))

vi.mock('./home-note-band', () => ({
  playIntro: (ctx: AudioContext, round: HomeRound, level: HomeNoteLevel) => {
    band.intros.push({ home: round.home, level: level.intro.join(' ') })
    return {
      endAt: ctx.currentTime + INTRO_SECONDS,
      stop: () => {
        band.stopped += 1
      },
    }
  },
  playResolve: (ctx: AudioContext, round: HomeRound, answer: unknown) => {
    band.resolves.push({ home: round.home, withMerc: answer !== null })
    return { endAt: ctx.currentTime + 1.5, stop: () => undefined }
  },
  playKeyAgain: (ctx: AudioContext, round: HomeRound, level: HomeNoteLevel) => {
    band.replays.push({ home: round.home, level: level.intro.join(' ') })
    return {
      mercAt: ctx.currentTime + KEY_AGAIN.mercAt,
      endAt: ctx.currentTime + KEY_AGAIN.endAt,
      stop: () => {
        band.stopped += 1
      },
    }
  },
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

// The room on its own: the demo that plays by itself on a first visit has
// its own tests (demo/HomeNoteDemo.test.tsx).
vi.mock('@/stores/home-note-store', async () => ({
  ...(await vi.importActual<typeof HomeNoteStoreModule>(
    '@/stores/home-note-store',
  )),
  homeNoteDemoAutoPlays: () => false,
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

/** Sing `midi` from now on. */
function singing(midi: number): void {
  source = (t) => ({ t, f0: midiToF0(midi), conf: 0.9, rms: 0.6 })
}

/** Stay silent from now on. */
function silent(): void {
  source = (t) => ({ t, f0: 0, conf: 0, rms: 0.001 })
}

/**
 * Advance the clocks by `ms`, a 60 Hz frame at a time: the mic hears its
 * frame on the room's window clock, then the screen draws.
 */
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

const { HomeNoteRoom } = await import('./HomeNoteRoom')

function phase(): string | null {
  return screen.getByTestId('home-note-room').getAttribute('data-phase')
}

/** The home of the round on screen, from the band's last intro. */
function home(): number {
  const last = band.intros[band.intros.length - 1]
  if (last === undefined) throw new Error('No intro has played.')
  return last.home
}

/** Tap the mic and let it open; the first intro starts. */
async function startRun(): Promise<void> {
  fireEvent.click(screen.getByTestId('home-note-mic'))
  await settle()
}

/** Past the intro and the gate, the singer quiet: the singer's turn. */
function toTurn(): void {
  silent()
  run(INTRO_SECONDS * 1000 + 300)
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

describe('Home note', () => {
  beforeEach(() => {
    spoken.said = []
    spoken.hushed = 0
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'performance'],
    })
    setExerciseLevel('singer')
    fake.frames = []
    fake.acquireError = null
    fake.windows = 0
    fake.released = 0
    band.intros = []
    band.resolves = []
    band.replays = []
    band.stopped = 0
    recorded.calls = []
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

  it('opens at rest, on the dark stage, with Merc saying the task', () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    expect(phase()).toBe('intro')
    expect(screen.getByTestId('home-note-room').classList).toContain(
      'mp-dark-stage',
    )
    expect(screen.getByTestId('home-note-bubble').textContent).toMatch(/home/i)
    expect(screen.getByTestId('home-note-level')).toBeTruthy()
    expect(screen.getByTestId('home-note-mic').getAttribute('aria-label')).toBe(
      'Start: hear the band, then sing home',
    )
  })

  it('plays the intro, then hears the singer land home', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    expect(phase()).toBe('band')
    expect(band.intros).toHaveLength(1)
    // Singer: three chords, nobody singing home first.
    expect(band.intros[0].level).toBe('I IV V')
    // The mic waits through the intro.
    expect(screen.getByTestId('home-note-mic').dataset.state).toBe('wait')

    toTurn()
    expect(screen.getByTestId('home-note-mic').dataset.state).toBe('sing')
    expect(screen.getByTestId('home-note-chip').textContent).toBe('Your turn')

    // Home, an octave under: it still lands.
    singing(home() - 12)
    run(600)
    expect(phase()).toBe('landed')
    expect(band.resolves).toEqual([{ home: home(), withMerc: false }])
    expect(screen.getByTestId('home-note-chip').textContent).toMatch(/^Home: /)
  })

  it('hears nothing sung over the intro', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    // Home, sung before the band has stopped: not a landing.
    singing(home())
    run(1600)
    expect(phase()).toBe('band')
  })

  it('lands a voice that hummed along with the intro and carried on into the turn', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    singing(home())
    // Through the intro: heard, but never judged.
    run(INTRO_SECONDS * 1000)
    expect(phase()).toBe('band')
    // The turn opens on a voice already on home, and it lands.
    run(700)
    expect(phase()).toBe('landed')
  })

  it('misses a silent turn at its deadline, and Merc sings home', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    toTurn()
    // Singer's deadline: 8 s from the turn's start (2.7 s on the window).
    run(7800)
    expect(phase()).toBe('sing')
    run(200)
    expect(phase()).toBe('missed')
    expect(band.resolves).toEqual([{ home: home(), withMerc: true }])
    expect(screen.getByTestId('home-note-chip').textContent).toMatch(
      /^Home was /,
    )
  })

  it('goes on to the next key, then to the result, and keeps the run', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    for (let round = 0; round < HOME_NOTE_ROUNDS; round++) {
      toTurn()
      singing(home())
      run(600)
      expect(phase()).toBe('landed')
      silent()
      run(BETWEEN_ROUNDS_MS)
    }
    expect(phase()).toBe('result')
    expect(band.intros).toHaveLength(HOME_NOTE_ROUNDS)
    expect(screen.getByTestId('home-note-result').textContent).toContain(
      `${HOME_NOTE_ROUNDS} of ${HOME_NOTE_ROUNDS}`,
    )
    expect(recorded.calls).toHaveLength(1)
    expect(recorded.calls[0]).toMatchObject({
      type: 'home-note-lighthouse',
      score: 100,
    })
    expect(fake.released).toBeGreaterThan(0)
    expect(screen.getByTestId('home-note-again')).toBeTruthy()
    // Merc says the result aloud as the run ends, the mic closed.
    expect(spoken.said.at(-1)).toBe('all-home')
  })

  it('names no next key once the last one is found, in his line or on the mic', async () => {
    // The first line of a moment, then its other one, in turn.
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    const lines: (string | null)[] = []
    const names: (string | null)[] = []
    for (let round = 0; round < HOME_NOTE_ROUNDS; round++) {
      toTurn()
      // Past the time a landing is called quick.
      run(1500)
      singing(home())
      run(600)
      expect(phase()).toBe('landed')
      lines.push(screen.getByTestId('home-note-bubble').textContent)
      names.push(screen.getByTestId('home-note-mic').getAttribute('aria-label'))
      silent()
      run(BETWEEN_ROUNDS_MS)
    }
    expect(phase()).toBe('result')
    const home1 = "That's home. Hear the band settle on it."
    const home2 = 'You found it. Next key.'
    expect(lines).toEqual([home1, home2, home1, home2, home1, home1])
    const next = 'The next key is coming. Tap to stop'
    expect(names).toEqual([
      ...Array<string>(HOME_NOTE_ROUNDS - 1).fill(next),
      'Your result is coming. Tap to stop',
    ])
  })

  it('stops a run on the mic, keeping nothing', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    toTurn()
    fireEvent.click(screen.getByTestId('home-note-mic'))
    expect(phase()).toBe('intro')
    expect(band.stopped).toBeGreaterThan(0)
    expect(recorded.calls).toEqual([])
  })

  it('has Merc say his opening line aloud, quiet through a run and again after a stop', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    expect(spoken.said).toHaveLength(1)
    expect(['intro-feels', 'intro-karaoke']).toContain(spoken.said[0])
    const before = spoken.hushed
    await startRun()
    // Hushed on the tap, before the mic opens.
    expect(spoken.hushed).toBeGreaterThan(before)
    toTurn()
    expect(spoken.said).toHaveLength(1)
    fireEvent.click(screen.getByTestId('home-note-mic'))
    expect(spoken.said).toHaveLength(2)
    expect(spoken.said[1]).not.toBe(spoken.said[0])
  })

  it("says Learning's opening line aloud at Learning", () => {
    setExerciseLevel('learning')
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    expect(spoken.said).toEqual(['match-after'])
  })

  it('says nothing aloud when the singer leaves the app mid-run', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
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
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    expect(phase()).toBe('blocked')
    expect(screen.getByTestId('home-note-retry')).toBeTruthy()
  })

  it('offers the intro again once a round at Singer, and replays it', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    toTurn()
    fireEvent.click(screen.getByTestId('home-note-hear-again'))
    expect(phase()).toBe('band')
    expect(band.intros).toHaveLength(2)
    toTurn()
    expect(screen.queryByTestId('home-note-hear-again')).toBeNull()
  })

  it('lights a lamp under the chip as each chord plays, and puts them away for the turn', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    const lamps = (): string[] =>
      Array.from(
        screen.getByTestId('home-note-chords').querySelectorAll('[data-lamp]'),
        (lamp) => `${lamp.textContent ?? ''}:${lamp.getAttribute('data-lamp')}`,
      )
    // Singer's intro, before its first chord reaches the speaker.
    expect(lamps()).toEqual(['I:toCome', 'IV:toCome', 'V:toCome'])
    // The sound is scheduled 0.1 s ahead; each chord is 0.72 s.
    run(150)
    expect(lamps()).toEqual(['I:playing', 'IV:toCome', 'V:toCome'])
    run(720)
    expect(lamps()).toEqual(['I:played', 'IV:playing', 'V:toCome'])
    expect(
      screen.getByTestId('home-note-chords').getAttribute('aria-label'),
    ).toBe(
      "The band's chords: the one played, the four playing, the five to come",
    )
    // Past the last chord: all passed, while the band's tail dies away.
    run(1440)
    expect(lamps()).toEqual(['I:played', 'IV:played', 'V:played'])
    toTurn()
    expect(screen.queryByTestId('home-note-chords')).toBeNull()
  })

  it('shows each key as a lamp at the result, and plays one again from it', async () => {
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    for (let round = 0; round < HOME_NOTE_ROUNDS; round++) {
      toTurn()
      if (round === 1) {
        // The second key: a silent turn, missed at its deadline.
        run(8000)
        expect(phase()).toBe('missed')
      } else {
        singing(home())
        run(600)
        expect(phase()).toBe('landed')
      }
      silent()
      run(BETWEEN_ROUNDS_MS)
    }
    expect(phase()).toBe('result')
    const keys = screen.getAllByTestId('home-note-key')
    expect(keys).toHaveLength(HOME_NOTE_ROUNDS)
    expect(keys.map((key) => key.dataset.found)).toEqual([
      'true',
      'false',
      'true',
      'true',
      'true',
      'true',
    ])
    expect(keys[1].getAttribute('aria-label')).toMatch(
      /^Key 2, home [A-G]( sharp )?\d, missed\. Hear it again$/,
    )

    // Merc says the result aloud; the key's own sound hushes him.
    expect(spoken.said.at(-1)).toBe('most-home')
    const hushes = spoken.hushed
    // The missed key, from its lamp: its intro, then Merc singing home.
    fireEvent.click(keys[1])
    await settle()
    expect(spoken.hushed).toBeGreaterThan(hushes)
    expect(band.replays).toEqual([
      { home: band.intros[1].home, level: 'I IV V' },
    ])
    expect(screen.getAllByTestId('home-note-key')[1].dataset.playing).toBe(
      'true',
    )
    // Another lamp cuts the first short.
    const stopped = band.stopped
    fireEvent.click(screen.getAllByTestId('home-note-key')[3])
    await settle()
    expect(band.stopped).toBe(stopped + 1)
    expect(band.replays).toHaveLength(2)
    expect(
      screen.getAllByTestId('home-note-key').map((key) => key.dataset.playing),
    ).toEqual(['false', 'false', 'false', 'true', 'false', 'false'])
    // Once it has played, its lamp rests.
    run(KEY_AGAIN.endAt * 1000 + 50)
    expect(screen.getAllByTestId('home-note-key')[3].dataset.playing).toBe(
      'false',
    )
    // Nothing more is kept for it: the run was kept once, at its result.
    expect(recorded.calls).toHaveLength(1)
  })

  it('has Merc sing home after the chords at Learning', async () => {
    setExerciseLevel('learning')
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    await startRun()
    expect(band.intros[0].level).toBe('I IV V I')
  })

  it('stands Merc on the plate the picture shows, as the screen turns', () => {
    // An upright screen whose room is a little wider than tall: the
    // picture's media query says portrait, the room's own box does not.
    let sideways = false
    const turned: (() => void)[] = []
    vi.stubGlobal('matchMedia', (query: string) => ({
      media: query,
      get matches() {
        return query === LANDSCAPE_PLATE_MEDIA && sideways
      },
      addEventListener: (_type: string, listener: () => void) => {
        turned.push(listener)
      },
      removeEventListener: () => undefined,
    }))
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(700)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(680)
    render(() => <HomeNoteRoom onDone={() => undefined} />)
    const size = (): string =>
      (screen.getByTestId('home-note-merc').parentElement as HTMLElement).style
        .width
    const on = (landscape: boolean): string =>
      `${layoutHarbour(700, 680, MERC_FEET, landscape).merc.size.toFixed(1)}px`
    expect(on(false)).not.toBe(on(true))
    expect(size()).toBe(on(false))

    // The screen turns on its side: the landscape plate, and his place on it.
    sideways = true
    for (const listener of turned) listener()
    expect(size()).toBe(on(true))
  })

  describe('in the pseudo-language', () => {
    // Every word Home note writes itself comes through the language layer
    // (home-note.messages.ts, merc-lines.messages.ts, demo-cues.messages.ts),
    // and so does every word of the room kit it shows. What a
    // pseudo-language page still shows in plain English is the chords'
    // numerals on the band's lamps ("I", "IV", "V"), which are notation, as
    // note names are. Note names never change, and the sweep lets them
    // through. The level's note under the count draws the level as text of
    // its own, as the screen always has, so it is read as the one line it
    // is.
    const PSEUDO = /^⟦.*⟧$/su
    const left = (): string[] =>
      plainEnglishAcross(
        document.body,
        '[data-testid="home-note-result-level"]',
      )

    beforeEach(() => {
      setAppLocale('en-XA')
    })

    it("shows the room, the band's chords, a run key by key and its result in the layer's words", async () => {
      render(() => <HomeNoteRoom onDone={() => undefined} />)
      expect(left()).toEqual([])

      await startRun()
      expect(
        screen.getByTestId('home-note-chords').getAttribute('aria-label'),
      ).toMatch(PSEUDO)
      expect(left()).toEqual(['I', 'IV', 'V'])
      const during: string[] = []
      for (let round = 0; round < HOME_NOTE_ROUNDS; round++) {
        toTurn()
        during.push(...left())
        if (round === 1) {
          run(8000)
        } else {
          singing(home())
          run(600)
        }
        during.push(...left())
        silent()
        run(BETWEEN_ROUNDS_MS)
      }
      expect(during).toEqual([])
      expect(phase()).toBe('result')
      expect(screen.getByTestId('home-note-detail').textContent).toMatch(PSEUDO)
      expect(left()).toEqual([])

      fireEvent.click(screen.getAllByTestId('home-note-key')[1])
      await settle()
      expect(
        screen.getAllByTestId('home-note-key')[1].getAttribute('aria-label'),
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
        Object.values(HOME_LINES).flatMap((lines) =>
          lines.map((line) => [line.id, line.text]),
        )
      const shown = read()
      const english = withLocale('en', read)
      expect(shown.map(([id]) => id)).toEqual(english.map(([id]) => id))
      expect(shown.filter(([, text]) => !PSEUDO.test(text))).toEqual([])
      expect(
        createHomeLines(() => 0).line('missed', { note: 'F#3' }).text,
      ).toMatch(/^⟦[^⟧]*F#3[^⟧]*⟧$/su)
    })
  })
})
