// ============================================================
// The practice mic on an iPhone's browser: heard before the first note
// ============================================================
//
// Every drill, Sing and the voice tests open the mic through one door, and
// the notes they then play sound on the same clock the mic is heard on. On
// an iPhone the tap lets that clock in too early to be heard, so the sound is
// started once more when the mic is open, looked at from then on, and a run
// that plays a note waits for it. The engines and the mic manager are the
// page's own; the phone goes silent as the owner's did (ios-sound.fixture.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notifications, removeNotification } from '@/stores/notifications-store'
import { actAsIphone, useIphoneMic } from '@/tests/helpers/iphone-navigator'
import { AudioEngine } from './audio-engine'
import type { FakeClock, FakePhone } from './ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from './ios-sound.fixture'
import { micManager } from './mic-manager'
import { PracticeEngine } from './practice-engine'
import { soundStandsNotice } from './sound-start'

let phone: FakePhone
let restoreNavigator: () => void

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** The page's practice engine, as a visit finds it: nothing made yet. */
const practise = (): PracticeEngine => new PracticeEngine(new AudioEngine())

/** The engine's clock, once a start has made it. */
const clock = (): FakeClock => phone.clocks[0]

/** `work` with a flag for whether it is over yet. */
function watched<T>(work: Promise<T>) {
  const state = { over: false, answer: undefined as T | undefined }
  void work.then((answer) => {
    state.over = true
    state.answer = answer
  })
  return state
}

/** A run's frames, 60 a second, for `ms`. */
const frames = async (engine: PracticeEngine, ms: number): Promise<void> => {
  for (let at = 0; at < ms; at += 16) {
    engine.update()
    await pass(16)
  }
}

/** The two ways a tap's clock comes in too early, and how long iOS takes to
 *  turn the page's audio session on for each (ios-sound.fixture.ts). */
const TOO_EARLY = [
  ['stands', 0],
  ['moves in silence', 80],
] as const

const said = (): string[] =>
  notifications().map((notice) => `${notice.type}: ${notice.message}`)

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  restoreNavigator = actAsIphone()
  phone = usePhone()
  useIphoneMic(phone)
})

afterEach(async () => {
  // The visit is over, and so is what its page knew of its clocks.
  phone.leave()
  await micManager.forceReleaseAll()
  restoreNavigator()
  for (const notice of [...notifications()]) removeNotification(notice.id)
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the practice mic on an iPhone's browser", () => {
  it.each(TOO_EARLY)(
    'is open at once where its clock %s, and has the sound started beside it',
    async (_how, sessionTakes) => {
      phone.sessionTakes = sessionTakes
      const engine = practise()
      const start = watched(engine.startMic())

      await pass(sessionTakes + 50)
      const early = [start.answer, engine.isMicActive(), clock().heard]
      await pass(2000)

      expect(early).toEqual([true, true, false])
      expect(clock().heard).toBe(true)
      expect(said()).toEqual([])
    },
  )

  it.each(TOO_EARLY)(
    "keeps a visit's first note until it is heard, where its clock %s",
    async (_how, sessionTakes) => {
      phone.sessionTakes = sessionTakes
      const engine = practise()
      await Promise.all([engine.startMic(), pass(sessionTakes + 50)])
      const ready = watched(engine.soundReady())

      await pass(50)
      const early = [ready.over, clock().state, clock().heard]
      await pass(2000)

      expect(early).toEqual([false, 'running', false])
      expect([ready.answer, clock().heard]).toEqual([true, true])
    },
  )

  it('takes the audio session inside the tap, before anything is waited for', () => {
    void practise().startMic()

    // iOS lets a page take it from within a tap alone.
    expect(phone.played).toHaveLength(1)
  })

  it.each([
    ['has not closed since', 1000, true],
    ['closed and opens again', 20_000, false],
  ])(
    'keeps the next note a blink where the mic %s',
    async (_what, off, blink) => {
      const engine = practise()
      await Promise.all([engine.startMic(), pass(1000)])
      engine.stopMic()
      await pass(off)
      await Promise.all([engine.startMic(), pass(10)])
      const ready = watched(engine.soundReady())

      await pass(40)
      const soon = ready.over
      await pass(1000)

      expect(soon).toBe(blink)
      expect([ready.answer, clock().heard]).toEqual([true, true])
    },
  )

  it('says once that the sound did not start, whoever asked', async () => {
    const engine = practise()
    phone.wreck()
    const start = watched(engine.startMic())
    const alsoAsked = watched(engine.startSound())

    await pass(7000)
    await frames(engine, 3000)

    expect([start.answer, alsoAsked.answer]).toEqual([true, false])
    expect(said()).toEqual([`error: ${soundStandsNotice()}`])
  })

  it('lets a sound that is started over rest, whatever its frames do', async () => {
    const engine = practise()
    phone.wreck()
    void engine.startMic()
    await pass(20)
    const rests: number[] = []
    let since = 0
    clock().addEventListener('statechange', () => {
      if (clock().state === 'suspended') since = performance.now()
      else rests.push(performance.now() - since)
    })

    await frames(engine, 4000)

    expect(rests).toHaveLength(2)
    expect(rests[1]).toBeGreaterThanOrEqual(300)
  })

  it('brings back a sound that stops in the middle of a run', async () => {
    const engine = practise()
    void engine.startMic()
    await pass(80)
    await frames(engine, 2000)

    phone.kill()
    const silent = clock().sounds
    await frames(engine, 3000)

    expect(silent).toBe(false)
    expect(clock().heard).toBe(true)
  })

  it.each(TOO_EARLY)(
    'brings the sound for a tap that opens no mic, where its clock %s',
    async (_how, sessionTakes) => {
      phone.sessionTakes = sessionTakes
      const engine = practise()
      const start = watched(engine.startSound())

      await pass(2000)

      expect(start.answer).toBe(true)
      expect(engine.isMicActive()).toBe(false)
      expect(clock().heard).toBe(true)
    },
  )
})

describe('the practice mic in any other browser', () => {
  it('opens as it always has, whatever the clock says', async () => {
    restoreNavigator()
    const engine = practise()
    const start = watched(engine.startMic())

    await pass(20)
    const answer = start.answer
    await frames(engine, 3000)

    expect(answer).toBe(true)
    // Nothing is played, looked at or started over: it stands, unseen.
    expect([phone.played, clock().state, clock().sounds]).toEqual([
      [],
      'running',
      false,
    ])
    expect(said()).toEqual([])
  })
})
