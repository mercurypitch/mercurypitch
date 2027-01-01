// ============================================================
// The exercises' sound and microphone, after another app
// ============================================================
//
// The app as it runs on an iPhone, on a phone that goes silent as the
// owner's did on 24 Dec 2026 (src/lib/ios-sound.fixture.ts): the keeper as
// main.tsx installs it, the shell that hears iOS take the app away, the one
// shared clock with an exercise's lease on it, the practice engine and the
// unlock on every tap. What stands in is the platform's app-state event, the
// microphone's device and WebKit. Karaoke is in keep-output-karaoke.test.ts.

import type { AppLifecycleState, AudioRouteChange, } from '@irchiinnuss/mobile-runtime/platform'
import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const platform = vi.hoisted(() => {
  const handlers = new Set<(state: 'active' | 'background') => void>()
  const routes = new Set<(route: string, change: AudioRouteChange) => void>()
  return {
    name: 'ios',
    handlers,
    routes,
    onAudioRoute: (handler: (route: string, c: AudioRouteChange) => void) => {
      routes.add(handler)
      return () => {
        routes.delete(handler)
      }
    },
    onAppState: (handler: (state: 'active' | 'background') => void) => {
      handlers.add(handler)
      return () => {
        handlers.delete(handler)
      }
    },
    onBackButton: () => () => undefined,
    minimizeApp: async () => true,
  }
})
vi.mock('@irchiinnuss/mobile-runtime/platform', () => platform)
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => platform.name },
}))

