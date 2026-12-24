// ============================================================
// StemMixer: a song sung with the microphone on comes to its end
// ============================================================
//
// The card scores the run at the delay its microphone turned out to have.
// Where the microphone heard the song from the speakers rather than a singer,
// or next to nothing, it says so instead and nothing counts as a score: not
// the account's record, not the page's, not the playlist's. The real
// controllers throughout, handed the frames no jsdom can sing.

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import type { ComponentProps } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StemMixerMicController, StemMixerMicDeps, } from '@/features/stem-mixer/useStemMixerMicController'
import type { HeardFrame } from '@/lib/heard-run'
import type { StageRun } from '@/lib/stage-run'
import { FROM_THE_SPEAKERS, HARDLY_SUNG, SUNG } from '@/lib/whole-run.fixture'

window.matchMedia = ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

const viewport = vi.hoisted(() => ({ phone: false }))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => viewport.phone,
  isPhoneStage: () => viewport.phone,
  isMobile: () => viewport.phone,
}))

vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockAudio: () => undefined,
  unlockForPlayback: (ensure: () => AudioContext | null) => ensure(),
}))
vi.mock('@/lib/pitch-pipeline', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  analyzeVocalSamples: async () => new Promise(() => undefined),
}))
vi.mock(
  '@/db/services/session-pitch-analysis-service',
  async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    loadPitchAnalysisFromDb: async () => null,
    savePitchAnalysisToDb: async () => undefined,
  }),
)

const activity = vi.hoisted(() => ({ record: vi.fn(async () => undefined) }))
vi.mock('@/db/services/user-activity-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  recordActivity: activity.record,
}))

// jsdom records nothing: a tape that takes whatever it is given, and a shelf
// that says what was put on it.
vi.mock('@/lib/voice-capture', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  createTakeRecorder: () => ({
    start: () => true,
    pause: async () => Promise.resolve(true),
    resume: async () => Promise.resolve(true),
    stop: async () => Promise.resolve(new Blob(['a verse'])),
    discard: () => undefined,
    dispose: () => undefined,
  }),
  inspectVoiceTake: async () =>
    Promise.resolve({ durationMs: 30_000, peaks: [] }),
}))
const shelf = vi.hoisted(() => ({
  put: vi.fn(async (_: { take: { score: { accuracyPct: number } } }) => ({
    ok: true,
  })),
}))
vi.mock('@/lib/domain/karaoke-voice-take', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  keepKaraokeVoiceTake: shelf.put,
}))

// The mixer's own mic controller, with a hand on it for the tests.
interface MicModule {
  useStemMixerMicController: (deps: StemMixerMicDeps) => StemMixerMicController
}
const held = vi.hoisted(() => ({ mic: null as unknown }))
vi.mock(
  '@/features/stem-mixer/useStemMixerMicController',
  async (importOriginal) => {
    const real = await importOriginal<MicModule>()
    return {
      ...real,
      useStemMixerMicController: (deps: StemMixerMicDeps) =>
        (held.mic = real.useStemMixerMicController(deps)),
    }
  },
)

const playlist = vi.hoisted(() => ({
  on: false,
  advance: vi.fn(),
  reportSongScore: vi.fn(),
}))
vi.mock('@/stores/karaoke-playlist-store', async (importOriginal) => {
  const song = {
    sessionId: 'run-end',
    songTitle: 'Consent',
    itemId: 'item',
    itemKind: 'session' as const,
  }
  return {
    ...(await importOriginal<Record<string, unknown>>()),
    isPlaylistActive: () => playlist.on,
    phase: () => (playlist.on ? 'playing' : 'idle'),
    queue: () => (playlist.on ? [song, { ...song, sessionId: 'next' }] : []),
    currentIndex: () => 0,
    currentSong: () => (playlist.on ? song : null),
    advance: playlist.advance,
    reportSongScore: playlist.reportSongScore,
  }
})

import { StemMixer } from '@/components/StemMixer'
import { resetNotifications } from '@/stores/notifications-store'
import { setKaraokeZen } from '@/stores/ui-store'

const SONG_SEC = 30
const clock = { sec: 0 }

/** The frames asked for, which the shared setup never draws. */
const frames = new Map<number, FrameRequestCallback>()
let asked = 0
const drawFrame = (): void => {
  const due = [...frames.values()]
  frames.clear()
  for (const draw of due) draw(performance.now())
}

