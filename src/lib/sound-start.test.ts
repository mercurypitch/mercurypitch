// ============================================================
// A start of sound on an iPhone's browser, made so that it is heard
// ============================================================
//
// The owner's Interval Trainer on the website (Firefox, iPhone 11 Pro): Merc
// silent from Start on. No desk browser goes silent this way, so the starts
// here run on the phone the app's own keeper is tested on
// (ios-sound.fixture.ts). Started with nothing heard, its one output stands,
// and every clock on it says that it runs. Started with the page's audio
// session, and not after something was heard, its clocks move in silence.

import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsIphone, timeRests, useIphoneMic, } from '@/tests/helpers/iphone-navigator'
import type { FakeClock, FakePhone } from './ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from './ios-sound.fixture'
import type { MicManager } from './mic-manager'

/** The rate every clock of the phone runs at. */
const RATE = 48_000

let phone: FakePhone
let restoreNavigator: () => void
/** What was asked of the page's clocks, in order. */
let asked: string[]
/** What the audio record has of it, by event. */
let recorded: () => string[]
/** The page's microphone. */
let mic: MicManager

/** The module as a page has just loaded it: nothing given up, listed or seen. */
const load = async () => {
  vi.resetModules()
  const { audioDiagnosticEntries } = await import('./audio-diagnostics')
  recorded = () => audioDiagnosticEntries().map((entry) => entry.event)
  mic = (await import('./mic-manager')).micManager
  const start = await import('./sound-start')
  start.knowTheMic(mic)
  return start
}

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** The answer of `work`, and how long it took of the phone's time. */
async function timed<T>(
  work: Promise<T>,
): Promise<{ answer: T; took: number }> {
  const from = performance.now()
  let took = Number.NaN
  const answered = work.then((answer) => {
    took = performance.now() - from
    return answer
  })
  await pass(20_000)
  return { answer: await answered, took }
}

/** A clock named `name`, which WebKit starts by itself a moment later. */
async function made(name: string): Promise<FakeClock> {
  const clock = new AudioContext() as unknown as FakeClock
  for (const what of ['suspend', 'resume'] as const) {
    const real = clock[what].bind(clock)
    clock[what] = async () => {
      asked.push(`${name} ${what}`)
      return real()
    }
  }
  await pass(20)
  return clock
}

/** One that stands, and says it runs: started with nothing heard. */
const standing = made

/** One that is heard: something was heard before it. */
async function running(name: string): Promise<FakeClock> {
  void phone.play({}, 0.1)
  await pass(50)
  return made(name)
}

/** One a first start has made over, which is trusted from then on. */
async function trusted(
  name: string,
  soundRuns: (clock: AudioContext) => Promise<boolean>,
): Promise<FakeClock> {
  const clock = await running(name)
  await Promise.all([soundRuns(context(clock)), pass(500)])
  asked.length = 0
  phone.played.length = 0
  return clock
}

const context = (clock: FakeClock): AudioContext =>
  clock as unknown as AudioContext

/** The mic opened by `owner`, or let go of and closed. */
const openMic = async (owner = 'drill'): Promise<void> => {
  await mic.acquire(owner)
}
const closeMic = async (owner = 'drill'): Promise<void> => {
  mic.release(owner)
  await pass(3000)
}

/** The phone takes starts again after `wreck()`. */
const mend = (): void => {
  phone.output(RATE).broken = false
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  restoreNavigator = actAsIphone()
  phone = usePhone()
  useIphoneMic(phone)
  asked = []
})

