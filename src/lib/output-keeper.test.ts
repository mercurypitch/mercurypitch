// ============================================================
// The app's sound, after a trip to another app
// ============================================================
//
// On the owner's iPhone (24 Dec 2026) every room fell silent after a trip:
// no sound in the exercises, a microphone that was on and heard nothing, a
// Karaoke song whose "Play again" did not help, until the app was closed and
// opened again. The clocks all said 'running', and none of them moved.
//
// A day later one start was silent with clocks that moved: iOS took 0.87 s to
// turn the audio session on, and the clocks came in with the moment of silence
// instead of after it.
//
// Here the app's own modules run on a phone that goes silent the same ways
// (ios-sound.fixture.ts). The first tests hold that phone against the
// records; the others are what the singer does after a trip. The rooms'
// shared clock and the app's own wiring are in
// apps/mercurypitch/src/shell/keep-output.test.ts, and Karaoke in
// apps/mercurypitch/src/shell/keep-output-karaoke.test.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioEngine } from './audio-engine'
import { activateAudioPlayback, checkBeforeEachStart, installAudioUnlock, keepUnlockClipQuiet, soundAnElement, standUnlockClipAside, } from './audio-unlock'
import type { FakeClock, FakePhone } from './ios-sound.fixture'
import { PHONE_TIMERS, TAIL_MS, usePhone } from './ios-sound.fixture'
import { hearOutput, keepOutputAlive, outputKept, outputStarting, pressedPlay, restartOutput, } from './output-keeper'

let phone: FakePhone
let stops: (() => void)[] = []
const reports: { event: string; detail?: Record<string, unknown> }[] = []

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

/** Whether the clock moves with the time, which a silent one does not. */
async function moves(clock: { readonly currentTime: number }) {
  const before = clock.currentTime
  await pass(500)
  return clock.currentTime - before > 0.4
}

/** The app: its practice engine, the unlock on every tap, and the keeper. */
async function openTheApp(
  over: { held?: () => boolean; moving?: () => boolean } = {},
) {
  const onStuck = vi.fn()
  stops.push(
    keepOutputAlive({
      element: soundAnElement,
      held: over.held ?? (() => false),
      moving: over.moving,
      onStuck,
      report: (event, detail) => {
        reports.push({ event, detail })
      },
    }),
  )
  const engine = new AudioEngine()
  stops.push(installAudioUnlock(() => engine.getAudioContext()))
  // The record's launch: a first tap, and the sound a moment behind it.
  phone.tap()
  await pass(50)
  await done(start(engine), 1000)
  return { engine, onStuck, clock: clockOf(engine) }
}

/** What every sound of the engine does first. */
async function start(engine: AudioEngine): Promise<void> {
  await engine.init()
  await engine.resume()
}

const clockOf = (engine: AudioEngine): FakeClock =>
  engine.getAudioContext() as unknown as FakeClock

const said = (event: string) => reports.filter((r) => r.event === event)

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  phone = usePhone()
  reports.length = 0
  // As after a trip: the next tap plays the unlock clip.
  standUnlockClipAside(false)
})

