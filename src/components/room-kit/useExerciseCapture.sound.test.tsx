// ============================================================
// A room's sound on an iPhone's browser: heard before its first note
// ============================================================
//
// Merc's rooms play, and hear the singer, on a clock of their own on the
// web, and all of them through useExerciseCapture. On an iPhone the tap lets
// that clock in too early to be heard, as it does the drills'
// (sound-start.ts). The phone goes silent as the owner's did
// (ios-sound.fixture.ts), and the mic manager is the page's own; the pitch
// stream and the note itself are stand-ins.

import { render, screen } from '@solidjs/testing-library'
import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FakeClock, FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { micManager } from '@/lib/mic-manager'
import { soundStandsNotice } from '@/lib/sound-start'
import { notifications, removeNotification } from '@/stores/notifications-store'
import { actAsIphone, timeRests, useIphoneMic, } from '@/tests/helpers/iphone-navigator'
import { ROOM_KIT } from './room-kit.messages'

vi.mock('@/lib/pitch-f0-stream', () => ({
  createF0Stream: () => ({ dispose: vi.fn() }),
}))

/** The notes the room struck, and whether each was heard. */
const struck = vi.hoisted((): { midi: number; heard: boolean }[] => [])
vi.mock('@/lib/reference-tone', () => ({
  startReferenceTone: (clock: FakeClock, midi: number) => {
    struck.push({ midi, heard: clock.heard })
    return { stop: vi.fn(), done: Promise.resolve() }
  },
}))

const { CaptureError, useExerciseCapture } =
  await import('./useExerciseCapture')
const { openRoomMic } = await import('./room-mic')
const { MicBlocked } = await import('./RoomControls')

let phone: FakePhone
let restoreNavigator: () => void
let leave: () => void

const pass = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** The room's clock, once a tap has made it. */
const clock = (): FakeClock => phone.clocks[0]

/** `work` with a flag for whether it is over yet. */
function watched(work: Promise<unknown>) {
  const state = { over: false }
  void work.then(() => {
    state.over = true
  })
  return state
}

/** A room open on the page. */
const room = () =>
  createRoot((dispose) => {
    leave = dispose
    return useExerciseCapture('test-room', 'Test')
  })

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
  struck.length = 0
  useIphoneMic(phone)
})

