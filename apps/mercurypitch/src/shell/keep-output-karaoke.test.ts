// ============================================================
// Karaoke, after a trip to the file picker
// ============================================================
//
// The owner's words of 24 Dec 2026: a song imported from Files said that it
// was there, and play brought "the sound stopped" with a "Play again" that
// did not fix it, until the app was closed. The clocks of the app all said
// 'running' on an output that iOS had let start dead.
//
// The room's controller plays a streamed song on the app's one shared clock,
// on a phone that goes silent in the same way (src/lib/ios-sound.fixture.ts),
// beside the practice engine, whose clock the app keeps running and which
// kept the dead output in. The app's own keeper is installed as main.tsx
// installs it. The rooms' clock and the exercises are in keep-output.test.ts,
// and the keeper's own rules in src/lib/output-keeper.test.ts.

import { acquireSharedAudioContext, resetSharedAudioContext, } from '@irchiinnuss/audio-io'
import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as DeviceTier from '@/lib/device-tier'

vi.mock('@/lib/device-tier', async (importOriginal) => {
  const actual = await importOriginal<typeof DeviceTier>()
  return {
    ...actual,
    deviceClass: () => 'mobile',
    classifyDevice: () => 'mobile',
    readDeviceProbe: () => ({
      ...actual.readDeviceProbe(),
      deviceMemoryGb: null,
    }),
  }
})
vi.mock('@capacitor/core', () => ({
  // An iPhone, with no plugin to hear the route from.
  Capacitor: { getPlatform: () => 'ios', isNativePlatform: () => false },
}))
vi.mock('@/features/stem-mixer/stream-switches', () => ({
  decodePastGuard: () => false,
  noStreamForced: () => false,
}))
vi.mock('@/lib/song-audio-cache', () => ({
  readCachedSongAudio: vi.fn(async () => null),
  writeCachedSongAudio: vi.fn(async () => undefined),
}))

const RATE = 48_000
const CHUNK_SECONDS = 1024 / RATE

vi.mock('@/features/stem-mixer/stem-stream-source', () => ({
  canStreamStems: () => true,
  openStemStream: vi.fn(async () => ({
    sampleRate: RATE,
    channelCount: 2,
    durationSeconds: 200,
    chunks: async function* (fromSeconds: number) {
      const channel = new Float32Array(1024).fill(0.5)
      const buffer = {
        duration: CHUNK_SECONDS,
        length: 1024,
        numberOfChannels: 2,
        sampleRate: RATE,
        getChannelData: () => channel,
      }
      for (let t = fromSeconds; t < 200; t += CHUNK_SECONDS) {
        yield { buffer, timestamp: t }
      }
    },
    dispose: () => undefined,
  })),
  readStemShape: vi.fn(async () => null),
}))

import { recorded, stallHarness, } from '@/features/stem-mixer/clock-stall.fixture'
import { useStemMixerAudioController } from '@/features/stem-mixer/useStemMixerAudioController'
import { useStemMixerMicController } from '@/features/stem-mixer/useStemMixerMicController'
import { resetAudioDiagnosticsForTests } from '@/lib/audio-diagnostics'
import { installAudioUnlock, standUnlockClipAside } from '@/lib/audio-unlock'
import type { FakeClock, FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { micManager } from '@/lib/mic-manager'
import { keepTheOutput } from '../infrastructure/keep-output'

let phone: FakePhone
let stops: (() => void)[] = []

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** The app with the engine's clock running and a song in the room. */
async function karaoke() {
  stops.push(keepTheOutput())
  const engine = new AudioContext() as unknown as FakeClock
  stops.push(installAudioUnlock(() => engine as unknown as AudioContext))
  phone.tap()
  await pass(50)
  void engine.resume()
  await pass(1500)

  const lease = acquireSharedAudioContext('karaoke')
  const h = stallHarness(useStemMixerAudioController, true, {
    audioLease: lease,
  })
  stops.push(() => {
    h.dispose()
    lease.release()
  })
  // On the phone's own time as well: a timer that the load left on the real
  // clock fired wherever the test had got to, and with it the audio session.
  await h.controller.loadStems()
  await pass(50)
  const clock = () => lease.peek() as unknown as FakeClock
  /** The song's own clock, moved with the time over the next second. */
  const plays = async (): Promise<boolean> => {
    const of = clock()
    const from = of.currentTime
    await pass(1000)
    return h.controller.playing() && clock().currentTime - from > 0.9
  }
  /** Play, as the room's button: the touch, then the click. */
  const play = (): void => {
    phone.tap()
    h.controller.handlePlay()
  }
  return { ...h, engine, clock, play, plays }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  resetAudioDiagnosticsForTests()
  resetSharedAudioContext()
  phone = usePhone()
  standUnlockClipAside(false)
  vi.stubGlobal('requestAnimationFrame', () => 0)
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(new Uint8Array(4096))),
  )
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(() => {
  for (const stop of stops.reverse()) stop()
  stops = []
  resetSharedAudioContext()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a song from the file picker', () => {
  it('plays at the first press after the trip, and nothing says that the sound stopped', async () => {
    const h = await karaoke()
    phone.leave()
    await pass(40_000)
    phone.comeBack()
    await pass(1500)

    h.play()
    await pass(1000)

    expect(await h.plays()).toBe(true)
    await pass(5000)
    expect(h.controller.stalled()).toBe(false)
    expect(recorded('clock-stuck')).toEqual([])
  })

  it('plays again after a trip in the middle of it', async () => {
    const h = await karaoke()
    h.play()
    await pass(3000)
    expect(await h.plays()).toBe(true)

    // The room pauses it as the app goes (KaraokeRoomStage.tsx).
    h.controller.handlePause()
    phone.leave()
    await pass(60_000)
    phone.comeBack()
    await pass(1500)
    const place = h.controller.elapsed()
    h.play()
    await pass(1000)

    expect(place).toBeGreaterThan(3)
    expect(await h.plays()).toBe(true)
    expect(h.controller.stalled()).toBe(false)
  })
})