afterEach(() => {
  for (const stop of stops.reverse()) stop()
  stops = []
  checkBeforeEachStart(null)
  keepUnlockClipQuiet(false)
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the phone the record shows', () => {
  const clock = (): FakeClock => new AudioContext() as unknown as FakeClock

  /** An element heard for a tenth of a second, as the unlock clip is. */
  const clip = async (): Promise<void> => phone.play({}, 0.1)

  it('answers the record’s ten starts of the output as the owner’s did', async () => {
    const answers: [string, boolean][] = []
    const starts = async (when: string, of: FakeClock) => {
      void of.resume()
      await pass(20)
      expect(of.state).toBe('running')
      answers.push([when, of.sounds])
    }
    /** Away and back: what ran stops, and nothing starts by itself. */
    const trip = async (ms: number) => {
      phone.leave()
      for (const one of phone.clocks) {
        if (one.state !== 'closed') void one.suspend()
      }
      await pass(ms)
      phone.comeBack()
      await pass(20)
    }

    // The clip in the same tap, 50 ms ahead of the clock, at launch.
    void clip()
    await pass(50)
    const first = clock()
    await starts('15:59:15 at launch', first)
    void first.close()
    await pass(500)
    const engine = clock()
    await starts('15:59:16 the engine', engine)
    await pass(4000)
    await trip(60)
    await starts('15:59:20 after 0.06 s away', engine)
    await pass(TAIL_MS)
    await trip(20_000)
    await starts('15:59:58 back, nothing heard', engine)

    // The clip asked for in the same tap, not heard yet as the clock starts.
    await trip(30_000)
    void clip()
    await starts('15:58:06 the clip a moment behind', engine)
    await pass(TAIL_MS + 1000)
    await trip(700)
    await starts('15:58:55 back after 0.7 s', engine)
    const song = clock()
    await trip(52_000)
    await starts('16:01:40 the rooms’ clock at the return', song)
    await trip(288_000)
    await starts('16:08:12 the engine at the return', engine)
    await pass(1200)
    void engine.suspend()
    await pass(20)
    await starts('16:08:14 the song, 1.2 s after the return', song)
    // The lock screen's silence plays, and another short trip.
    void clip()
    await pass(3700)
    await trip(3400)
    await starts('16:08:43 after 3.4 s, the carrier 7 s ago', song)

    expect(answers).toEqual([
      ['15:59:15 at launch', true],
      ['15:59:16 the engine', true],
      ['15:59:20 after 0.06 s away', true],
      ['15:59:58 back, nothing heard', false],
      ['15:58:06 the clip a moment behind', false],
      ['15:58:55 back after 0.7 s', false],
      ['16:01:40 the rooms’ clock at the return', false],
      ['16:08:12 the engine at the return', false],
      ['16:08:14 the song, 1.2 s after the return', false],
      ['16:08:43 after 3.4 s, the carrier 7 s ago', true],
    ])
  })

  it('answers the starts of 25 Dec as the owner’s did: the one let in with the clip runs, unheard', async () => {
    /** A return and its start: the clip, then a clock after so long. */
    const start = async (sessionTakes: number, clockAfter: number) => {
      const of = clock()
      void of.suspend()
      phone.leave()
      await pass(60_000)
      phone.sessionTakes = sessionTakes
      phone.comeBack()
      void clip()
      await pass(clockAfter)
      void of.resume()
      await pass(1500)
      const answer = [await moves(of), of.heard]
      await done(of.close(), 100)
      return answer
    }

    // 07:33:16: the session on at once, the clock 0.14 s after the clip.
    expect(await start(0, 140)).toEqual([true, true])
    // 09:30:01: iOS takes 0.87 s to turn it on, and the clock was asked for
    // at 0.8 s.
    expect(await start(870, 800)).toEqual([true, false])
    // The same, had the clock waited for the clip.
    expect(await start(870, 990)).toEqual([true, true])
  })

  it('stays silent for every clock that joins an output started dead', async () => {
    const dead = clock()
    void dead.resume()
    await pass(20)
    void clip()
    await pass(60)
    const late = clock()
    void late.resume()
    await pass(20)

    expect(phone.may).toBe(true)
    expect(await moves(dead)).toBe(false)
    expect(await moves(late)).toBe(false)
  })
})

describe('after half a minute in another app', () => {
  it('sounds again from the first tap', async () => {
    const { clock } = await openTheApp()
    expect(await moves(clock)).toBe(true)

    phone.leave()
    await pass(30_000)
    phone.comeBack()
    await pass(2000)
    phone.tap()
    await pass(1000)

    expect(clock.state).toBe('running')
    expect(await moves(clock)).toBe(true)
  })

  it('plays Merc’s voice in an exercise, on a clock of its own', async () => {
    const { engine } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    await pass(2000)

    // The exercise's Start, as its room wakes the sound (audio-wake.ts).
    const room = new AudioContext()
    phone.tap()
    const awake = activateAudioPlayback({
      getAudioContext: () => room,
      init: () => Promise.resolve(),
      resume: () => room.resume(),
    })
    await done(awake, 600)

    expect(await moves(room)).toBe(true)
    expect(await moves(clockOf(engine))).toBe(true)
  })

  it('hears the singer again when a note’s clock is asked for with no tap', async () => {
    const { engine, clock } = await openTheApp()
    phone.capture(true)
    phone.leave()
    phone.capture(false)
    await pass(30_000)
    phone.comeBack()
    phone.capture(true)
    await pass(300)

    // The practice engine asks for its clock every second while the mic is
    // on (practice-engine.ts, update).
    await done(engine.resume(), 1000)

    expect(await moves(clock)).toBe(true)
  })

  it('starts nothing, and plays nothing, on the mere return', async () => {
    const { clock } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.played.length = 0
    phone.comeBack()
    await pass(10_000)

    // Another app may be playing: only the singer takes the sound from it.
    expect(phone.played).toEqual([])
    expect(clock.state).toBe('suspended')
    expect(phone.clocks.filter((one) => one.state === 'running')).toEqual([])
  })

  it('does it again on every trip', async () => {
    const { clock } = await openTheApp()
    for (const away of [1000, 45_000, 60, 12_000, 300_000]) {
      phone.leave()
      await pass(away)
      phone.comeBack()
      await pass(700)
      phone.tap()
      await pass(1000)
      expect(await moves(clock), `after ${away} ms away`).toBe(true)
      await pass(20_000)
    }
  })
})