import { acquireSharedAudioContext, holdSharedAudioContextInBackground, resetSharedAudioContext, } from '@irchiinnuss/audio-io'
import type { ExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import { useExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import { AudioEngine } from '@/lib/audio-engine'
import { installAudioUnlock, standUnlockClipAside } from '@/lib/audio-unlock'
import { withLocale } from '@/lib/i18n/testing'
import type { FakeClock, FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { micManager } from '@/lib/mic-manager'
import { notePageAudioContext, resetAirPlaySuspicionForTests, } from '@/stores/airplay-suspicion'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import type { NativeDeviceApi } from '@/stores/native-shell-store'
import { registerNativeDevice } from '@/stores/native-shell-store'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { keepTheOutput } from '../infrastructure/keep-output'
import { installNativeShell } from '../infrastructure/native-shell'

let phone: FakePhone
let stops: (() => void)[] = []

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** `work`, given `ms` of the phone's time to be done in. */
async function done<T>(work: Promise<T>, ms: number): Promise<T> {
  await pass(ms)
  return Promise.race([
    work,
    Promise.reject(new Error(`not done after ${ms} ms`)),
  ])
}

/** The OS, telling the app it is in front or behind. */
const app = (state: AppLifecycleState): void => {
  for (const handler of [...platform.handlers]) handler(state)
}

/** To another app and back, as iOS tells it: the page, then the app. */
async function trip(ms: number): Promise<void> {
  phone.leave()
  app('background')
  await pass(ms)
  phone.comeBack()
  app('active')
}

/** The app, opened, with its engine's clock running after a first tap. */
async function openTheApp(): Promise<AudioEngine> {
  stops.push(
    keepTheOutput(),
    installNativeShell({ history: null }),
    registerNativeDevice({
      acquireAudio: acquireSharedAudioContext,
      holdAudioInBackground: holdSharedAudioContextInBackground,
    } as unknown as NativeDeviceApi),
  )
  const engine = new AudioEngine()
  stops.push(installAudioUnlock(() => engine.getAudioContext()))
  phone.tap()
  await pass(50)
  await engine.init()
  await done(engine.resume(), 1500)
  return engine
}

/** An exercise's room, with its microphone and its clock. */
function openExercise(): ExerciseCapture {
  return createRoot((dispose) => {
    stops.push(dispose)
    return useExerciseCapture('test-room', 'Test room')
  })
}

async function moves(clock: { readonly currentTime: number } | null) {
  if (clock === null) return false
  const from = clock.currentTime
  await pass(500)
  return clock.currentTime - from > 0.4
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  platform.name = 'ios'
  resetSharedAudioContext()
  resetAirPlaySuspicionForTests()
  resetNotifications()
  setAudioRouteForTests('speaker', 'Speaker', 48_000)
  phone = usePhone()
  standUnlockClipAside(false)
  const track = Object.assign(new EventTarget(), {
    kind: 'audio',
    readyState: 'live',
    getSettings: () => ({}),
    stop: () => {
      phone.capture(false)
    },
  })
  vi.spyOn(micManager, 'acquire').mockImplementation(async () => {
    phone.capture(true)
    return {
      getAudioTracks: () => [track],
      getTracks: () => [track],
    } as unknown as MediaStream
  })
  vi.spyOn(micManager, 'release').mockImplementation(() => {
    phone.capture(false)
  })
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

describe('an exercise after half a minute in another app', () => {
  it('has its sound with the first tap', async () => {
    const engine = await openTheApp()
    const room = openExercise()
    await trip(30_000)
    await pass(1500)

    // Start: the touch, then the click that wakes the room's clock.
    phone.tap()
    const clock = await done(room.audio(), 1000)

    expect(clock).not.toBeNull()
    expect(await moves(clock)).toBe(true)
    expect(await moves(engine.getAudioContext())).toBe(true)
  })

  it('has a microphone that hears', async () => {
    await openTheApp()
    const room = openExercise()
    phone.tap()
    await done(room.acquire(), 1000)
    expect(room.held()).toBe(true)
    room.release()

    await trip(45_000)
    await pass(1500)
    phone.tap()
    await done(room.acquire(), 1000)

    expect(room.held()).toBe(true)
    expect(await moves(room.runningAudio())).toBe(true)
  })

  it.each([3000, 9500, 20_000, 60_000])(
    'hears the singer with the one tap, where the phone asked for the mic for %i ms',
    async (ms) => {
      await openTheApp()
      const room = openExercise()
      const open = vi.mocked(micManager.acquire).getMockImplementation()!
      let allow = (): void => undefined
      vi.mocked(micManager.acquire).mockImplementationOnce(async (...who) => {
        await new Promise<void>((resolve) => {
          allow = resolve
        })
        return open(...who)
      })
      phone.tap()
      const asked = room.acquire()
      await pass(50)
      await trip(ms)
      allow()
      await done(asked, 5000)

      expect(room.held()).toBe(true)
      expect(await moves(room.runningAudio())).toBe(true)
    },
  )

  it('starts no clock and plays nothing until the singer does something', async () => {
    const engine = await openTheApp()
    const room = openExercise()
    phone.tap()
    await done(room.audio(), 1000)
    await trip(30_000)
    phone.played.length = 0
    await pass(20_000)

    expect(phone.played).toEqual([])
    expect(engine.getAudioContext()?.state).toBe('suspended')
    expect(room.runningAudio()).toBeNull()
  })

  it('has a clock of its own again when the old output is past help', async () => {
    const engine = await openTheApp()
    const room = openExercise()
    phone.tap()
    const old = await done(room.audio(), 1000)
    await done(room.acquire(), 1000)
    phone.wreck()
    phone.tap()
    await pass(6000)
    expect(old?.state).toBe('closed')

    phone.tap()
    await done(room.acquire(), 1500)
    await done(engine.resume(), 1500)

    const clock = room.runningAudio()
    expect(clock).not.toBe(old)
    expect(room.held()).toBe(true)
    expect(await moves(clock)).toBe(true)
    expect(await moves(engine.getAudioContext())).toBe(true)
  })
})

describe('an output that nothing brings back', () => {
  /** What the app says once a new one stands as well. */
  async function saidOfIt(): Promise<string[]> {
    const engine = await openTheApp()
    phone.wreck()
    phone.tap()
    await pass(6000)
    expect(engine.getAudioContext()?.state).toBe('closed')
    // Every clock made from now on stands too.
    vi.spyOn(
      Object.getPrototypeOf(AudioContext.prototype) as FakeClock,
      'currentTime',
      'get',
    ).mockReturnValue(0)
    phone.tap()
    await engine.init()
    void engine.resume().catch(() => undefined)
    await pass(8000)
    return notifications().map(({ message }) => message)
  }

  it('asks for the app to be closed and opened again, once', async () => {
    expect(await saidOfIt()).toEqual([
      'The sound is not coming back. Close Mercury Pitch and open it again.',
    ])
  })

  it('asks for it in the app’s language', async () => {
    const said = await withLocale('en-XA', saidOfIt)
    expect(said).toHaveLength(1)
    expect(said.filter((line) => holdsPlain(line))).toEqual([])
  })
})

describe('a clock that stands', () => {
  /** The phone says that the sound goes to another port than before. */
  const route = (from: string, to: string, routeReason: string): void => {
    const change = {
      outputs: [{ type: to, name: 'a name' }],
      reason: 'route',
      routeReason,
      previousOutputs: [from],
      sampleRate: 48_000,
    }
    for (const handler of [...platform.routes]) handler('speaker', change)
  }

  it('is given its time while the sound moves to headphones', async () => {
    const engine = await openTheApp()
    const clock = engine.getAudioContext() as unknown as FakeClock
    await pass(5000)
    let changed = 0
    clock.addEventListener('statechange', () => {
      changed += 1
    })

    route('Speaker', 'BluetoothA2DPOutput', 'new device')
    phone.kill()
    phone.tap()
    await pass(2500)
    phone.output(48_000).alive = true
    await pass(3000)

    expect(await moves(clock)).toBe(true)
    expect(changed).toBe(0)
  })

  it('is given its time on the way to a TV, which the phone’s route may never say', async () => {
    const engine = await openTheApp()
    const clock = engine.getAudioContext() as unknown as FakeClock
    await pass(5000)
    let changed = 0
    clock.addEventListener('statechange', () => {
      changed += 1
    })

    // The page's newest context runs at the TV's rate (output-check.ts).
    notePageAudioContext({ sampleRate: 44_100 })
    phone.kill()
    phone.tap()
    await pass(2500)
    phone.output(48_000).alive = true
    await pass(3000)

    expect(await moves(clock)).toBe(true)
    expect(changed).toBe(0)
  })

  it('is dead beside a microphone, which moves it between the phone’s own two', async () => {
    const engine = await openTheApp()
    const clock = engine.getAudioContext() as unknown as FakeClock
    await pass(5000)

    route('Receiver', 'Speaker', 'category change')
    setAudioRouteForTests('receiver', 'Receiver', 48_000)
    phone.kill()
    phone.tap()
    await pass(2200)

    expect(await moves(clock)).toBe(true)
  })
})

describe('Android', () => {
  it('keeps its clocks as they were: they come back with the page', async () => {
    platform.name = 'android'
    stops.push(keepTheOutput())
    const lease = acquireSharedAudioContext('test-room')
    await done(lease.unlock(), 100)
    const clock = lease.peek() as unknown as FakeClock
    expect(Object.hasOwn(clock, 'resume')).toBe(false)

    void clock.suspend()
    await pass(20)
    // As the page parked it, with the room still open.
    void clock.resume()
    await pass(20)
    phone.leave()
    phone.comeBack()
    await pass(100)

    expect(clock.state).toBe('running')
    lease.release()
  })
})
