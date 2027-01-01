// ============================================================
// Own song clock: the time it names, and the small mark it writes
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'

const [sessions, setSessions] = createSignal<UvrSession[]>([])
const [model, setModel] = createSignal<'unloaded' | 'loading' | 'ready'>(
  'unloaded',
)
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getAllUvrSessionsReactive: () => sessions(),
  uvrModelStatus: () => model(),
}))
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: () => Promise.resolve(190),
}))
vi.mock('./funnel', () => ({ trackKaraoke: () => {} }))
/** A splitter that takes the song and is never done. */
const splitter = vi.hoisted(() => ({
  prepareUvrSong: vi.fn(
    (_file: File, options: { onSessionCreated: (id: string) => void }) => {
      options.onSessionCreated('song-1')
      return new Promise(() => {})
    },
  ),
}))
vi.mock('@/lib/uvr-song-preparation', () => splitter)

import { setUvrModelLoad } from '@/stores/uvr-model-load'
import { minutesAtStake, runOwnSongClock, workMore, workPercent, workState, } from './own-song-clock'
import { ownSongMark } from './own-song-mark'
import { bringSong, cancelUpload } from './own-song-upload'

const MINUTE = 60_000
const song = (over: Partial<UvrSession> = {}): UvrSession => ({
  sessionId: 'song-1',
  status: 'processing',
  progress: 0,
  processingMode: 'local',
  createdAt: 1,
  originalFile: { name: 'Night Tram.mp3', size: 1, mimeType: 'audio/mpeg' },
  ...over,
})
/** Picks a song that is then split on this device. */
const begin = async (): Promise<void> => {
  void bringSong(new File(['x'], 'Night Tram.mp3'), () => {})
  while (splitter.prepareUvrSong.mock.calls.length === 0)
    await new Promise((done) => setTimeout(done, 1))
  setSessions([song()])
}
let stop: () => void = () => {}
const run = (): void => {
  stop = createRoot((dispose) => {
    runOwnSongClock()
    return dispose
  })
}

beforeEach(() => {
  // The real setTimeout stays: the splitter's code is loaded as it is needed.
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
  vi.setSystemTime(new Date('2027-01-01T12:00:00Z'))
})
afterEach(async () => {
  await cancelUpload()
  stop()
  setSessions([])
  setModel('unloaded')
  setUvrModelLoad(null)
  vi.useRealTimers()
  vi.clearAllMocks()
})

describe('the time a song still needs', () => {
  it("is the device's own pace, without the minutes the model took to load", async () => {
    run()
    await begin()
    expect(workState()).toBe('About 6 to 23 minutes')
    setModel('loading')
    setUvrModelLoad(0.5)
    expect(workState()).toMatch(/^Loading 70\sMB first$/u)
    expect(workMore()).toBe(
      'Then the voice comes out of the music: about 6 to 23 minutes. Keep this page open.',
    )

    vi.advanceTimersByTime(3 * MINUTE)
    setUvrModelLoad(null)
    setModel('ready')
    expect(workMore()).toBe(
      'Taking the voice out of the music. Keep this page open.',
    )
    vi.advanceTimersByTime(MINUTE)
    setSessions([song({ progress: 20 })])
    // A fifth took a minute: four more, whatever the load took.
    expect(workState()).toBe('About 4 minutes left')
    expect(ownSongMark()).toEqual({
      short: '4 min',
      label: 'Night Tram.mp3: About 4 minutes left. Show it.',
      percent: 28,
    })
  })

  it('has one bar for the download and the song, which never goes back', async () => {
    run()
    await begin()
    const seen = [workPercent()]
    setModel('loading')
    for (const load of [0, 0.5, 1]) {
      setUvrModelLoad(load)
      seen.push(workPercent())
    }
    setUvrModelLoad(null)
    setModel('ready')
    seen.push(workPercent())
    for (const progress of [4, 50, 100]) {
      setSessions([song({ progress })])
      seen.push(workPercent())
    }
    expect(seen).toEqual([0, 0, 5, 10, 10, 13.6, 55, 100])
  })

  it('leaves the whole bar to the song when nothing had to load', async () => {
    run()
    await begin()
    setModel('ready')
    setSessions([song({ progress: 20 })])
    expect(workPercent()).toBe(20)
  })

  it('runs down between two parts', async () => {
    run()
    await begin()
    setModel('ready')
    vi.advanceTimersByTime(MINUTE)
    setSessions([song({ progress: 20 })])
    vi.advanceTimersByTime(2 * MINUTE)
    expect(workState()).toBe('About 2 minutes left')
  })

  it('is not named for a song on our servers, which says how far it is', () => {
    run()
    setSessions([
      song({ processingMode: 'server', apiSessionId: 'job', progress: 40 }),
    ])
    expect(workState()).toMatch(/^40\s?% done$/u)
  })
})

describe('what goes with the song in work', () => {
  it('has no mark once it is done, or for somebody who has songs', async () => {
    run()
    await begin()
    setSessions([song({ progress: 20 })])
    expect(ownSongMark()?.percent).toBe(20)
    setSessions([
      song({ progress: 20 }),
      song({ sessionId: 'song-0', status: 'completed' }),
    ])
    expect(ownSongMark()).toBeNull()
    await cancelUpload()
    setSessions([])
    expect(ownSongMark()).toBeNull()
  })

  it('counts the whole minutes that Cancel would throw away', async () => {
    run()
    expect(minutesAtStake()).toBe(0)
    await begin()
    vi.advanceTimersByTime(0.9 * MINUTE)
    expect(minutesAtStake()).toBe(0)
    vi.advanceTimersByTime(2 * MINUTE)
    expect(minutesAtStake()).toBe(2)
  })
})