describe('a phone slow to turn the sound on for the singer who comes back', () => {
  /** Back from half a minute away: the record's 0.87 s for the session. */
  async function comeBack() {
    phone.leave()
    await pass(30_000)
    phone.sessionTakes = 870
    phone.comeBack()
    await pass(1000)
    reports.length = 0
  }
  const starts = () => said('start').map(({ detail }) => detail)

  /** How often `clock` stops from here on: a cut in what it plays. */
  function cutsOf(clock: FakeClock): () => number {
    let cuts = 0
    clock.addEventListener('statechange', () => {
      if (clock.state === 'suspended') cuts += 1
    })
    return () => cuts
  }

  const refuse = () =>
    vi
      .spyOn(phone, 'play')
      .mockRejectedValue(new DOMException('no', 'NotAllowedError'))

  it('is heard from the first tap: the clocks wait for the clip', async () => {
    const { clock } = await openTheApp()
    await comeBack()

    phone.tap()
    await pass(1500)

    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(true)
    expect(starts()).toEqual([
      expect.objectContaining({ element: 'heard', attempt: 1, end: 'sounds' }),
    ])
  })

  it('is heard with no other touch when iOS takes longer than a start waits', async () => {
    const { clock } = await openTheApp()
    await comeBack()
    phone.sessionTakes = 5000

    phone.tap()
    await pass(8000)

    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(true)
    expect(starts().at(0)).toMatchObject({ element: 'late' })
    expect(starts().at(-1)).toMatchObject({
      attempt: 2,
      element: 'heard',
      end: 'sounds',
    })
    expect(said('element').at(0)?.detail).toMatchObject({ end: 'heard' })
  })

  it('is made again once, and no more, when the clip is heard as the start ends', async () => {
    const { clock } = await openTheApp()
    await comeBack()
    // Let in between the start's giving up on the clip and its look.
    phone.sessionTakes = 3050

    phone.tap()
    await pass(8000)

    expect(clock.heard).toBe(true)
    expect(starts().map((detail) => detail?.end)).toEqual(['unheard', 'sounds'])
  })

  it('has whoever asks for the sound wait until it is heard, and is not cut after', async () => {
    const { engine, clock } = await openTheApp()
    await comeBack()
    phone.sessionTakes = 5000
    phone.tap()
    let cuts = () => -1
    const heard = engine.resume().then(() => {
      cuts = cutsOf(clock)
      return clock.heard
    })

    await pass(10_000)

    expect(await heard).toBe(true)
    expect(cuts()).toBe(0)
  })

  it('is heard at the next press of play in Karaoke, where iOS refused the clip', async () => {
    const { clock } = await openTheApp()
    await comeBack()
    const refused = refuse()
    phone.tap()
    await pass(2000)
    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(false)
    expect(starts().at(-1)).toMatchObject({
      element: 'refused',
      end: 'unheard',
    })

    refused.mockRestore()
    phone.tap()
    await done(hearOutput(), 1000)

    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(true)
  })

  it('is never cut by a touch, which may be in the middle of a take', async () => {
    const { clock } = await openTheApp()
    // Another room's clock, at rest: every touch asks for that one as well.
    const other = new AudioContext()
    stops.push(installAudioUnlock(() => other))
    await done(other.suspend(), 100)
    await comeBack()
    const refused = refuse()
    phone.tap()
    await pass(2000)
    refused.mockRestore()
    const cuts = cutsOf(clock)

    for (let n = 0; n < 10; n += 1) {
      await done(other.suspend(), 100)
      phone.tap()
      await pass(1000)
    }

    expect(cuts()).toBe(0)
    expect(await moves(clock)).toBe(true)
  })

  it('is not cut by one press of play after another while the clip stays refused', async () => {
    const { clock } = await openTheApp()
    await comeBack()
    refuse()
    phone.tap()
    await pass(2000)
    const cuts = cutsOf(clock)

    for (let n = 0; n < 5; n += 1) {
      phone.tap()
      await done(hearOutput(), 1000)
    }

    expect(cuts()).toBe(0)
    expect(await moves(clock)).toBe(true)
  })

  it('waits for a clip that is neither heard nor refused, and plays without it', async () => {
    const { engine, clock } = await openTheApp()
    await comeBack()
    const pending = vi
      .spyOn(phone, 'play')
      .mockReturnValue(new Promise(() => undefined))
    phone.tap()
    await done(engine.resume(), 6000)
    expect([await moves(clock), clock.heard]).toEqual([true, false])

    pending.mockRestore()
    phone.tap()
    await done(hearOutput(), 1000)

    expect(clock.heard).toBe(true)
  })

  it('is made again with a song on the lock screen by its press of play, and no mere touch', async () => {
    stops.push(
      keepOutputAlive({
        element: soundAnElement,
        held: () => false,
        pressOnly: () => true,
        report: (event, detail) => {
          reports.push({ event, detail })
        },
      }),
    )
    const song = new AudioContext() as unknown as FakeClock
    await comeBack()
    const refused = refuse()
    pressedPlay()
    void song.resume()
    await pass(2000)
    expect([await moves(song), song.heard]).toEqual([true, false])
    refused.mockRestore()
    const cuts = cutsOf(song)

    phone.tap()
    await pass(1000)
    expect([cuts(), song.heard]).toEqual([0, false])

    pressedPlay()
    await done(hearOutput(), 1000)
    expect([cuts(), song.heard]).toEqual([1, true])
  })

  it('leaves a start that was heard alone, touch after touch', async () => {
    const { clock } = await openTheApp()
    await comeBack()
    phone.tap()
    await pass(1500)
    const cuts = cutsOf(clock)

    for (let n = 0; n < 5; n += 1) {
      phone.tap()
      await pass(1000)
    }

    expect(cuts()).toBe(0)
  })

  it('is asked for nothing on the way back: another app may be playing', async () => {
    await openTheApp()
    await comeBack()
    await pass(10_000)

    // Turned on, it would take that app's sound.
    expect(phone.sessionTakes).toBe(870)
    expect(starts()).toEqual([])
  })

  it('makes no start again for a singer who went before the clip was heard', async () => {
    const { clock } = await openTheApp()
    await comeBack()
    phone.sessionTakes = 5000
    phone.tap()
    await pass(3500)
    phone.leave()
    await pass(5000)

    expect(clock.state).not.toBe('running')
    expect(starts().filter((detail) => detail?.why === 'heard')).toEqual([])
    phone.comeBack()
    await pass(500)
    phone.tap()
    await pass(1500)
    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(true)
  })

  it('is heard by a singer who left while it waited and came straight back', async () => {
    const { engine, clock } = await openTheApp()
    await comeBack()
    phone.sessionTakes = 5000
    phone.tap()
    void engine.resume()
    await pass(1000)
    phone.leave()
    await pass(500)
    phone.comeBack()
    await pass(100)

    phone.tap()
    await done(engine.resume(), 8000)

    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(true)
    expect(starts().at(-1)).toMatchObject({ end: 'sounds' })
  })

  it('is heard, too, when the app was back within the same moment', async () => {
    const { engine, clock } = await openTheApp()
    await comeBack()
    phone.tap()
    void engine.resume()
    await pass(300)
    phone.leave()
    phone.comeBack()
    phone.tap()
    await done(engine.resume(), 3000)

    expect(await moves(clock)).toBe(true)
    expect(clock.heard).toBe(true)
  })
})

