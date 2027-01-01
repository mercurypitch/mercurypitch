import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PARTS } from './song'
import type { SoundState } from './song-sound'
import { createSongSound, findMark } from './song-sound'

// The sound is played on a clock that is not there: what is held here is that
// nothing is fetched early, that the parts start together, and that leaving
// leaves nothing running.

class FakeParam {
  value = 1
  readonly calls: Array<[name: string, ...rest: number[]]> = []
  private note(name: string, rest: number[]): void {
    this.calls.push([name, ...rest])
  }
  setValueAtTime(...rest: number[]): void {
    this.note('set', rest)
  }
  exponentialRampToValueAtTime(...rest: number[]): void {
    this.note('ramp', rest)
  }
  setTargetAtTime(...rest: number[]): void {
    this.note('target', rest)
  }
  cancelScheduledValues(...rest: number[]): void {
    this.note('cancel', rest)
  }
}

class FakeNode {
  readonly gain = new FakeParam()
  readonly threshold = new FakeParam()
  readonly ratio = new FakeParam()
  readonly attack = new FakeParam()
  readonly release = new FakeParam()
  readonly playbackRate = new FakeParam()
  buffer: unknown = null
  loop = false
  loopStart = 0
  loopEnd = 0
  onended: (() => void) | null = null
  readonly start = vi.fn()
  readonly stop = vi.fn()
  readonly connect = vi.fn()
  readonly disconnect = vi.fn()
}

const RATE = 44_100
const clocks: FakeClock[] = []

class FakeClock extends EventTarget {
  currentTime = 1
  outputLatency = 0
  baseLatency = 0
  state: AudioContextState = 'running'
  readonly destination = new FakeNode()
  readonly gains: FakeNode[] = []
  readonly sources: FakeNode[] = []
  constructor() {
    super()
    clocks.push(this)
  }
  createDynamicsCompressor = () => new FakeNode()
  createGain = () => {
    const node = new FakeNode()
    this.gains.push(node)
    return node
  }
  createBufferSource = () => {
    const node = new FakeNode()
    this.sources.push(node)
    return node
  }
  decodeAudioData = async () => {
    const samples = new Float32Array(RATE)
    samples[Math.round(0.05 * RATE)] = 0.9
    return { getChannelData: () => samples, sampleRate: RATE }
  }
  resume = vi.fn(async () => undefined)
  suspend = vi.fn(async () => {
    this.state = 'suspended'
  })
  close = vi.fn(async () => {
    this.state = 'closed'
  })
}

vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockForPlayback: (ensure: () => unknown) => ensure(),
}))

const here = async () => ({
  ok: true,
  status: 200,
  arrayBuffer: async () => new ArrayBuffer(8),
})
const fetched = vi.fn(here)