afterEach(async () => {
  await mic.forceReleaseAll()
  restoreNavigator()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("a visit's first start", () => {
  /** The tap, with the mic open `micMs` later, and then the wait. */
  const start = async (micMs: number) => {
    const { knowEveryClock, pressStart, soundRuns } = await load()
    knowEveryClock()
    let clock: FakeClock | null = null
    pressStart(() => {
      clock ??= new AudioContext() as unknown as FakeClock
      return context(clock)
    })
    await pass(micMs)
    const engine = clock as unknown as FakeClock
    const early = { moves: engine.sounds, heard: engine.heard }
    const { answer, took } = await timed(soundRuns(context(engine)))
    return { early, answer, took, heard: engine.heard }
  }

  it.each([30, 115, 400])(
    'is heard though its clock moved in silence: the audio session took %i ms',
    async (sessionTakes) => {
      phone.sessionTakes = sessionTakes

      const { early, answer, took, heard } = await start(sessionTakes + 50)

      expect(early).toEqual({ moves: true, heard: false })
      expect([answer, heard]).toEqual([true, true])
      expect(took).toBeLessThan(300)
    },
  )

  it('waits for the audio session however slow iOS is', async () => {
    phone.sessionTakes = 1500

    const { early, answer, heard } = await start(60)

    expect(early).toEqual({ moves: false, heard: false })
    expect([answer, heard]).toEqual([true, true])
  })

  it('is made over on a clock that is heard as well, in a moment', async () => {
    const { soundRuns } = await load()
    const clock = await running('engine')

    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(took).toBeLessThan(200)
    expect(asked).toEqual(['engine suspend', 'engine resume'])
    expect(clock.heard).toBe(true)
  })

  it('has the clip heard before its clocks come in', async () => {
    const { soundRuns } = await load()
    const clock = await running('engine')
    phone.played.length = 0
    let playedBefore = 0
    clock.addEventListener('statechange', () => {
      if (clock.state === 'suspended') playedBefore = phone.played.length
    })

    await timed(soundRuns(context(clock)))

    expect(playedBefore).toBe(1)
  })

  it('leaves a clock that moves as it is where iOS refuses the clip', async () => {
    const { soundRuns } = await load()
    const clock = await running('engine')
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValue(new DOMException('no', 'NotAllowedError'))

    const first = await timed(soundRuns(context(clock)))
    const second = await timed(soundRuns(context(clock)))

    expect([first.answer, second.answer]).toEqual([true, true])
    // Stopped with nothing heard, it could only come in dead.
    expect(asked).toEqual([])
    expect(clock.heard).toBe(true)
    // Nor is it trusted: the next start asks for the clip again.
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('starts one that stands over even so: the mic is heard as well', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(
      new DOMException('no', 'NotAllowedError'),
    )
    phone.capture(true)

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(clock.heard).toBe(true)
  })

  it('goes on without a clip that is never heard, after a while', async () => {
    const { soundRuns } = await load()
    const clock = await running('engine')
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockReturnValue(
      new Promise(() => undefined),
    )

    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(took).toBeGreaterThanOrEqual(3000)
    expect(took).toBeLessThan(3500)
    expect(asked).toEqual([])
  })
})

describe('a clock that was started well', () => {
  it('is only looked at after that, which costs a start a blink', async () => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)

    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(took).toBeLessThanOrEqual(50)
    expect([...asked, ...phone.played]).toEqual([])
    expect(recorded()).toEqual(['started over', 'moves'])
  })

  it('is only looked at while the mic stays as it is, whoever else has it', async () => {
    const { soundRuns } = await load()
    await openMic()
    const clock = await trusted('engine', soundRuns)

    await openMic('meter')
    await closeMic('meter')
    await timed(soundRuns(context(clock)))

    expect(asked).toEqual([])
    expect(recorded()).toEqual(['started over', 'moves'])
  })

  it('takes in one that joins it, though it was never started over', async () => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)
    const joined = await made('room')

    const { took } = await timed(soundRuns(context(joined)))
    // The one it joined rests, and the other plays on.
    await Promise.all([clock.suspend(), pass(20)])
    asked.length = 0
    const alone = await timed(soundRuns(context(joined)))

    expect(took).toBeLessThanOrEqual(50)
    expect(alone.took).toBeLessThanOrEqual(50)
    expect(asked).toEqual([])
    expect(joined.heard).toBe(true)
  })

  it('is no word for one that joins while it is at rest', async () => {
    const { knowEveryClock, soundRuns } = await load()
    knowEveryClock()
    const clock = await running('engine')
    const stuck = await made('stuck')
    stuck.resume = () => new Promise<void>(() => undefined)
    // Both are started over, and the second never comes in again.
    await timed(soundRuns(context(clock)))
    await Promise.all([clock.suspend(), pass(20)])

    // It moves, as one does that comes in too early with the session.
    await timed(soundRuns(context(await running('room'))))

    expect(stuck.state).toBe('suspended')
    expect(recorded()).toEqual(['started over', 'started over'])
  })

  it('says nothing of a clock of another rate, whose output is its own', async () => {
    const { soundRuns } = await load()
    await trusted('engine', soundRuns)
    const other = new AudioContext({
      sampleRate: 16_000,
    }) as unknown as FakeClock
    await pass(20)

    await timed(soundRuns(context(other)))

    expect(recorded()).toEqual(['started over', 'started over'])
  })

  it.each([
    [
      'the page had it rest',
      async (clock: FakeClock) => {
        await Promise.all([clock.suspend(), pass(20)])
        await Promise.all([clock.resume(), pass(20)])
      },
    ],
    [
      'the page was away',
      async () => {
        phone.leave()
        await pass(500)
        phone.comeBack()
        await pass(500)
      },
    ],
    [
      'the page was away and its clock ran on',
      async () => {
        phone.playsBehind = true
        phone.leave()
        await pass(500)
        phone.comeBack()
        await pass(500)
      },
    ],
    // iOS moves the page to another audio session, both times.
    ['the mic opened', async () => openMic()],
    [
      'the mic opened and closed',
      async () => {
        await openMic()
        await closeMic()
      },
    ],
  ])('is started over once more after %s', async (_what, rest) => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)

    await rest(clock)
    asked.length = 0
    await timed(soundRuns(context(clock)))

    expect(asked).toEqual(['engine suspend', 'engine resume'])
    expect(clock.heard).toBe(true)
  })
})

