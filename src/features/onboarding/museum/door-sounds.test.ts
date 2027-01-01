// ============================================================
// Door sounds: short, soft, and silent where they should be
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PlayedGain } from '@/tests/helpers/played-gain'
import { doorSounds, restDoorSounds, setDoorSounds, soundDoor, switchDoorSounds, wakeDoorSounds, } from './door-sounds'

interface Bar {
  frequency: { value: number }
  startedAt: number
  stoppedAt: number
  into: { gain: PlayedGain } | null
}

/** Every clock that was made, and what was struck on it. */
const clocks: FakeClock[] = []
let letsSoundIn = true

class FakeClock {
  state: 'suspended' | 'running' | 'closed' = 'suspended'
  currentTime = 1
  sampleRate = 48_000
  destination = {}
  readonly bars: Bar[] = []
  readonly gains: PlayedGain[] = []

  constructor() {
    clocks.push(this)
  }
  resume(): Promise<void> {
    if (!letsSoundIn) return Promise.reject(new Error('not now'))
    this.state = 'running'
    return Promise.resolve()
  }
  close(): Promise<void> {
    this.state = 'closed'
    return Promise.resolve()
  }
  createBiquadFilter(): object {
    return { type: '', frequency: { value: 0 }, connect: () => undefined }
  }
  createGain(): object {
    const gain = new PlayedGain(() => this.currentTime)
    this.gains.push(gain)
    return { gain, connect: () => undefined, disconnect: () => undefined }
  }
  createBuffer(_: number, length: number): object {
    return { getChannelData: () => new Float32Array(length) }
  }
  createOscillator(): object {
    const bar: Bar = {
      frequency: { value: 0 },
      startedAt: -1,
      stoppedAt: -1,
      into: null,
    }
    this.bars.push(bar)
    return Object.assign(bar, {
      connect: (to: { gain: PlayedGain }) => void (bar.into = to),
      start: (at: number) => void (bar.startedAt = at),
      stop: (at: number) => void (bar.stoppedAt = at),
    })
  }
  createBufferSource(): object {
    return { connect: () => undefined, start: () => undefined }
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('AudioContext', FakeClock)
  letsSoundIn = true
  setDoorSounds(true)
})

afterEach(() => {
  restDoorSounds()
  clocks.length = 0
  window.localStorage.clear()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a door’s note', () => {
  it('is two tones, both over within a tenth of a second', () => {
    wakeDoorSounds()
    soundDoor(440)
    const { bars } = clocks[0]
    expect(bars.map((bar) => bar.frequency.value)).toEqual([440, 440 * 3.93])
    for (const bar of bars) {
      const gain = bar.into!.gain
      const start = bar.startedAt
      const peak = gain.level(start + 0.003)
      expect(peak).toBeGreaterThan(0.05)
      expect(gain.level(start + 0.1)).toBeLessThan(peak * 0.02)
    }
  })

  it('begins and ends without a jump', () => {
    wakeDoorSounds()
    soundDoor(392)
    for (const bar of clocks[0].bars) {
      const gain = bar.into!.gain
      expect(gain.level(bar.startedAt - 0.001)).toBe(0)
      expect(gain.level(bar.startedAt)).toBeLessThanOrEqual(0.0001)
      const peak = gain.level(bar.startedAt + 0.003)
      expect(gain.level(bar.stoppedAt)).toBeLessThan(peak * 0.0004)
    }
  })

  it('is softer for a door the hall runs past', () => {
    wakeDoorSounds()
    soundDoor(392)
    soundDoor(440, 0.62)
    const [stays, , passes] = clocks[0].bars.map((bar) =>
      bar.into!.gain.level(bar.startedAt + 0.003),
    )
    expect(passes / stays).toBeCloseTo(0.62, 2)
  })
})

describe('the first press', () => {
  it('sounds the door it brings, though the clock still wakes', async () => {
    wakeDoorSounds()
    clocks[0].state = 'suspended'
    soundDoor(440)
    expect(clocks[0].bars).toHaveLength(0)
    clocks[0].state = 'running'
    await vi.advanceTimersByTimeAsync(0)
    expect(clocks[0].bars).toHaveLength(2)
  })

  it('sounds no door that is long past', async () => {
    let wakes = (): void => undefined
    vi.spyOn(FakeClock.prototype, 'resume').mockImplementation(function (
      this: FakeClock,
    ) {
      return new Promise<void>((done) => {
        wakes = () => {
          this.state = 'running'
          done()
        }
      })
    })
    wakeDoorSounds()
    soundDoor(440)
    await vi.advanceTimersByTimeAsync(600)
    wakes()
    await vi.advanceTimersByTimeAsync(0)
    expect(clocks[0].bars).toHaveLength(0)
    vi.restoreAllMocks()
  })
})

describe('silence', () => {
  it('holds until somebody has pressed: nothing is even made', () => {
    soundDoor(440)
    expect(clocks).toHaveLength(0)
  })

  it('holds where the browser won’t let sound in, without an error', async () => {
    letsSoundIn = false
    expect(() => wakeDoorSounds()).not.toThrow()
    await vi.advanceTimersByTimeAsync(0)
    expect(() => soundDoor(440)).not.toThrow()
    expect(clocks[0].bars).toHaveLength(0)
  })

  it('holds where there is no sound at all', () => {
    vi.stubGlobal('AudioContext', undefined)
    expect(() => wakeDoorSounds()).not.toThrow()
    vi.stubGlobal('AudioContext', function () {
      throw new Error('no sound card')
    })
    expect(() => wakeDoorSounds()).not.toThrow()
    expect(() => soundDoor(440)).not.toThrow()
  })

  it('holds once the switch is off, and the browser remembers it', () => {
    wakeDoorSounds()
    switchDoorSounds(false, 440)
    expect(clocks[0].state).toBe('closed')
    wakeDoorSounds()
    soundDoor(440)
    expect(clocks).toHaveLength(1)
    expect(clocks[0].bars).toHaveLength(0)
    expect(window.localStorage.getItem('pitchperfect_door_sounds')).toBe(
      'false',
    )
  })

  it('holds as well where the setting goes off and the clock still runs', () => {
    wakeDoorSounds()
    setDoorSounds(false)
    soundDoor(440)
    expect(clocks[0].bars).toHaveLength(0)
  })
})

it('answers with the door’s note when it is turned on', async () => {
  switchDoorSounds(false, 440)
  switchDoorSounds(true, 587.33)
  await vi.advanceTimersByTimeAsync(0)
  expect(doorSounds()).toBe(true)
  expect(clocks[0].bars[0].frequency.value).toBe(587.33)
})

it('closes its clock after a while, and the next press makes another', () => {
  wakeDoorSounds()
  vi.advanceTimersByTime(15_000)
  soundDoor(440)
  vi.advanceTimersByTime(15_000)
  expect(clocks[0].state).toBe('running')
  vi.advanceTimersByTime(6_000)
  expect(clocks[0].state).toBe('closed')
  soundDoor(440)
  wakeDoorSounds()
  soundDoor(440)
  expect(clocks).toHaveLength(2)
  expect(clocks[1].bars).toHaveLength(2)
})