describe('an output that rested', () => {
  it('starts whole again after half a minute, with the app in front all along', async () => {
    const { clock } = await openTheApp()
    await done(clock.suspend(), 100)
    await pass(30_000)
    // The app's throwaway context, made to read the output's rate.
    await done(new AudioContext().close(), 100)

    phone.tap()
    void clock.resume()
    await pass(400)

    expect(await moves(clock)).toBe(true)
    expect(phone.output(48_000).alive).toBe(true)
  })

  it('starts at once after a short one', async () => {
    const { clock } = await openTheApp()
    await done(clock.suspend(), 100)
    await pass(2000)
    phone.played.length = 0

    void clock.resume()
    await pass(50)

    expect(clock.state).toBe('running')
    expect(phone.played).toEqual([])
  })
})

describe('an output that died', () => {
  it('is found at the next tap by a clock that stands, and started again', async () => {
    const { clock } = await openTheApp()
    phone.tap()
    await pass(2000)
    // Dead under a running clock, however it came about.
    phone.kill()
    await pass(5000)
    expect(await moves(clock)).toBe(false)

    phone.tap()
    await pass(100)
    phone.tap()
    await pass(1500)

    expect(await moves(clock)).toBe(true)
    expect(said('stands').at(0)?.detail).toMatchObject({ why: 'press' })
  })

  it('comes back at once from a press, when nobody had asked for it before', async () => {
    const { clock } = await openTheApp()
    // A call: iOS takes the clock and starts it again by itself as it ends.
    clock.interrupt()
    await pass(30_000)
    clock.release()
    await pass(3000)
    expect(clock.state).toBe('running')
    expect(await moves(clock)).toBe(false)

    phone.tap()
    await pass(600)

    expect(await moves(clock)).toBe(true)
  })

  it('comes back with no tap for a room that asks while its clock is looked at', async () => {
    const { clock } = await openTheApp()
    clock.interrupt()
    await pass(30_000)
    clock.release()
    await pass(100)
    // The mic allowed just now: the room wants its clock, which says it runs.
    let heard: boolean | null = null
    void clock.resume().then(() => {
      heard = clock.sounds
    })
    await pass(3000)

    // And hears back once it sounds, not before.
    expect(heard).toBe(true)
    expect(await moves(clock)).toBe(true)
    expect(said('stands').at(-1)?.detail).toMatchObject({ asked: true })
  })

  it('is thrown away when two starts leave it standing, and built new', async () => {
    const { engine, clock, onStuck } = await openTheApp()
    phone.wreck()
    await pass(3000)
    phone.tap()
    // The press that finds it dead has nothing to say it was refused: its
    // clock is closed under it, and nobody starts a closed one.
    await expect(done(start(engine), 8000)).resolves.toBeUndefined()

    expect(clock.state).toBe('closed')
    expect(said('built-new')).toHaveLength(1)
    expect(onStuck).not.toHaveBeenCalled()

    // The next thing that sounds has the engine build a new one.
    phone.tap()
    await done(start(engine), 1000)
    expect(clockOf(engine)).not.toBe(clock)
    expect(await moves(clockOf(engine))).toBe(true)
  })

  it('is closed by the time whoever asked for it hears back, slow as it goes', async () => {
    const { clock } = await openTheApp()
    phone.wreck()
    phone.closesIn = 1200
    let then = ''
    void restartOutput('song').then(() => {
      then = clock.state
    })
    await pass(9000)

    // Its owner looks here, and makes another.
    expect(then).toBe('closed')
  })

  it('is let go only with every clock closed, those at rest too', async () => {
    const { clock, onStuck } = await openTheApp()
    // A room's clock, parked by the room, and one that only reads a file.
    const parked = new AudioContext()
    await done(parked.resume(), 100)
    void parked.suspend()
    const reader = new AudioContext()
    await pass(100)
    phone.wreck()
    await pass(3000)
    phone.tap()
    await pass(8000)

    for (const one of [clock, parked, reader]) expect(one.state).toBe('closed')
    // Their owners start or close them as well, and hear of no error.
    await expect(done(reader.resume(), 100)).resolves.toBeUndefined()
    await expect(done(reader.close(), 100)).resolves.toBeUndefined()

    phone.tap()
    const next = new AudioContext()
    await done(next.resume(), 1000)
    expect(await moves(next)).toBe(true)
    expect(onStuck).not.toHaveBeenCalled()
  })

  it('takes one made meanwhile along, whose start is asked for: no error, no notice', async () => {
    const { onStuck } = await openTheApp()
    phone.wreck()
    phone.closesIn = 300
    void restartOutput('song')
    await vi.waitFor(() => {
      expect(said('built-new')).toHaveLength(1)
    }, 10_000)
    const made = new AudioContext()
    const asked = made.resume()
    await expect(done(asked, 1000)).resolves.toBeUndefined()
    expect(made.state).toBe('closed')

    phone.tap()
    const next = new AudioContext()
    await done(next.resume(), 1000)

    expect(await moves(next)).toBe(true)
    expect(onStuck).not.toHaveBeenCalled()
  })

  it('is a new trouble when it dies after a new one had come alive', async () => {
    const { onStuck } = await openTheApp()
    phone.wreck()
    await pass(3000)
    phone.tap()
    await pass(8000)
    expect(said('built-new')).toHaveLength(1)

    // No press, so its owner starts the next one alone, beside a microphone.
    phone.capture(true)
    await pass(100)
    const next = new AudioContext()
    void next.resume()
    await pass(3000)
    expect(await moves(next)).toBe(true)

    phone.wreck()
    await pass(3000)
    phone.tap()
    await pass(8000)
    expect(said('built-new')).toHaveLength(2)
    expect(onStuck).not.toHaveBeenCalled()
  })

  it('says so when a new one stands as well', async () => {
    const { engine, onStuck } = await openTheApp()
    const RealClock = AudioContext as unknown as new () => FakeClock
    phone.wreck()
    await pass(3000)
    phone.tap()
    await pass(100)
    phone.tap()
    await pass(6000)
    // Every clock made from now on stands too.
    vi.spyOn(
      Object.getPrototypeOf(RealClock.prototype) as FakeClock,
      'currentTime',
      'get',
    ).mockReturnValue(0)
    phone.tap()
    await done(start(engine), 8000)

    expect(onStuck).toHaveBeenCalledOnce()
  })
})

