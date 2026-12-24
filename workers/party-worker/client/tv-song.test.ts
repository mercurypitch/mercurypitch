import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Media, PublicItem } from '../src/protocol'
import type { SongReceiver } from './tv-receiver'
import { createSongPlayer } from './tv-song'

vi.mock('./common', () => ({
  byId: (id: string) => (id === 'song-audio' ? audio : {}),
  loadScript: async () => undefined,
}))

/** The TV's one audio element: a new source takes a while to load, and it
 * starts from the beginning unless someone says otherwise. */
class FakeAudio extends EventTarget {
  static loadMs = 400
  paused = true
  ended = false
  readyState = 0
  duration = 200
  error = null
  private from = 0
  private since = 0
  private source = ''
  private timer = 0

  get src(): string {
    return this.source
  }
  set src(url: string) {
    this.source = url
    this.load()
    this.timer = window.setTimeout(() => {
      this.readyState = 4
      this.since = Date.now()
      this.say('loadedmetadata')
      if (!this.paused) this.say('playing')
    }, FakeAudio.loadMs)
  }
  get currentTime(): number {
    const ran =
      this.paused || this.readyState === 0 ? 0 : Date.now() - this.since
    return this.from + ran / 1000
  }
  set currentTime(at: number) {
    this.from = at
    this.since = Date.now()
  }
  load(): void {
    window.clearTimeout(this.timer)
    this.readyState = 0
    this.paused = true
    this.from = 0
  }
  removeAttribute(): void {
    this.source = ''
  }
  async play(): Promise<void> {
    this.paused = false
    this.since = Date.now()
    if (this.readyState > 0) this.say('playing')
  }
  pause(): void {
    if (this.paused) return
    this.from = this.currentTime
    this.paused = true
    this.say('pause')
  }
  say(what: string): void {
    queueMicrotask(() => this.dispatchEvent(new Event(what)))
  }
}

let audio = new FakeAudio()

const OWN: Media = { kind: 'phone', id: 'sha-of-a-song' }
const inKey = (key: number): Media => ({
  kind: 'phone',
  id: `${OWN.id}.key${key}`,
})

const item = (media: Media): PublicItem => ({
  id: 'i1',
  media,
  title: 'A song',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
})