describe('a mic that opens in the middle of a look', () => {
  /** "Hear it first", and Start a moment after it. */
  const lookTwice = async (
    soundRuns: (clock: AudioContext) => Promise<boolean>,
    clock: FakeClock,
    after: number,
  ) => {
    const demo = soundRuns(context(clock))
    await pass(after)
    await openMic()
    const drill = soundRuns(context(clock))
    await pass(5000)
    return [await demo, await drill]
  }
  const twice = ['engine suspend', 'engine resume']

  it.each([
    ['is started over', 60],
    ['has come in again', 140],
  ])('has the clock started over for it when it %s', async (_what, after) => {
    const { soundRuns } = await load()
    const clock = await running('engine')

    const answers = await lookTwice(soundRuns, clock, after)

    expect(answers).toEqual([true, true])
    expect(asked).toEqual([...twice, ...twice])
    expect(clock.heard).toBe(true)
  })

  it('ends the trust such a look began with', async () => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)

    const answers = await lookTwice(soundRuns, clock, 10)

    expect(answers).toEqual([true, true])
    expect(asked).toEqual(twice)
  })

  it('gives a sound past help no more than its two tries', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    phone.wreck()

    const answers = await lookTwice(soundRuns, clock, 60)

    expect(answers).toEqual([false, false])
    expect(asked).toEqual([...twice, ...twice])
  })
})

