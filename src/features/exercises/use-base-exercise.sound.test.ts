// ============================================================
// A drill's start on an iPhone's browser: the sound before the first note
// ============================================================
//
// A drill's first note belongs to a sound that is heard, and an iPhone's is
// not when the tap has let it in too early (sound-start.ts). So the start has
// it started once more when the mic is open, and waits for it. Meanwhile
// the singer may do anything: leave, open another drill, or have turned the
// mic on a moment before. The engines and the mic manager are the page's own;
// the phone goes silent as the owner's did (ios-sound.fixture.ts).

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioEngine } from '@/lib/audio-engine'
import type { FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { micManager } from '@/lib/mic-manager'
import { PracticeEngine } from '@/lib/practice-engine'
import { soundStandsNotice } from '@/lib/sound-start'
import { notifications, removeNotification } from '@/stores/notifications-store'
import { actAsIphone, useIphoneMic } from '@/tests/helpers/iphone-navigator'
import { EXERCISE_INTERVAL_TRAINER } from './types'
import { useBaseExercise } from './use-base-exercise'

let phone: FakePhone
let restoreNavigator: () => void
let leave: (() => void)[]
/** The page's one engine, which every drill of it shares. */
let engine: PracticeEngine
let audioEngine: AudioEngine

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** A drill open on the page. */
const drill = () =>
  createRoot((dispose) => {
    leave.push(dispose)
    const base = useBaseExercise({
      audioEngine,
      practiceEngine: engine,
      config: { type: EXERCISE_INTERVAL_TRAINER, targetNote: 'A3' },
    })
    return { ...base, leave: dispose, status: () => base.state().status }
  })

/** Whether the page's one clock is really heard. */
const heard = (): boolean => phone.clocks[0].heard

const said = (): string[] => notifications().map((notice) => notice.message)

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  // The run's frames are not what is asked about here.
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn(() => 1),
  )
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  restoreNavigator = actAsIphone()
  phone = usePhone()
  leave = []
  audioEngine = new AudioEngine()
  engine = new PracticeEngine(audioEngine)
  useIphoneMic(phone)
})

afterEach(async () => {
  for (const dispose of leave) dispose()
  // The visit is over, and so is what its page knew of its clocks.
  phone.leave()
  await micManager.forceReleaseAll()
  restoreNavigator()
  for (const notice of [...notifications()]) removeNotification(notice.id)
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("a drill's start on an iPhone's browser", () => {
  it.each([
    ['stands', 0],
    ['moves in silence', 80],
  ])(
    'waits until it is heard before the run begins, where its clock %s',
    async (_how, sessionTakes) => {
      phone.sessionTakes = sessionTakes
      const page = drill()
      void page.start()

      await pass(sessionTakes + 100)
      const early = [page.status(), heard()]
      await pass(2000)

      expect(early).toEqual(['count-in', false])
      expect([page.status(), heard()]).toEqual(['active', true])
    },
  )

  it.each([
    ['begins in a blink where the mic has not closed since', 1000, 'active'],
    ['waits again once the mic had closed', 20_000, 'count-in'],
  ])('%s', async (_what, between, soon) => {
    const page = drill()
    void page.start()
    await pass(1000)
    page.reset()
    await pass(between)

    void page.start()
    await pass(60)
    const early = page.status()
    await pass(1000)

    expect(early).toBe(soon)
    expect([page.status(), heard()]).toEqual(['active', true])
  })

  it('calls no mic refused where it was reset while the phone asked', async () => {
    const allowed = navigator.mediaDevices.getUserMedia
    let allow = (): void => undefined
    navigator.mediaDevices.getUserMedia = async (constraints) =>
      new Promise((resolve) => {
        allow = () => resolve(allowed.call(navigator.mediaDevices, constraints))
      })
    const page = drill()
    const started = page.start()
    await pass(1000)
    page.reset()
    allow()
    await pass(1000)

    expect(await started).toBe(false)
    expect([page.status(), page.error(), engine.isMicActive()]).toEqual([
      'idle',
      null,
      false,
    ])
  })

  it('waits for it too when the mic was turned on a moment before', async () => {
    const page = drill()
    void engine.startMic()
    await pass(50)

    void page.start()
    await pass(50)
    const early = page.status()
    await pass(2000)

    expect(early).toBe('count-in')
    expect([page.status(), heard()]).toEqual(['active', true])
  })

  it.each([
    ['reset', (page: ReturnType<typeof drill>) => page.reset()],
    ['left', (page: ReturnType<typeof drill>) => page.leave()],
  ])(
    'leaves the next drill its mic, once it was %s meanwhile',
    async (_how, giveUp) => {
      const first = drill()
      void first.start()
      await pass(100)

      giveUp(first)
      const second = drill()
      void second.start()
      await pass(3000)

      expect([second.status(), engine.isMicActive()]).toEqual(['active', true])
    },
  )

  it('can be made again at once after it was given up', async () => {
    const page = drill()
    void page.start()
    await pass(100)
    page.reset()
    await pass(0)

    void page.start()
    await pass(3000)

    expect([page.status(), engine.isMicActive()]).toEqual(['active', true])
  })

  it.each([
    ['gives back the mic it opened', false],
    ['leaves on a mic that was on before', true],
  ])('fails where the sound is past help, and %s', async (_what, micWasOn) => {
    phone.wreck()
    const page = drill()
    if (micWasOn) await Promise.all([engine.startMic(), pass(50)])

    const began = page.start()
    await pass(5000)

    expect(await began).toBe(false)
    expect([page.status(), engine.isMicActive()]).toEqual(['idle', micWasOn])
    expect(said()).toEqual([soundStandsNotice()])
  })
})

describe("a drill's start in any other browser", () => {
  it('goes the way it always has, whatever the clock says', async () => {
    restoreNavigator()
    const page = drill()
    const asked = vi.spyOn(engine, 'soundReady')

    void page.start()
    await pass(20)

    expect([page.status(), heard()]).toEqual(['active', false])
    expect(phone.played).toEqual([])
    expect(asked).not.toHaveBeenCalled()
  })
})