async function setUp(first: Media = OWN) {
  const events = {
    onReady: vi.fn(),
    onPlaying: vi.fn(),
    onPaused: vi.fn(),
    onEnded: vi.fn(),
    onRefused: vi.fn(),
    onFailed: vi.fn(),
    onNote: vi.fn(),
  }
  const stage = {
    song: vi.fn(() => true),
    move: vi.fn((_message: unknown, _semitones: number) => true),
    frame: vi.fn((_position: number, _playing: boolean) => undefined),
    hear: vi.fn(),
    listen: vi.fn(),
    score: () => 80,
    print: () => ({ points: [], faces: [] }),
    idle: vi.fn(),
    describe: () => '',
  }
  vi.stubGlobal('PartyStage', { start: async () => stage })
  const receiver = {
    song: (id: string) => ({ stage: `stage of ${id}`, audio: new Blob([id]) }),
  } as unknown as SongReceiver
  const player = createSongPlayer(events, receiver, () => undefined)
  player.prepare(item(first))
  await vi.advanceTimersByTimeAsync(0)
  player.load(item(first))
  await vi.advanceTimersByTimeAsync(FakeAudio.loadMs)
  /** Where the stage was last told the song is, and whether it plays. */
  const shown = () => stage.frame.mock.lastCall ?? [0, false]
  return { player, stage, events, shown }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('fetch', async () => Response.json('stage from the web'))
  audio = new FakeAudio()
  let urls = 0
  vi.stubGlobal('URL', {
    createObjectURL: () => `blob:${(urls += 1)}`,
    revokeObjectURL: vi.fn(),
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a song that changes its key while it plays', () => {
  it('goes on in time, and says no more than that it plays', async () => {
    const { player, stage, events, shown } = await setUp()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(shown()[0]).toBeCloseTo(20, 0)
    const paused = events.onPaused.mock.calls.length

    player.follow(item(inKey(-2)))
    expect(stage.move).toHaveBeenCalledWith(`stage of ${OWN.id}.key-2`, -2)
    expect(player.isPaused()).toBe(false)
    // Everybody sings on, so the lane doesn't stop or jump.
    let before = shown()[0]
    for (let ms = 0; ms < 1000; ms += 50) {
      await vi.advanceTimersByTimeAsync(50)
      const [position, plays] = shown()
      expect(position - before).toBeGreaterThan(0)
      expect(position - before).toBeLessThan(0.12)
      expect(plays).toBe(true)
      before = position
    }
    expect(audio.currentTime).toBeCloseTo(21, 1)
    expect(events.onPaused.mock.calls.length).toBe(paused)
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1)
    // The same word again changes nothing.
    player.follow(item(inKey(-2)))
    expect(stage.move).toHaveBeenCalledTimes(1)
    player.follow(item(OWN))
    expect(stage.move).toHaveBeenLastCalledWith(`stage of ${OWN.id}`, 2)
  })

  it('stays paused where it was, until somebody lets it go on', async () => {
    const { player, shown } = await setUp()
    await vi.advanceTimersByTimeAsync(20_000)
    player.pause()
    player.follow(item(inKey(3)))
    await vi.advanceTimersByTimeAsync(5000)
    expect(player.isPaused()).toBe(true)
    expect(shown()).toEqual([20, false])
    player.play()
    await vi.advanceTimersByTimeAsync(1000)
    expect(audio.currentTime).toBeCloseTo(21, 1)
  })

  it('can be paused and go on while the new sound is on its way', async () => {
    for (const wait of [100, FakeAudio.loadMs + 1]) {
      audio = new FakeAudio()
      const { player } = await setUp()
      await vi.advanceTimersByTimeAsync(20_000)
      player.follow(item(inKey(3)))
      await vi.advanceTimersByTimeAsync(wait)
      player.pause()
      await vi.advanceTimersByTimeAsync(3000)
      expect(player.isPaused()).toBe(true)
      expect(audio.currentTime).toBeCloseTo(20 + wait / 1000, 1)
      player.play()
      await vi.advanceTimersByTimeAsync(1000)
      expect(player.isPaused()).toBe(false)
      expect(audio.currentTime).toBeCloseTo(21 + wait / 1000, 1)
      player.stop()
    }
  })

  it('changes again before the first change is through', async () => {
    const { player, stage } = await setUp()
    await vi.advanceTimersByTimeAsync(20_000)
    player.follow(item(inKey(-1)))
    await vi.advanceTimersByTimeAsync(200)
    player.follow(item(inKey(-2)))
    expect(stage.move).toHaveBeenLastCalledWith(expect.anything(), -1)
    await vi.advanceTimersByTimeAsync(800)
    expect(audio.currentTime).toBeCloseTo(21, 1)
  })

  it('waits for the notes of a song from the web', async () => {
    const example: Media = { kind: 'example', id: 'josephine' }
    const lower: Media = { kind: 'phone', id: 'josephine.key-4' }
    const { player, stage } = await setUp(lower)
    await vi.advanceTimersByTimeAsync(20_000)
    player.follow(item(example))
    expect(stage.move).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1000)
    expect(stage.move).toHaveBeenCalledWith('stage from the web', 4)
    expect(audio.src).toContain('josephine/instrumental')
    expect(audio.currentTime).toBeCloseTo(21, 1)
  })

  it('stays as it is right before its end', async () => {
    const { player, stage } = await setUp()
    audio.currentTime = 196
    player.follow(item(inKey(-2)))
    expect(stage.move).not.toHaveBeenCalled()
    expect(audio.currentTime).toBe(196)
  })

  it('asks for a press when the browser won’t go on by itself', async () => {
    const { player, events } = await setUp()
    await vi.advanceTimersByTimeAsync(20_000)
    const play = audio.play.bind(audio)
    audio.play = async () => {
      throw Object.assign(new Error('no'), { name: 'NotAllowedError' })
    }
    player.follow(item(inKey(-2)))
    await vi.advanceTimersByTimeAsync(1000)
    expect(events.onRefused).toHaveBeenCalledTimes(1)
    expect(player.isStuck()).toBe(true)
    audio.play = play
    player.play()
    await vi.advanceTimersByTimeAsync(1000)
    expect(player.isStuck()).toBe(false)
    expect(audio.currentTime).toBeCloseTo(21.4, 1)
  })

  it('leaves nothing behind for the next song', async () => {
    const { player, shown } = await setUp()
    await vi.advanceTimersByTimeAsync(20_000)
    player.follow(item(inKey(-2)))
    player.stop()
    expect(player.isPaused()).toBe(false)
    player.load(item(inKey(5)))
    await vi.advanceTimersByTimeAsync(1400)
    expect(shown()[0]).toBeCloseTo(1, 1)
  })
})
