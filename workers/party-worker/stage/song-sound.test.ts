// Tests client/song-sound.ts. It stands here because it reads a sound file with Node,
// which the TV's own code must not know.
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SongSound } from '../client/song-sound'
import { createSongSound } from '../client/song-sound'

/** The page's one audio element, as far as this file asks it anything. */
class FakeAudio extends EventTarget {
  src = ''
  paused = true
  ended = false
  currentTime = 0
  duration = 0
  readyState = 0
  error: { code: number; message: string } | null = null
  buffered = { length: 0 }
  play(): Promise<void> {
    this.paused = false
    return Promise.resolve()
  }
  pause(): void {
    this.paused = true
  }
  load(): void {
    this.error = null
    this.readyState = 0
  }
  removeAttribute(): void {
    this.src = ''
  }
  canPlayType(): string {
    return 'probably'
  }
  /** What the browser does when it can't play something. */
  refuse(code = 4): void {
    this.error = { code, message: 'Format error' }
    this.dispatchEvent(new Event('error'))
  }
  sound(): void {
    this.readyState = 4
    this.dispatchEvent(new Event('playing'))
  }
}

class FakeSource extends EventTarget {
  static takes = true
  static isTypeSupported = () => FakeSource.takes
  readyState = 'closed'
}

const PIECE_SEC = 3
class FakeContext {
  static decodes = true
  state = 'running'
  currentTime = 0
  destination = {}
  resume = vi.fn(() => Promise.resolve())
  suspend = vi.fn(() => Promise.resolve())
  close = vi.fn(() => Promise.resolve())
  constructor() {
    contexts.push(this)
  }
  createGain() {
    return { connect: vi.fn(), gain: { value: 1 } }
  }
  createBufferSource() {
    return { connect: vi.fn(), disconnect: vi.fn(), start: vi.fn() }
  }
  decodeAudioData(
    _bytes: ArrayBuffer,
    done: (buffer: { duration: number }) => void,
    failed: (error: Error) => void,
  ): void {
    if (FakeContext.decodes) done({ duration: PIECE_SEC })
    else failed(new Error('no decoder'))
  }
}
let contexts: FakeContext[] = []

const tone = readFileSync(new URL('../public/party/tone.m4a', import.meta.url))
const song = () => new Blob([new Uint8Array(tone)], { type: 'audio/mp4' })

describe('createSongSound', () => {
  let audio: FakeAudio
  let sound: SongSound
  let notes: string[]
  const heard = {
    onPlaying: vi.fn(),
    onPaused: vi.fn(),
    onEnded: vi.fn(),
    onRefused: vi.fn(),
    onFailed: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    contexts = []
    FakeSource.takes = true
    FakeContext.decodes = true
    audio = new FakeAudio()
    vi.stubGlobal('document', { getElementById: () => audio })
    vi.stubGlobal('AudioContext', FakeContext)
    vi.stubGlobal('window', globalThis)
    vi.stubGlobal('MediaSource', FakeSource)
    let urls = 0
    vi.spyOn(URL, 'createObjectURL').mockImplementation((thing) => {
      urls += 1
      return `blob:${thing instanceof FakeSource ? 'stream' : 'file'}-${urls}`
    })
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined)
    notes = []
    sound = createSongSound({ ...heard, onNote: (line) => notes.push(line) })
  })

  afterEach(() => {
    sound.stop()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('plays a phone’s song as a file where the TV can', () => {
    sound.load(song())
    expect(audio.src).toMatch(/^blob:file/)
    audio.sound()

    expect(heard.onPlaying).toHaveBeenCalledTimes(1)
    expect(sound.isOn()).toBe(true)
    expect(heard.onFailed).not.toHaveBeenCalled()
  })

  it('plays it as a stream when the TV refuses the file, and the next one at once', async () => {
    sound.load(song())
    audio.refuse()
    await vi.waitFor(() => expect(audio.src).toMatch(/^blob:stream/))
    audio.sound()
    expect(heard.onPlaying).toHaveBeenCalledTimes(1)
    expect(notes[0]).toContain('error 4 Format error')

    sound.load(song())
    await vi.waitFor(() => expect(audio.src).toMatch(/^blob:stream/))
    expect(heard.onFailed).not.toHaveBeenCalled()
  })

  it('decodes it in the page when the TV takes no stream either', async () => {
    FakeSource.takes = false
    sound.load(song())
    audio.refuse()
    await vi.waitFor(() => expect(contexts).toHaveLength(1))
    contexts[0].currentTime = 1
    await vi.waitFor(() => expect(heard.onPlaying).toHaveBeenCalled())
    expect(sound.position()).toBeGreaterThan(0.5)
    expect(sound.isRunning()).toBe(true)

    sound.pause()
    expect(contexts[0].suspend).toHaveBeenCalled()
    expect(sound.isPaused()).toBe(true)
    sound.play()
    contexts[0].currentTime = 10
    await vi.waitFor(() => expect(heard.onEnded).toHaveBeenCalledTimes(1))
    expect(sound.isPaused()).toBe(false)
  })

  it('gives up with the first error when no way is left', async () => {
    FakeSource.takes = false
    FakeContext.decodes = false
    sound.load(song())
    audio.refuse(4)
    await vi.waitFor(() => expect(heard.onFailed).toHaveBeenCalledWith(4))

    expect(heard.onFailed).toHaveBeenCalledTimes(1)
    expect(notes.filter((line) => line.startsWith('no sound'))).toHaveLength(3)
    expect(notes.at(-1)).toMatch(/^browser: /)
  })

  it('goes on from a stream that never makes a sound', async () => {
    vi.useFakeTimers()
    sound.load(song())
    audio.refuse()
    await vi.waitFor(() => expect(audio.src).toMatch(/^blob:stream/))
    await vi.advanceTimersByTimeAsync(6000)
    await vi.waitFor(() => expect(contexts).toHaveLength(1))
    expect(notes.join('\n')).toContain('no sound (stream')
  })

  it('holds a paused song through the change of ways', async () => {
    sound.load(song())
    sound.pause()
    audio.refuse()
    await vi.waitFor(() => expect(audio.src).toMatch(/^blob:stream/))
    expect(audio.paused).toBe(true)
    expect(sound.isPaused()).toBe(true)
    sound.play()
    expect(audio.paused).toBe(false)
  })

  it('holds it too when the page has to decode it', async () => {
    FakeSource.takes = false
    sound.load(song())
    sound.pause()
    audio.refuse()
    await vi.waitFor(() => expect(contexts).toHaveLength(1))
    contexts[0].currentTime = 1
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(contexts[0].suspend).toHaveBeenCalled()
    expect(sound.isRunning()).toBe(false)
    expect(heard.onPlaying).not.toHaveBeenCalled()

    sound.play()
    await vi.waitFor(() => expect(heard.onPlaying).toHaveBeenCalledTimes(1))
  })

  it('isn’t paused any more when the browser itself goes on', () => {
    sound.load(song())
    audio.sound()
    sound.pause()
    expect(sound.isPaused()).toBe(true)
    // A media key, say: the page never asked for it.
    void audio.play()
    expect(sound.isPaused()).toBe(false)
  })

  it('doesn’t start a song again that broke off in the middle', () => {
    sound.load(song())
    audio.sound()
    audio.refuse(3)
    expect(heard.onFailed).toHaveBeenCalledWith(3)
  })

  it('has one way for a song from the web', () => {
    sound.load('https://example.test/song.m4a')
    expect(audio.src).toBe('https://example.test/song.m4a')
    audio.refuse(2)
    expect(heard.onFailed).toHaveBeenCalledWith(2)
  })
})