describe('a song pressed on a phone slow to turn the sound on', () => {
  it('is heard once the audio session is on, and nothing says that the sound stopped', async () => {
    const h = await karaoke()
    // Away for most of two hours, and 0.87 s for the audio session (the
    // owner's record, 25 Dec 2026).
    phone.leave()
    await pass(6_900_000)
    phone.sessionTakes = 870
    phone.comeBack()
    await pass(1500)

    h.play()
    await pass(2500)

    expect(await h.plays()).toBe(true)
    expect(h.clock().heard).toBe(true)
    expect(h.engine.heard).toBe(true)
    expect(h.controller.stalled()).toBe(false)
    expect(recorded('clock-stuck')).toEqual([])
  })

  it('is heard, and goes on from its place, when that takes longer than a start waits', async () => {
    const h = await karaoke()
    h.play()
    await pass(4000)
    h.controller.handlePause()
    phone.leave()
    await pass(60_000)
    phone.sessionTakes = 4500
    phone.comeBack()
    await pass(1500)
    const place = h.controller.elapsed()

    h.play()
    await pass(9000)

    expect(await h.plays()).toBe(true)
    expect(h.clock().heard).toBe(true)
    // From where it was, by no more than there was time for: a pause says it.
    h.controller.handlePause()
    expect(place).toBeGreaterThan(3)
    expect(h.controller.elapsed()).toBeGreaterThan(place + 1)
    expect(h.controller.elapsed()).toBeLessThan(place + 10 - 4.5 + 0.2)
    expect(h.controller.stalled()).toBe(false)
    expect(recorded('clock-stall-stop')).toEqual([])
  })

  it('is heard from the second press of play, where iOS refused the clip at the first', async () => {
    const h = await karaoke()
    phone.leave()
    await pass(60_000)
    phone.sessionTakes = 870
    phone.comeBack()
    await pass(1500)
    const refused = vi
      .spyOn(phone, 'play')
      .mockRejectedValue(new DOMException('no', 'NotAllowedError'))
    h.play()
    await pass(4000)
    expect([await h.plays(), h.clock().heard]).toEqual([true, false])

    refused.mockRestore()
    h.controller.handlePause()
    h.play()
    await pass(1000)

    expect([await h.plays(), h.clock().heard]).toEqual([true, true])
    expect(h.controller.stalled()).toBe(false)
  })
})