/** The shared stand-in, with a song that plays for as long as the test says. */
class PlayingContext extends AudioContext {
  constructor() {
    super()
    Object.defineProperty(this, 'currentTime', { get: () => clock.sec })
  }
  override decodeAudioData = async (): Promise<AudioBuffer> =>
    Promise.resolve({
      duration: SONG_SEC,
      length: 512,
      numberOfChannels: 2,
      sampleRate: 44100,
      getChannelData: () => new Float32Array(512),
    } as unknown as AudioBuffer)
  override createBufferSource = (): AudioBufferSourceNode =>
    ({
      buffer: null,
      playbackRate: { value: 1 },
      onended: null,
      connect: () => undefined,
      disconnect: () => undefined,
      start: () => undefined,
      stop: () => undefined,
    }) as unknown as AudioBufferSourceNode
}

beforeEach(() => {
  viewport.phone = false
  playlist.on = false
  clock.sec = 0
  resetNotifications()
  localStorage.clear()
  setKaraokeZen(false)
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  vi.stubGlobal('AudioContext', PlayingContext)
  frames.clear()
  vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => {
    frames.set(++asked, draw)
    return asked
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    status: 200,
    body: null,
    headers: new Headers(),
    arrayBuffer: async () => new ArrayBuffer(64),
    json: async () => [],
  }))
})

