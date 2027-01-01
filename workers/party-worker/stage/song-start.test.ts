import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TvStageState } from '@/lib/tv-stage/model'
import { applyTvStageMessage, EMPTY_TV_STAGE, tvStagePosition, } from '@/lib/tv-stage/model'
import { pauseScreenOf } from '@/lib/tv-stage/pause-screen'
import type { TvStageMessage } from '@/lib/tv-stage/protocol'
import type { TvOriginal } from '../client/tv-original'
import { STALL_MS } from '../client/tv-player'
import { createSongPlayer } from '../client/tv-song'
import type { PublicItem } from '../src/protocol'

/** What the player asks of the page's audio element. */
const audio = {
  src: '',
  currentTime: 0,
  duration: 200,
  paused: true,
  ended: false,
  readyState: 0,
  error: null,
  refuses: false,
  /** Refuses the sound, and says it isn't paused all the same. */
  isOdd: false,
  heard: {} as Record<string, () => void>,
  addEventListener(name: string, on: () => void) {
    this.heard[name] = on
  },
  play() {
    this.paused = this.refuses && !this.isOdd
    if (this.refuses)
      return Promise.reject(
        Object.assign(new Error(), { name: 'NotAllowedError' }),
      )
    return Promise.resolve()
  },
  pause() {
    this.paused = true
  },
  load() {},
  removeAttribute() {},
}

vi.mock('../client/common', () => ({
  byId: () => audio,
  loadScript: () => Promise.resolve(),
}))

/** What the party's stage tells the app's, which draws nothing here. */
let state: TvStageState = EMPTY_TV_STAGE
vi.mock('@/lib/tv-stage/stage-loop', () => ({
  startTvStageLoop: () => ({
    state: () => state,
    receive: (message: TvStageMessage) => {
      state = applyTvStageMessage(state, message)
    },
  }),
}))

const judged = vi.hoisted(() => vi.fn())
vi.mock('./voice-judge', () => ({
  createVoiceJudge: () => ({
    pass: () => undefined,
    hear: judged,
    takeTrail: () => [],
    score: () => null,
    summary: () => ({
      passed: 0,
      counted: 0,
      hit: 0,
      originalSec: 0,
      lag: 0,
      heard: false,
      uncounted: 0,
      uncountedByOriginal: 0,
    }),
  }),
  unscoredReason: () => null,
  voiceEndLine: () => '',
}))

const SONG = {
  v: 1,
  kind: 'song',
  title: 'Made up song',
  duration: 200,
  notes: [],
  lyrics: [],
}

const item = {
  id: 'one',
  guestId: 'marta',
  guestName: 'Marta',
  media: { kind: 'example', id: 'made-up' },
} as unknown as PublicItem

const events = {
  onReady: vi.fn(),
  onPlaying: vi.fn(),
  onPaused: vi.fn(),
  onEnded: vi.fn(),
  onRefused: vi.fn(),
  onFailed: vi.fn(),
  onNote: vi.fn(),
}

/** The original singer, whose own tests are in client/tv-original.test.ts. */
const original = {
  load: vi.fn(),
  tick: vi.fn(),
  stop: vi.fn(),
  isToBlame: vi.fn(() => false),
  isHeard: vi.fn(() => false),
  describe: () => '',
} as unknown as TvOriginal

/** What the TV says to the room. */
const send = vi.fn()

/** The stage draws between two of the player's frames, too. */
const BETWEEN_MS = 30

/** The paused screen's kind at every look within `ms`, a look every 50 ms. */
async function screensIn(ms: number, each: () => void = () => undefined) {
  const seen = new Set<string>()
  for (let gone = 0; gone < ms; gone += 50) {
    each()
    await vi.advanceTimersByTimeAsync(50)
    seen.add(pauseScreenOf(state, Date.now() + BETWEEN_MS)?.kind ?? 'none')
  }
  return [...seen]
}