describe('a clock looked at as a start is made', () => {
  it('is started over when it stands, something heard first, and sounds', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    expect([clock.state, clock.sounds]).toEqual(['running', false])

    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(took).toBeLessThan(300)
    expect(asked).toEqual(['engine suspend', 'engine resume'])
    expect(recorded()).toEqual(['started over'])
    expect(clock.heard).toBe(true)
  })

  it('is started over when it stands though it was started well', async () => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)
    phone.kill()

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(asked).toEqual(['engine suspend', 'engine resume'])
    expect(clock.heard).toBe(true)
  })

  it('takes the page’s other running clocks to rest with it', async () => {
    const { knowEveryClock, soundRuns } = await load()
    knowEveryClock()
    const clock = await standing('engine')
    const blips = await made('blips')
    const atRest = await made('at rest')
    await Promise.all([atRest.suspend(), pass(20)])
    asked.length = 0

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(asked).toEqual([
      'engine suspend',
      'blips suspend',
      'engine resume',
      'blips resume',
    ])
    expect([blips.heard, atRest.state]).toEqual([true, 'suspended'])
  })

  it.each([
    ['it', 'room'],
    ['another of the page', 'engine'],
  ])('keeps its rest whole, whoever asks for %s', async (_which, name) => {
    const { knowEveryClock, soundRuns } = await load()
    knowEveryClock()
    const clocks = {
      room: await standing('room'),
      engine: await made('engine'),
    }
    phone.wreck()
    const rests = Object.values(clocks).map(timeRests)

    void soundRuns(context(clocks.room))
    for (let ms = 0; ms < 5000; ms += 20) {
      void clocks[name as keyof typeof clocks].resume()
      await pass(20)
    }

    expect(rests.map((of) => of.length)).toEqual([2, 2])
    for (const of of rests) expect(of[1]).toBeGreaterThanOrEqual(300)
  })

  it('is there for who asked as soon as its rest is over', async () => {
    const { soundRuns } = await load()
    const clock = await running('engine')
    void soundRuns(context(clock))
    while (clock.state === 'running') await pass(5)

    const got = timed(clock.resume().then(() => clock.state))

    expect(await got).toEqual({ answer: 'running', took: expect.any(Number) })
    expect((await got).took).toBeLessThan(50)
  })

  it('is asked for inside the tap once more after its rest', async () => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)
    const { resume } = clock
    await Promise.all([clock.suspend(), pass(20)])
    await Promise.all([soundRuns(context(clock)), pass(500)])
    await Promise.all([clock.suspend(), pass(20)])
    asked.length = 0

    const woken = clock.resume()

    expect(asked).toEqual(['engine resume'])
    // The wait is put before it once, however often it was started over.
    expect(clock.resume).toBe(resume)
    await Promise.all([woken, pass(20)])
    expect(clock.state).toBe('running')
  })

  it('stays silent while a clock made before the list keeps the output going', async () => {
    const { knowEveryClock, soundRuns } = await load()
    await made('unlisted')
    knowEveryClock()
    const clock = await standing('engine')

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(false)
  })

  it('is given up after two tries', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    phone.wreck()

    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(false)
    expect(took).toBeLessThan(7000)
    expect(asked).toEqual([
      'engine suspend',
      'engine resume',
      'engine suspend',
      'engine resume',
    ])
    expect(recorded()).toEqual(['started over', 'started over', 'still stands'])
  })

  it('counts as past help until a start goes well again', async () => {
    const { soundPastHelp, soundRuns } = await load()
    const clock = await standing('engine')
    const atFirst = soundPastHelp()

    phone.wreck()
    await timed(soundRuns(context(clock)))
    const gaveUp = soundPastHelp()
    mend()
    await timed(soundRuns(context(clock)))

    expect([atFirst, gaveUp, soundPastHelp()]).toEqual([false, true, false])
  })

  it('is brought back by the second try when the first came too soon', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    phone.wreck()
    setTimeout(mend, 500)

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(recorded()).toEqual(['started over', 'started over'])
    expect(clock.heard).toBe(true)
  })

  it('does not keep a start waiting for an answer WebKit never gives', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    const never = new Promise<void>(() => undefined)
    clock.suspend = () => never
    clock.resume = () => never

    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(false)
    expect(took).toBeLessThan(8000)
  })

  it('is never touched while a call or another app has the sound', async () => {
    const { soundRuns } = await load()
    const clock = await running('engine')
    clock.interrupt()
    phone.played.length = 0

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    // Nor does the clip take the sound from whoever has it.
    expect([...asked, ...phone.played]).toEqual([])
  })

  it('is left to stand behind another page', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    phone.playsBehind = true
    phone.leave()

    const { answer } = await timed(soundRuns(context(clock)))

    expect([clock.state, answer]).toEqual(['running', true])
    expect([...asked, ...phone.played]).toEqual([])
  })

  it('is left alone from the moment the page goes behind another', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')
    phone.wreck()
    phone.playsBehind = true

    const answer = soundRuns(context(clock))
    await pass(1000)
    const played = phone.played.length
    phone.leave()
    await pass(10_000)

    // It still stands, and nobody is there to be told.
    expect(await answer).toBe(true)
    expect(recorded()).not.toContain('still stands')
    // Nor does the clip take the sound from whatever has it now.
    expect(phone.played).toHaveLength(played)
  })

  it('is looked at once for two who ask at the same time', async () => {
    const { soundRuns } = await load()
    const clock = await standing('engine')

    const { answer } = await timed(
      Promise.all([soundRuns(context(clock)), soundRuns(context(clock))]),
    )

    expect(answer).toEqual([true, true])
    expect(asked).toEqual(['engine suspend', 'engine resume'])
  })

  it('tells the time in steps on a slow output, and is given the time of two', async () => {
    const { soundRuns } = await load()
    const clock = await trusted('engine', soundRuns)
    const exact = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(Object.getPrototypeOf(clock)),
      'currentTime',
    )?.get
    Object.defineProperties(clock, {
      baseLatency: { value: 0.4 },
      currentTime: {
        get: () => Math.floor((exact?.call(clock) as number) / 0.6) * 0.6,
      },
    })
    // Asked just after a step, so that the next one is furthest away.
    const step = clock.currentTime
    while (clock.currentTime === step) await pass(5)

    const { answer } = await timed(soundRuns(context(clock)))

    expect(answer).toBe(true)
    expect(asked).toEqual([])
  })
})