describe('what comes in with a start', () => {
  /** The song's clock, asked for a while ago, beside the engine's. */
  async function song(): Promise<FakeClock> {
    const clock = new AudioContext() as unknown as FakeClock
    await done(clock.resume(), 100)
    await pass(3000)
    return clock
  }

  it('not a clock another app interrupted, by a tap elsewhere; its own play takes it back', async () => {
    const { clock } = await openTheApp()
    const other = await song()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    // Another app still has the sound of this one.
    other.state = 'interrupted'

    phone.tap()
    await pass(1500)
    expect(await moves(clock)).toBe(true)
    expect(other.state).toBe('interrupted')

    phone.tap()
    void other.resume()
    await pass(1500)
    expect(await moves(other)).toBe(true)
  })

  it('one that a call took out of the start, once the sound is found again', async () => {
    const { clock } = await openTheApp()
    const { made } = make()
    await pass(3000)
    phone.kill()
    phone.tap()
    await pass(1550)
    expect(outputStarting()).toBe(true)
    made.interrupt()
    await pass(1000)
    made.release(false)
    expect(await moves(clock)).toBe(true)
    expect(made.state).toBe('suspended')

    phone.tap()
    await pass(500)

    expect(await moves(made)).toBe(true)
  })

  it('one that a call kept from a start for good: by the next press', async () => {
    stops.push(
      keepOutputAlive({ element: soundAnElement, held: () => false }),
      installAudioUnlock(() => null),
    )
    phone.tap()
    const { made } = make()
    await pass(3000)
    phone.kill()
    phone.tap()
    await pass(1550)
    made.interrupt()
    await pass(3000)
    made.release(false)
    await pass(1000)
    expect(made.state).toBe('suspended')

    phone.tap()
    await pass(500)

    expect(await moves(made)).toBe(true)
  })

  it('behind another app, the song a press on the lock screen is for, and nothing else', async () => {
    const { clock } = await openTheApp()
    const other = await song()
    phone.leave()
    await pass(30_000)

    // Nothing heard yet, so it starts dead, and is found so.
    phone.playsBehind = true
    pressedPlay()
    void other.resume()
    await pass(3500)

    expect(await moves(other)).toBe(true)
    expect(clock.state).not.toBe('running')
  })

  /** A clock made now, and every state it says from here on. */
  function make() {
    const made = new AudioContext() as unknown as FakeClock
    const states: string[] = []
    made.addEventListener('statechange', () => {
      states.push(made.state)
    })
    return { made, states }
  }

  // A sound of the glass game gives up when its clock stops under it.
  it('one made while the output starts: in once, and never out again', async () => {
    const { clock } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    phone.tap()
    // One the start still brings in, and one after that, on the look.
    const early = make()
    early.made.createGain()
    await pass(150)
    const late = make()
    await pass(500)

    expect(await moves(clock)).toBe(true)
    expect(await moves(early.made)).toBe(true)
    expect(await moves(late.made)).toBe(true)
    expect([early.states, late.states]).toEqual([['running'], ['running']])
    expect(said('start').at(-1)?.detail).toMatchObject({
      attempt: 1,
      end: 'sounds',
    })
  })

  it('one made at any moment of a start: no start more for it', async () => {
    await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    const starts = said('start').length
    phone.tap()
    const all = []
    for (let ms = 0; ms < 250; ms += 1) {
      all.push(make())
      await pass(1)
    }
    await pass(500)

    expect(said('start')).toHaveLength(starts + 1)
    expect(all.map(({ states }) => states.join())).toEqual(
      all.map(() => 'running'),
    )
  })

  it('one made on the way back, by the first tap, and never by WebKit before it', async () => {
    const { clock } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    const { made, states } = make()
    await pass(3000)
    expect(states).toEqual([])

    phone.tap()
    await pass(500)
    expect(await moves(made)).toBe(true)
    expect(await moves(clock)).toBe(true)
  })

  it('one made by a press, when its owner leaves the start to WebKit', async () => {
    stops.push(
      keepOutputAlive({
        element: soundAnElement,
        held: () => false,
      }),
    )
    phone.tap()
    const first = make().made
    await pass(500)

    expect(await moves(first)).toBe(true)
  })

  it('one its owner leaves to WebKit, made long after a tap: by the next', async () => {
    stops.push(
      keepOutputAlive({
        element: soundAnElement,
        held: () => false,
      }),
      installAudioUnlock(() => null),
    )
    phone.tap()
    await pass(3000)
    const { made } = make()
    await pass(1000)
    expect(made.state).toBe('suspended')

    phone.tap()
    await pass(500)

    expect(await moves(made)).toBe(true)
  })

  it('with a song at rest on the lock screen: by a press of play, and no mere touch', async () => {
    stops.push(
      keepOutputAlive({
        element: soundAnElement,
        held: () => false,
        pressOnly: () => true,
      }),
    )
    const before = make().made
    await pass(3000)
    phone.tap()
    const under = make().made
    await pass(1500)
    expect(phone.played).toEqual([])
    expect([before.state, under.state]).toEqual(['suspended', 'suspended'])

    pressedPlay()
    const by = make().made
    await pass(500)

    for (const made of [before, under, by]) {
      expect(await moves(made)).toBe(true)
    }
  })

  it('not one only made to be read, and closed at once', async () => {
    await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    const starts = said('start').length
    phone.played.length = 0
    const { made } = make()
    await expect(done(made.close(), 100)).resolves.toBeUndefined()
    await pass(1000)

    expect(said('start')).toHaveLength(starts)
    expect(phone.played).toEqual([])
  })

  it('one that takes a second and more to come up, as a speaker asleep does', async () => {
    const { clock } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    phone.startsIn = 1400
    phone.tap()
    await pass(4000)

    expect(await moves(clock)).toBe(true)
    expect(said('start').map(({ detail }) => detail?.end)).toEqual([
      'sounds',
      'sounds',
    ])
  })
})