/** The song sounds and moves on, 50 ms at a time. */
const sounds = () => {
  audio.readyState = 4
  audio.currentTime += 0.05
}

async function loaded() {
  const player = createSongPlayer(
    events,
    {} as never,
    original,
    () => undefined,
    send,
  )
  player.prepare(item)
  await vi.advanceTimersByTimeAsync(0)
  player.load(item)
  return player
}

beforeEach(async () => {
  vi.useFakeTimers({ now: 1_000_000 })
  vi.stubGlobal('window', {
    ...globalThis,
    getComputedStyle: () => ({ fontFamily: 'sans-serif' }),
  })
  vi.stubGlobal('document', { fonts: { load: async () => [] } })
  state = EMPTY_TV_STAGE
  judged.mockClear()
  vi.resetModules()
  await import('./stage')
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => SONG }))
  Object.assign(audio, {
    currentTime: 0,
    paused: true,
    readyState: 0,
    refuses: false,
    isOdd: false,
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('a song that nobody sings in', () => {
  it('is told to the room, once more when asked, and only while it is up', async () => {
    send.mockClear()
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      json: async () => ({ ...SONG, notes: [], noVocals: true }),
    }))
    const player = await loaded()
    const said = { t: 'noVocals', itemId: item.id }
    expect(send.mock.calls).toEqual([[said]])
    player.tellAgain()
    expect(send.mock.calls).toEqual([[said], [said]])
    player.stop()
    player.tellAgain()
    expect(send).toHaveBeenCalledTimes(2)
  })

  it('is nothing the TV says of any other song', async () => {
    send.mockClear()
    ;(await loaded()).tellAgain()
    expect(send).not.toHaveBeenCalled()
  })
})

describe('a song that was told to play', () => {
  it('shows no paused screen while its sound is on the way', async () => {
    await loaded()
    expect(await screensIn(1500)).toEqual(['none'])
    // The lane stands where the song is, however long that takes.
    expect(tvStagePosition(state, Date.now() + BETWEEN_MS)).toBeCloseTo(0, 3)
    expect(await screensIn(1000, sounds)).toEqual(['none'])
    expect(tvStagePosition(state, Date.now())).toBeGreaterThan(0.8)
  })

  it('shows none when the sound stops to load right after', async () => {
    await loaded()
    await screensIn(300, sounds)
    audio.readyState = 2
    expect(await screensIn(800)).toEqual(['none'])
  })

  it.each([false, true])(
    'asks for a press where the browser refused the sound (an odd one: %s)',
    async (isOdd) => {
      Object.assign(audio, { refuses: true, isOdd })
      await loaded()
      expect(await screensIn(500)).toEqual(['ready'])
      expect(events.onRefused).toHaveBeenCalled()
    },
  )

  it('asks for a press once it is stuck', async () => {
    await loaded()
    expect(await screensIn(STALL_MS - 100)).toEqual(['none'])
    await screensIn(500)
    expect(await screensIn(500)).toEqual(['ready'])
  })

  it('goes on without a paused screen where a TV’s own key starts it', async () => {
    audio.refuses = true
    await loaded()
    await screensIn(500)
    audio.paused = false
    await screensIn(300, sounds)
    expect(await screensIn(500, sounds)).toEqual(['none'])
  })

  it('has its singer judged only while it sounds', async () => {
    const player = await loaded()
    await screensIn(500, () => player.hear(Date.now(), 60))
    expect(judged).not.toHaveBeenCalled()
    await screensIn(500, () => {
      sounds()
      player.hear(Date.now(), 60)
    })
    expect(judged).toHaveBeenCalled()
  })

  it('says so when somebody pauses it, and not when it goes on', async () => {
    const player = await loaded()
    await screensIn(1000, sounds)
    player.pause()
    await screensIn(300)
    expect(await screensIn(500)).toEqual(['paused'])
    player.play()
    await screensIn(300, sounds)
    expect(await screensIn(500, sounds)).toEqual(['none'])
  })
})