describe('a song pressed with the sound on already, where iOS refuses the clip', () => {
  /** A song paused in the middle, and a trip. The session is on at once. */
  const backInTheSong = async () => {
    const h = await karaoke()
    h.play()
    await pass(4000)
    h.controller.handlePause()
    phone.leave()
    await pass(60_000)
    phone.comeBack()
    await pass(1500)
    return { ...h, place: h.controller.elapsed() }
  }
  const refuse = () =>
    vi
      .spyOn(phone, 'play')
      .mockRejectedValue(new DOMException('no', 'NotAllowedError'))

  it('is heard at that press all the same, where iOS takes the clip at the second try', async () => {
    const h = await backInTheSong()
    const clock = h.clock()
    const refused = refuse()
    h.play()
    await pass(800)
    expect(clock.heard).toBe(false)

    refused.mockRestore()
    await pass(700)

    expect(await h.plays()).toBe(true)
    expect(h.clock()).toBe(clock)
    expect(clock.heard).toBe(true)
    expect(h.engine.heard).toBe(true)
    expect(h.controller.stalled()).toBe(false)
    expect(recorded('clock-stuck')).toEqual([])
  })

  it.each([1, 2])(
    'says that the sound stopped, and is heard from its place at the press after %i refused',
    async (presses) => {
      const h = await backInTheSong()
      const old = h.clock()
      const refused = refuse()
      for (let press = 1; press <= presses; press++) {
        h.play()
        expect(h.controller.stalled()).toBe(false)
        await pass(5000)
        expect(h.controller.stalled()).toBe(true)
        expect(h.controller.playing()).toBe(false)
        expect(h.controller.elapsed()).toBe(h.place)
      }
      expect(old.state).toBe('closed')

      refused.mockRestore()
      h.play()
      await pass(1000)

      expect(await h.plays()).toBe(true)
      expect(h.clock()).not.toBe(old)
      expect(h.clock().heard).toBe(true)
      expect(h.controller.stalled()).toBe(false)
      // By no more than there was time for: a pause says it.
      h.controller.handlePause()
      expect(h.place).toBeGreaterThan(3)
      expect(h.controller.elapsed()).toBeGreaterThan(h.place + 1)
      expect(h.controller.elapsed()).toBeLessThan(h.place + 2.2)
    },
  )
})

describe('a song at rest on the lock screen', () => {
  it('has a touch start nothing after a trip: what plays meanwhile plays on until its own press', async () => {
    const h = await karaoke()
    h.play()
    await pass(3000)
    h.controller.handlePause()
    // Its carrier holds the session, and rests with it.
    standUnlockClipAside(true, undefined, async () => false)
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    // As a waveform is read: a clock made for its decoder, which nobody starts.
    const reader = new AudioContext()
    await pass(1500)
    const played = phone.played.length

    phone.tap()
    const another = new AudioContext()
    await pass(1500)
    expect(phone.played).toHaveLength(played)
    for (const clock of [h.clock(), h.engine, reader, another]) {
      expect(clock.state).toBe('suspended')
    }

    h.play()
    await pass(1000)
    expect(await h.plays()).toBe(true)
  })
})

describe('an output that dies under the song', () => {
  it('comes back by itself, the engine’s clock with it, and the song goes on', async () => {
    const h = await karaoke()
    h.play()
    await pass(3000)

    phone.kill()
    await pass(5000)

    expect(await h.plays()).toBe(true)
    expect(h.controller.stalled()).toBe(false)
    expect(recorded('clock-restart')).toHaveLength(1)
    expect(h.engine.sounds).toBe(true)
  })

  it('stops the song where it was if nothing helps, and Play again starts it there on a new one', async () => {
    const h = await karaoke()
    h.play()
    await pass(3000)
    const old = h.clock()
    const place = h.controller.elapsed()

    // No start brings this output back.
    phone.wreck()
    await pass(12_000)
    expect(h.controller.stalled()).toBe(true)
    expect(h.controller.playing()).toBe(false)
    expect(old.state).toBe('closed')

    h.play()
    await pass(1500)

    expect(h.clock()).not.toBe(old)
    expect(await h.plays()).toBe(true)
    expect(h.controller.stalled()).toBe(false)
    expect(h.controller.elapsed()).toBeGreaterThanOrEqual(place - 1)
    expect(h.controller.elapsed()).toBeLessThan(place + 6)
  })

  it('hears a microphone that was on, too, on the new one', async () => {
    const frames: (() => void)[] = []
    vi.stubGlobal('requestAnimationFrame', (next: () => void) =>
      frames.push(next),
    )
    const track = Object.assign(new EventTarget(), {
      kind: 'audio',
      readyState: 'live',
      getSettings: () => ({}),
      stop: () => undefined,
    })
    const stream = {
      getTracks: () => [track],
      getAudioTracks: () => [track],
    } as unknown as MediaStream
    vi.spyOn(micManager, 'acquire').mockResolvedValue(stream)
    vi.spyOn(micManager, 'getStream').mockReturnValue(stream)
    const h = await karaoke()
    const mic = createRoot((dispose) => {
      stops.push(dispose)
      return useStemMixerMicController(h.controller)
    })
    await mic.toggleMic()
    const [listen] = frames.splice(0)
    /** The clock its analyser is on, a frame of its meter later. */
    const heardOn = (): FakeClock => {
      listen()
      return mic.getMicAnalyserNode()?.context as unknown as FakeClock
    }
    h.play()
    await pass(3000)
    expect(heardOn().sounds).toBe(true)

    phone.wreck()
    await pass(12_000)
    expect(heardOn().state).toBe('closed')
    h.play()
    await pass(1500)

    expect(await h.plays()).toBe(true)
    expect(heardOn()).toBe(h.clock())
    expect(heardOn().sounds).toBe(true)
  })
})