describe('what the keeper leaves alone', () => {
  it('a clock that stands while the sound moves to another output', async () => {
    let moving = false
    const { clock } = await openTheApp({ moving: () => moving })
    await pass(3000)
    let changed = 0
    clock.addEventListener('statechange', () => {
      changed += 1
    })

    // Headphones put on: three seconds of nothing, and it goes on.
    moving = true
    phone.kill()
    phone.tap()
    await pass(1500)
    // Karaoke's own watch on its song, which waits as well.
    expect(outputStarting()).toBe(true)
    void restartOutput('song')
    await pass(1500)
    phone.output(48_000).alive = true
    await pass(500)
    moving = false
    await pass(3000)

    expect(await moves(clock)).toBe(true)
    expect(changed).toBe(0)
    expect(said('stands')).toEqual([])
  })

  it('a sound that plays: a clock that joins it starts at once', async () => {
    const { clock } = await openTheApp()
    let rested = 0
    clock.addEventListener('statechange', () => {
      rested += 1
    })

    const other = new AudioContext()
    void other.resume()
    await pass(20)

    expect(other.state).toBe('running')
    expect(await moves(other)).toBe(true)
    await pass(2000)
    expect(rested).toBe(0)
  })

  it('a note asked for just after the app went: nothing starts behind another app', async () => {
    const { engine, clock } = await openTheApp()
    phone.tap()
    await pass(100)
    phone.leave()
    // The lock screen could start it now, and nobody pressed there.
    phone.playsBehind = true
    void engine.resume()
    await pass(1000)

    expect(clock.state).not.toBe('running')
  })

  it('a clock the app had rest: it stays so through a restart', async () => {
    const { clock } = await openTheApp()
    const quiet = new AudioContext()
    await done(quiet.resume(), 100)
    void quiet.suspend()
    await pass(100)

    void restartOutput('test')
    await pass(2000)

    expect(quiet.state).toBe('suspended')
    expect(await moves(clock)).toBe(true)
  })

  it('a song kept playing behind another app', async () => {
    let held = false
    const { clock } = await openTheApp({ held: () => held })
    held = true
    clock.loud = true
    phone.begin(clock)
    phone.playsBehind = true
    const before = clock.currentTime

    phone.leave()
    await pass(60_000)
    phone.comeBack()
    await pass(3000)

    expect(clock.currentTime - before).toBeCloseTo(63, 0)
    expect(said('stands')).toEqual([])
  })

  /** Every state `clock` says from here on. */
  function statesOf(clock: FakeClock): string[] {
    const states: string[] = []
    clock.addEventListener('statechange', () => {
      states.push(clock.state)
    })
    return states
  }

  it.each([
    ['only a tap', () => null],
    ['one that makes a clock', () => new AudioContext()],
    [
      'one that starts a clock',
      () => {
        const made = new AudioContext()
        void made.resume()
        return made
      },
    ],
  ])('that song, under the first tap on the way back: %s', async (_, does) => {
    let held = false
    const { clock } = await openTheApp({ held: () => held })
    held = true
    clock.loud = true
    phone.begin(clock)
    phone.playsBehind = true
    phone.leave()
    await pass(60_000)
    const states = statesOf(clock)

    phone.comeBack()
    phone.tap()
    const made = does()
    await pass(3000)

    expect(states).toEqual([])
    expect(await moves(clock)).toBe(true)
    if (made !== null) expect(await moves(made)).toBe(true)
  })

  it('a clock that WebKit starts again as a call ends, moments after a press', async () => {
    const { clock } = await openTheApp()
    phone.tap()
    const states = statesOf(clock)
    clock.interrupt()
    await pass(500)
    clock.release()
    await pass(3000)

    expect(states).toEqual(['interrupted', 'suspended', 'running'])
    expect(await moves(clock)).toBe(true)
  })

  it('a start given up as the app goes: nothing runs behind another app', async () => {
    const { clock } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    await pass(500)
    phone.tap()
    await pass(60)
    phone.leave()
    await pass(3000)

    expect(clock.state).not.toBe('running')
    phone.comeBack()
    await pass(500)
    phone.tap()
    await pass(1500)
    expect(await moves(clock)).toBe(true)
  })

  it('a start given up by a quick look at another app: the next tap makes it', async () => {
    const { engine, clock } = await openTheApp()
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    phone.tap()
    void start(engine)
    await pass(60)
    phone.leave()
    await pass(100)
    phone.comeBack()
    await pass(3000)
    expect(clock.state).toBe('suspended')

    phone.tap()
    await pass(500)

    expect(await moves(clock)).toBe(true)
  })

  it('AirPlay: no element plays beside the clocks', async () => {
    const { clock } = await openTheApp()
    checkBeforeEachStart(() => false)
    keepUnlockClipQuiet(true)
    phone.leave()
    await pass(30_000)
    phone.comeBack()
    await pass(500)
    phone.played.length = 0
    const beside: string[] = []
    const play = phone.play.bind(phone)
    vi.spyOn(phone, 'play').mockImplementation(async (element, seconds) => {
      beside.push(...phone.clocks.map(({ state }) => state))
      return play(element, seconds)
    })
    phone.tap()
    // The first start has none, and stands; the second lets the clip play
    // out before the clocks come in, and after they have gone.
    await pass(4000)

    expect(await moves(clock)).toBe(true)
    expect(phone.played).toHaveLength(1)
    expect(beside).toEqual(['suspended'])
  })

  it('the web: no keeper, no change to a clock', () => {
    expect(outputKept()).toBe(false)
    const clock = new AudioContext()
    expect(Object.hasOwn(clock, 'resume')).toBe(false)
  })
})