afterEach(() => {
  cleanup()
  setKaraokeZen(false)
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const playing = (): boolean => screen.queryByLabelText(/^Pause/u) !== null
const card = (): HTMLElement =>
  screen.getByRole('dialog', { name: 'Karaoke score' })

const hear = (run: readonly HeardFrame[]): void => {
  const mic = held.mic as StemMixerMicController
  for (const { time, ref, mic: heard } of run)
    mic.pushComparison(time, ref, heard)
}

/** The song playing with its microphone on, and this heard in it. */
async function singing(
  run: readonly HeardFrame[],
  pageRun?: ComponentProps<typeof StemMixer>['run'],
) {
  const page = {
    onScoreCreated: vi.fn(),
    onScorecardViewed: vi.fn(),
    onScorecardClosed: vi.fn(),
    onStoppedUnscored: vi.fn(),
  }
  render(() => (
    <StemMixer
      stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
      sessionId="run-end"
      songTitle="Consent"
      autoPlay
      run={pageRun}
      {...page}
    />
  ))
  await waitFor(() => expect(playing()).toBe(true))
  const mic = held.mic as StemMixerMicController
  await mic.toggleMic()
  expect(mic.micActive()).toBe(true)
  hear(run)
  return page
}

const stop = (): boolean =>
  fireEvent.click(screen.getByRole('button', { name: 'Stop' }))

describe('a song sung to its end', () => {
  it('is scored at the delay of its microphone, everywhere the same', async () => {
    const page = await singing(SUNG)
    stop()

    expect(within(card()).getByText('S')).toBeInTheDocument()
    expect(card().textContent).toContain('100%')
    const score = expect.objectContaining({ accuracyPct: 100, grade: 'S' })
    expect(page.onScoreCreated).toHaveBeenCalledWith(score)
    expect(page.onScorecardViewed).toHaveBeenCalledWith(score)
    expect(activity.record).toHaveBeenCalledWith('karaoke_scored', {
      refId: 'run-end',
      meta: { accuracy: 100, grade: 'S' },
    })
  })
})

// One note in four is right, with a note in every rest: somebody far off, or
// the band alone.
describe("the artist's volume", () => {
  const FAR_OFF = SUNG.map((frame, i) => ({
    ...frame,
    mic: frame.mic === 0 ? 110 : frame.mic * (i % 128 < 96 ? 1.12 : 1),
  }))

  it('leaves whoever sings far off beside the artist their score', async () => {
    const page = await singing(FAR_OFF)
    stop()
    expect(page.onScoreCreated).toHaveBeenCalledOnce()
  })

  it.each<[string, () => boolean]>([
    [
      'muted',
      () => fireEvent.click(screen.getByRole('button', { name: 'Mute Vocal' })),
    ],
    [
      'turned down',
      () =>
        fireEvent.input(screen.getByRole('slider', { name: 'Vocal volume' }), {
          target: { value: '30' },
        }),
    ],
    [
      'left out by a solo',
      () =>
        fireEvent.click(
          screen.getByRole('button', { name: 'Solo Instrumental' }),
        ),
    ],
  ])('tells the band alone from a singer once it is %s', async (_, turn) => {
    const page = await singing([])
    turn()
    hear(FAR_OFF)
    stop()
    expect(card().textContent).toContain('No score this time')
    expect(page.onScoreCreated).not.toHaveBeenCalled()
  })
})

describe('a run whose first recording was kept', () => {
  /** The score of what was put on the shelf, in the order it was. */
  const kept = (): { accuracyPct: number }[] =>
    shelf.put.mock.calls.map(([{ take }]) => take.score)

  it('scores the next by what is on it, the song sung from its start again', async () => {
    setKaraokeZen(true)
    const given: { run?: StageRun } = {}
    const offKey = SUNG.map((frame) => ({ ...frame, mic: frame.mic * 1.08 }))
    const page = await singing(offKey, {
      open: () => false,
      mark: () => null,
      card: (run) => {
        given.run = run
        return null
      },
    })
    const run = given.run!
    run.hold()
    run.keepRecording()
    await waitFor(() => expect(run.recording()).toBe('saved'))
    expect(kept()[0].accuracyPct).toBeLessThan(5)

    run.playFrom(0)
    await waitFor(() => expect(run.recording()).toBe('recording'))
    hear(SUNG)
    clock.sec += SONG_SEC + 1
    drawFrame()
    fireEvent.click(
      await screen.findByRole('button', { name: 'Keep in Hear Yourself' }),
    )
    await waitFor(() => expect(kept()).toHaveLength(2))

    expect(kept()[1]).toMatchObject({ accuracyPct: 100, grade: 'S' })
    // The song's own score is of all of it.
    const [score] = page.onScoreCreated.mock.calls[0] as [
      { accuracyPct: number },
    ]
    expect(score.accuracyPct).toBeCloseTo(50, 0)
  })
})

describe.each([
  ['the song itself was heard', FROM_THE_SPEAKERS, /heard the song more/u],
  ['next to nothing was', HARDLY_SUNG, /very little singing/u],
] as const)('a run with no score, for %s', (_, run, why) => {
  it('says so on the card, and nothing counts as a score', async () => {
    const page = await singing(run)
    stop()

    expect(card().textContent).toContain('No score this time')
    expect(card()).toHaveAccessibleDescription(why)
    expect(page.onScoreCreated).not.toHaveBeenCalled()
    expect(page.onScorecardViewed).not.toHaveBeenCalled()
    expect(activity.record).not.toHaveBeenCalled()
  })

  it('holds the page like any score card, until it is closed', async () => {
    const page = await singing(run)
    stop()
    // The page hears of the card's closing, not of a run without one.
    expect(page.onStoppedUnscored).not.toHaveBeenCalled()
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' })
    expect(playing()).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(page.onScorecardClosed).toHaveBeenCalledOnce()
  })
})

describe('a playlist song that comes to its end', () => {
  beforeEach(() => {
    playlist.on = true
  })
  const end = async (run: readonly HeardFrame[]): Promise<void> => {
    await singing(run)
    clock.sec = SONG_SEC + 1
    drawFrame()
    expect(playing()).toBe(false)
  }

  it('waits on the mixer for the card, and goes on with no score', async () => {
    await end(FROM_THE_SPEAKERS)
    expect(card().textContent).toContain('No score this time')
    expect(playlist.advance).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(playlist.reportSongScore).toHaveBeenCalledExactlyOnceWith(null)
    expect(playlist.advance).toHaveBeenCalledOnce()
  })

  it.each([
    ['its own score', SUNG, expect.objectContaining({ accuracyPct: 100 })],
    ['no score of the song', FROM_THE_SPEAKERS, null],
  ])(
    'goes straight on from the phone stage, with %s',
    async (_, run, score) => {
      viewport.phone = true
      await end(run)
      expect(playlist.reportSongScore).toHaveBeenCalledExactlyOnceWith(score)
      expect(playlist.advance).toHaveBeenCalledOnce()
      expect(screen.queryByText('No score this time')).toBeNull()
    },
  )
})