describe('the list of the page’s clocks', () => {
  it('hands each module the browser’s own clock, made as it asked', async () => {
    const { knowEveryClock } = await load()
    const Own = AudioContext
    knowEveryClock()

    const clock = new AudioContext({ sampleRate: 44_100 })

    expect(AudioContext).not.toBe(Own)
    expect([clock instanceof Own, clock instanceof AudioContext]).toEqual([
      true,
      true,
    ])
    expect(clock.sampleRate).toBe(44_100)
  })

  it('leaves a browser that guards its AudioContext as it is', async () => {
    const { knowEveryClock, soundRuns } = await load()
    const Own = AudioContext
    Object.defineProperty(globalThis, 'AudioContext', {
      configurable: true,
      value: Own,
      writable: false,
    })

    knowEveryClock()
    const clock = await standing('engine')
    const { answer } = await timed(soundRuns(context(clock)))

    expect(AudioContext).toBe(Own)
    expect(answer).toBe(true)
  })

  it('is begun by the page before it draws anything', () => {
    const entry = readFileSync('src/index.tsx', 'utf8')
    const begun = entry.indexOf('\nknowEveryClock()\n')

    expect(begun).toBeGreaterThan(-1)
    expect(begun).toBeLessThan(entry.indexOf('render('))
  })
})

describe('a press of play', () => {
  it('takes the audio session and then the clock, all inside the tap', async () => {
    const { pressStart } = await load()
    const clock = await made('engine')
    await Promise.all([clock.suspend(), pass(20)])
    asked.length = 0
    let playedBefore = 0

    pressStart(() => {
      playedBefore = phone.played.length
      return context(clock)
    })

    expect(playedBefore).toBe(1)
    expect(asked).toEqual(['engine resume'])
  })
})