beforeEach(() => {
  vi.useFakeTimers()
  clocks.length = 0
  fetched.mockReset().mockImplementation(here)
  vi.stubGlobal('AudioContext', FakeClock)
  vi.stubGlobal('fetch', fetched)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const settle = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(20)
}

async function playing() {
  const sound = createSongSound()
  sound.setLevels({ piano: 0.8 })
  sound.start()
  await settle()
  return { sound, clock: clocks[0] }
}

describe('the sound of One song', () => {
  it('fetches nothing until it is asked to, and everything once', async () => {
    const sound = createSongSound()
    await settle()
    expect(fetched).not.toHaveBeenCalled()
    sound.load()
    sound.load()
    await settle()
    expect(fetched).toHaveBeenCalledTimes(PARTS.length + 1)
    expect(clocks).toHaveLength(0)
  })

  it('starts every part at one moment, at the same place, behind the click', async () => {
    const { sound, clock } = await playing()
    expect(clock.sources).toHaveLength(PARTS.length)
    const starts = clock.sources.map((source) => source.start.mock.calls[0])
    expect(new Set(starts.map(String)).size).toBe(1)
    for (const source of clock.sources) {
      expect(source.loop).toBe(true)
      // The click stands 19.5 ms later here than in the file as it was made.
      expect(source.loopStart).toBeCloseTo(0.1395, 3)
      expect(source.loopEnd - source.loopStart).toBeCloseTo(20, 6)
    }
    expect(sound.isPlaying()).toBe(true)
  })

  it('comes in at the place the picture has reached', async () => {
    const sound = createSongSound()
    await vi.advanceTimersByTimeAsync(3000)
    const before = sound.now()
    sound.start()
    await settle()
    expect(before).toBeCloseTo(3, 1)
    expect(sound.now()).toBeCloseTo(3, 1)
  })

  it('holds the picture where it is, and goes on from there', async () => {
    const sound = createSongSound()
    await vi.advanceTimersByTimeAsync(1000)
    sound.hold(true)
    sound.hold(true)
    const held = sound.now()
    await vi.advanceTimersByTimeAsync(5000)
    expect(sound.now()).toBe(held)
    sound.hold(false)
    expect(sound.now()).toBeCloseTo(held, 2)
    await vi.advanceTimersByTimeAsync(2000)
    expect(sound.now()).toBeCloseTo(held + 2, 1)
  })

  it('opens from silence and lets a room only change the levels', async () => {
    const { sound, clock } = await playing()
    const [out, ...parts] = clock.gains
    expect(out.gain.calls.map(([name]) => name)).toEqual(['set', 'ramp'])
    sound.setLevels({ voice: 1 }, 0.05)
    const last = parts.map((part) => part.gain.calls.at(-1)?.slice(0, 2))
    expect(last[0]).toEqual(['target', 1])
    for (const level of last.slice(1)) expect(level).toEqual(['target', 0])
    expect(clock.sources).toHaveLength(PARTS.length)
  })

  it('waits for the clock to run, as Safari has it before a tap', async () => {
    const sound = createSongSound()
    sound.start()
    clocks[0].state = 'suspended'
    await settle()
    clocks[0].state = 'running'
    clocks[0].dispatchEvent(new Event('statechange'))
    await settle()
    expect(clocks).toHaveLength(1)
    expect(sound.isPlaying()).toBe(true)
  })

  it('fades out on the way out, closes the clock and never starts again', async () => {
    const { sound, clock } = await playing()
    sound.leave()
    expect(clock.gains[0].gain.calls.at(-1)?.slice(0, 2)).toEqual(['target', 0])
    expect(clock.close).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(400)
    expect(clock.close).toHaveBeenCalledOnce()
    sound.start()
    sound.load()
    await settle()
    expect(clocks).toHaveLength(1)
  })

  it('leaves nothing behind when the visitor goes before the files are here', async () => {
    let arrive = (): void => undefined
    fetched.mockImplementation(async () => {
      await new Promise<void>((resolve) => {
        const earlier = arrive
        arrive = () => {
          earlier()
          resolve()
        }
      })
      return {
        ok: true,
        status: 200,
        arrayBuffer: async () => new ArrayBuffer(8),
      }
    })
    const sound = createSongSound()
    sound.start()
    await settle()
    sound.leave()
    arrive()
    await vi.advanceTimersByTimeAsync(500)
    expect(clocks[0].sources).toHaveLength(0)
    expect(clocks[0].close).toHaveBeenCalledOnce()
  })

  it('fetches a lost file again by itself', async () => {
    const states: SoundState[] = []
    fetched.mockRejectedValueOnce(new Error('offline'))
    const sound = createSongSound((state) => states.push(state))
    sound.start()
    await vi.advanceTimersByTimeAsync(700)
    expect(fetched).toHaveBeenCalledTimes(PARTS.length + 2)
    expect(sound.isPlaying()).toBe(true)
    expect(states).not.toContain('lost')
  })

  it('says so when a file stays lost, goes on without, and tries again with the next tap', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const states: SoundState[] = []
    fetched.mockRejectedValue(new Error('offline'))
    const sound = createSongSound((state) => states.push(state))
    sound.start()
    await vi.advanceTimersByTimeAsync(3000)
    expect(states.at(-1)).toBe('lost')
    expect(warn).toHaveBeenCalled()
    sound.playKey(64)
    expect(sound.now()).toBeGreaterThan(1)

    fetched.mockImplementation(here)
    sound.start()
    await settle()
    expect(sound.isPlaying()).toBe(true)
    expect(states.at(-1)).toBe('awake')
    expect(clocks).toHaveLength(1)
  })

  it('fetches a file anew that arrived broken', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const states: SoundState[] = []
    const sound = createSongSound((state) => states.push(state))
    sound.start()
    const good = clocks[0].decodeAudioData
    clocks[0].decodeAudioData = async () => {
      throw new Error('broken')
    }
    await settle()
    expect(states.at(-1)).toBe('lost')
    clocks[0].decodeAudioData = good
    sound.start()
    await settle()
    expect(fetched).toHaveBeenCalledTimes(2 * (PARTS.length + 1))
    expect(sound.isPlaying()).toBe(true)
    expect(states.at(-1)).toBe('awake')
  })

  it('never cuts one fade into another, however fast somebody taps', async () => {
    const { sound, clock } = await playing()
    const before = clock.gains[0].gain.calls.length
    const taps = [true, false, true, false, true]
    for (const muted of taps) {
      sound.setMuted(muted)
      clock.currentTime += 0.03
    }
    const calls = clock.gains[0].gain.calls.slice(before)
    // Each release begins a fade, and so does each opening's first value.
    const begins = calls
      .filter(([name]) => name !== 'ramp')
      .map(([, , at]) => at)
    expect(begins).toHaveLength(taps.length)
    for (let n = 1; n < begins.length; n++) {
      expect(begins[n] - begins[n - 1]).toBeGreaterThanOrEqual(0.089)
    }
    // The last tap has the last word: quiet.
    expect(calls.at(-1)?.slice(0, 2)).toEqual(['target', 0])
  })

  it('lets the last of many fades end before it closes the clock', async () => {
    const { sound, clock } = await playing()
    for (const muted of [true, false, true, false]) sound.setMuted(muted)
    sound.leave()
    await vi.advanceTimersByTimeAsync(300)
    expect(clock.close).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(700)
    expect(clock.close).toHaveBeenCalledOnce()
  })

  it('is asleep until a tap lets the clock run', async () => {
    const states: SoundState[] = []
    const sound = createSongSound((state) => states.push(state))
    sound.start()
    clocks[0].state = 'suspended'
    clocks[0].dispatchEvent(new Event('statechange'))
    expect(states.at(-1)).toBe('asleep')
    clocks[0].state = 'running'
    clocks[0].dispatchEvent(new Event('statechange'))
    expect(states.at(-1)).toBe('awake')
    await settle()
  })

  it('goes quiet with the page and comes back with it', async () => {
    const { clock } = await playing()
    const state = vi.spyOn(document, 'visibilityState', 'get')
    state.mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(400)
    expect(clock.suspend).toHaveBeenCalledOnce()
    state.mockReturnValue('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(clock.resume).toHaveBeenCalled()
    state.mockRestore()
  })
})

describe('the click at the head of a file', () => {
  it('is found wherever a decoder left it, and not behind the first third', () => {
    const samples = new Float32Array(RATE)
    samples[2000] = -0.8
    samples[RATE - 10] = 1
    expect(findMark(samples, RATE)).toBeCloseTo(2000 / RATE)
  })
})