afterEach(async () => {
  leave()
  // The visit is over, and so is what its page knew of its clocks.
  phone.leave()
  await micManager.forceReleaseAll()
  restoreNavigator()
  for (const notice of [...notifications()]) removeNotification(notice.id)
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("a room's sound on an iPhone's browser", () => {
  it.each(TOO_EARLY)(
    'holds the first start of a visit until it is heard, where its clock %s',
    async (_how, sessionTakes) => {
      phone.sessionTakes = sessionTakes
      const start = watched(room().acquire())

      await pass(sessionTakes + 100)
      const early = [start.over, clock().state, clock().heard]
      await pass(2000)

      expect(early).toEqual([false, 'running', false])
      expect([start.over, clock().heard]).toEqual([true, true])
      expect(said()).toEqual([])
    },
  )

  it.each([
    ['starts in a blink where the mic has not closed since', 1000, true],
    ['waits again once the mic had closed', 20_000, false],
  ])('%s', async (_what, between, blink) => {
    const capture = room()
    void capture.acquire()
    await pass(1000)
    capture.release()
    await pass(between)

    const start = watched(capture.acquire())
    await pass(60)
    const soon = start.over
    await pass(1000)

    expect(soon).toBe(blink)
    expect([start.over, clock().heard]).toEqual([true, true])
  })

  it('holds a second tap for the same start', async () => {
    const capture = room()
    void capture.acquire()
    await pass(50)

    const second = watched(capture.acquire())
    await pass(50)
    const early = second.over
    await pass(2000)

    expect([early, second.over]).toEqual([false, true])
  })

  it('takes the audio session inside the tap', () => {
    void room().acquire()

    // iOS lets a page take it from within a tap alone.
    expect(phone.played).toHaveLength(1)
  })

  it('strikes a note, and lends a demo its clock, once the sound runs', async () => {
    phone.sessionTakes = 80
    const capture = room()
    const demo = watched(capture.audio())
    await pass(150)
    const early = demo.over
    await pass(2000)
    phone.kill()

    void capture.playTone(60)
    await pass(2000)

    expect([early, demo.over]).toEqual([false, true])
    expect(struck).toEqual([{ midi: 60, heard: true }])
  })

  it('has its clock rest in peace when a singer who hears nothing taps again', async () => {
    phone.wreck()
    const capture = room()
    void capture.playTone(60)
    await pass(20)
    const rests = timeRests(clock())

    // Both tries begin within these two seconds.
    for (let ms = 0; ms < 2000; ms += 40) {
      void capture.playTone(62)
      await pass(40)
    }

    expect(rests).toHaveLength(2)
    expect(rests[1]).toBeGreaterThanOrEqual(300)
  })

  it('strikes only the last of the notes asked for before the sound ran', async () => {
    const capture = room()

    // Quick taps on Long note's picker.
    const taps = watched(
      Promise.all([60, 61, 62].map(async (midi) => capture.playTone(midi))),
    )
    await pass(2000)

    expect(taps.over).toBe(true)
    expect(struck).toEqual([{ midi: 62, heard: true }])
  })

  it('brings back a sound that stops while the mic is held', async () => {
    const capture = room()
    void capture.acquire()
    await pass(3000)

    phone.kill()
    const silent = clock().sounds
    await pass(3000)

    expect([silent, clock().heard]).toEqual([false, true])
  })

  it('looks no longer once the mic is handed back', async () => {
    const capture = room()
    void capture.acquire()
    await pass(3000)
    capture.release()

    phone.kill()
    await pass(5000)

    expect(clock().sounds).toBe(false)
  })

  it('fails the start where the sound is past help, for the room to say so', async () => {
    phone.wreck()
    const capture = room()

    const start = capture.acquire().catch((error: unknown) => error)
    await pass(5000)

    expect(await start).toEqual(new CaptureError('unavailable', 'Test'))
    expect(capture.held()).toBe(false)
    render(() => (
      <MicBlocked block="unavailable" onRetry={vi.fn()} retryTestId="retry" />
    ))
    expect(screen.getByRole('alert').textContent).toBe(soundStandsNotice())
    expect(said()).toEqual([])
  })

  it('blames the mic where it is the mic that fails, whatever the sound did before', async () => {
    phone.wreck()
    const capture = room()
    void capture.acquire().catch(() => undefined)
    await pass(5000)
    vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockRejectedValue(
      new DOMException('gone', 'NotFoundError'),
    )
    await pass(3000)

    const start = capture.acquire().catch((error: unknown) => error)
    await pass(1000)

    expect(await start).toEqual(new CaptureError('unavailable', 'Test'))
    render(() => (
      <MicBlocked block="unavailable" onRetry={vi.fn()} retryTestId="retry" />
    ))
    expect(screen.getByRole('alert').textContent).toBe(ROOM_KIT.micFailed)
  })

  it('says it itself, once, for what the room only plays', async () => {
    phone.wreck()
    const capture = room()

    // The demo, and Merc's line under it.
    const sounds = Promise.all([capture.audio(), capture.audio()])
    await pass(5000)

    expect(await sounds).toEqual([null, null])
    expect(said()).toEqual([`error: ${soundStandsNotice()}`])
  })

  it('has tried twice, and not four times, when a room on the clock fails', async () => {
    phone.wreck()
    const onOpen = vi.fn()
    const onFail = vi.fn()

    openRoomMic({
      capture: room(),
      alive: () => true,
      state: () => ({ phase: 'starting', run: 1 }),
      clock: true,
      onOpen,
      onFail,
    })
    await pass(5000)

    expect(onFail.mock.calls).toEqual([[1, 'unavailable']])
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('tries again with the next tap', async () => {
    phone.wreck()
    const capture = room()
    void capture.acquire().catch(() => undefined)
    await pass(5000)
    phone.output(48_000).broken = false

    const start = watched(capture.acquire())
    await pass(3000)

    expect([start.over, capture.held(), clock().heard]).toEqual([
      true,
      true,
      true,
    ])
  })

  it('fails nobody who has left meanwhile', async () => {
    phone.wreck()
    const capture = room()
    const start = watched(capture.acquire())
    await pass(400)

    capture.release()
    await pass(5000)

    expect(start.over).toBe(true)
  })
})

describe("a room's sound in any other browser", () => {
  it('has every note asked for, however quick the taps', async () => {
    restoreNavigator()
    const capture = room()

    void capture.playTone(60)
    void capture.playTone(62)
    await pass(100)

    expect(struck.map((note) => note.midi)).toEqual([60, 62])
  })

  it('opens all the same where the clock the question stopped never runs again', async () => {
    restoreNavigator()
    const capture = room()
    const allowed = navigator.mediaDevices.getUserMedia
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      await clock().suspend()
      clock().resume = async () => new Promise(() => undefined)
      return allowed.call(navigator.mediaDevices, constraints)
    }

    const start = watched(capture.acquire())
    await pass(2900)
    const early = start.over
    await pass(300)

    expect([early, start.over]).toEqual([false, true])
  })

  it('starts as it always has, whatever the clock says', async () => {
    restoreNavigator()
    const capture = room()

    const start = watched(capture.acquire())
    await pass(20)
    const open = [start.over, vi.getTimerCount()]
    void capture.playTone(60)
    await pass(5000)

    // Open at once, and no timer left to look again: the one there is keeps
    // the mic this tab's (mic-lock.ts).
    expect(open).toEqual([true, 1])
    // Nothing is played, looked at or started over: it stands, unseen.
    expect([phone.played, clock().state, struck]).toEqual([
      [],
      'running',
      [{ midi: 60, heard: false }],
    ])
    expect(said()).toEqual([])
  })
})