describe('a clock in use', () => {
  /** Looks as often as the practice engine does, for `ms`. */
  const watch = async (
    looks: () => boolean,
    ms: number,
  ): Promise<number | null> => {
    for (let at = 0; at <= ms; at += 160) {
      if (looks()) return at
      await pass(160)
    }
    return null
  }

  it('is told of once it has stood for half a second', async () => {
    const { soundStands } = await load()
    const clock = await running('engine')
    const looks = (): boolean => soundStands(context(clock))
    expect(await watch(looks, 5000)).toBeNull()

    phone.kill()
    const told = await watch(looks, 5000)

    expect(clock.state).toBe('running')
    expect(told).toBeGreaterThanOrEqual(480)
    expect(told).toBeLessThanOrEqual(800)
  })

  it('is not judged across a time nobody looked', async () => {
    const { soundStands } = await load()
    const clock = await running('engine')
    soundStands(context(clock))
    phone.kill()

    await pass(3000)

    // The first look after a gap starts afresh.
    expect(soundStands(context(clock))).toBe(false)
  })

  it('is left in peace while it is seen to, and once it was given up', async () => {
    const { soundRuns, soundStands } = await load()
    const clock = await standing('engine')
    phone.wreck()
    const looks = (): boolean => soundStands(context(clock))

    const run = soundRuns(context(clock))
    const during = await watch(looks, 3000)
    await pass(10_000)
    const gaveUp = await run
    const after = await watch(looks, 5000)

    expect([during, gaveUp, after]).toEqual([null, false, null])
  })

  it('is told of again once it has moved since', async () => {
    const { soundRuns, soundStands } = await load()
    const clock = await standing('engine')
    phone.wreck()
    await timed(soundRuns(context(clock)))
    mend()
    // It moves once more: the page had it rest, with something heard since.
    void phone.play({}, 0.1)
    await Promise.all([clock.suspend(), pass(100)])
    await Promise.all([clock.resume(), pass(20)])
    const looks = (): boolean => soundStands(context(clock))
    const whileItMoves = await watch(looks, 1000)

    phone.kill()

    expect(whileItMoves).toBeNull()
    expect(await watch(looks, 5000)).not.toBeNull()
  })

  it('says nothing of a clock at rest', async () => {
    const { soundStands } = await load()
    const clock = await made('engine')
    await Promise.all([clock.suspend(), pass(20)])

    expect(await watch(() => soundStands(context(clock)), 3000)).toBeNull()
  })
})

describe('where a clock cannot stand', () => {
  it('counts an iPad’s browser as an iPhone’s: it is WebKit too', async () => {
    restoreNavigator()
    restoreNavigator = actAsIpad()
    const { soundMayStand } = await load()

    expect(soundMayStand()).toBe(true)
  })

  it('answers at once and touches nothing in any other browser', async () => {
    restoreNavigator()
    const {
      knowEveryClock,
      pressStart,
      soundMayStand,
      soundRuns,
      soundStands,
    } = await load()
    const Own = AudioContext
    const clock = await standing('engine')
    const ensure = vi.fn(() => context(clock))

    knowEveryClock()
    pressStart(ensure)
    const { answer, took } = await timed(soundRuns(context(clock)))

    expect(soundMayStand()).toBe(false)
    expect({ answer, took }).toEqual({ answer: true, took: 0 })
    expect(soundStands(context(clock))).toBe(false)
    expect(ensure).not.toHaveBeenCalled()
    expect(AudioContext).toBe(Own)
    expect([...phone.played, ...asked, ...recorded()]).toEqual([])
  })

  it('leaves the iPhone app to its own keeper of the output', async () => {
    vi.doMock('./native-build', () => ({ IS_NATIVE_BUILD: true }))
    const { soundMayStand, soundRuns } = await load()
    const clock = await standing('engine')

    const { answer } = await timed(soundRuns(context(clock)))
    vi.doUnmock('./native-build')

    expect(soundMayStand()).toBe(false)
    expect(answer).toBe(true)
    expect(asked).toEqual([])
  })
})
