// ============================================================
// Unheard hint: said to who gave a drill up at its start, and no one else
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePhone } from '@/lib/ios-sound.fixture'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import type { ExerciseStatus, ExerciseType } from './types'
import { EXERCISE_CADENCE, EXERCISE_INTERVAL_TRAINER, EXERCISE_PITCH_HOLD, EXERCISE_WARMUP, } from './types'

const HINT =
  'Could not hear Merc? Start again and press volume up while he sings. Your phone keeps a separate volume for when the mic is on.'

let restoreNavigator: () => void
let leave: (() => void)[] = []

/** A visit: the page loaded afresh, and a drill opened in it. */
async function visit() {
  vi.resetModules()
  const { useUnheardHint } = await import('./unheard-hint')
  const { notifications } = await import('@/stores/notifications-store')
  return {
    said: () => notifications().map((notice) => notice.message),
    open: (type: ExerciseType) => {
      const [status, setStatus] = createSignal<ExerciseStatus>('idle')
      let stopped = false
      createRoot((dispose) => {
        leave.push(dispose)
        useUnheardHint({
          type: () => type,
          status,
          stoppedEarly: () => stopped,
        })
      })
      return {
        /** One run of `seconds`, stopped before its end or sung whole. */
        run: (seconds: number, end: 'stopped' | 'whole') => {
          stopped = false
          setStatus('count-in')
          setStatus('active')
          vi.advanceTimersByTime(seconds * 1000)
          stopped = end === 'stopped'
          setStatus('complete')
          setStatus('idle')
        },
      }
    },
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout'] })
  restoreNavigator = actAsIphone()
})

afterEach(() => {
  for (const dispose of leave) dispose()
  leave = []
  restoreNavigator()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("a drill given up at its start, on an iPhone's browser", () => {
  it('says what to try with the volume', async () => {
    const page = await visit()

    page.open(EXERCISE_INTERVAL_TRAINER).run(8, 'stopped')

    expect(page.said()).toEqual([HINT])
  })

  it('says it once a visit, whichever drill is given up next', async () => {
    const page = await visit()
    const drill = page.open(EXERCISE_INTERVAL_TRAINER)
    drill.run(8, 'stopped')
    vi.advanceTimersByTime(60_000)
    const gone = page.said()

    drill.run(8, 'stopped')
    page.open(EXERCISE_INTERVAL_TRAINER).run(8, 'stopped')

    expect(gone).toEqual([])
    expect(page.said()).toEqual([])
  })

  it.each([
    ['a run stopped later on', EXERCISE_INTERVAL_TRAINER, 21, 'stopped'],
    ['a whole run, however short', EXERCISE_INTERVAL_TRAINER, 8, 'whole'],
    ['a drill Merc does not sing in', EXERCISE_PITCH_HOLD, 8, 'stopped'],
    ['a drill that opens no mic', EXERCISE_CADENCE, 8, 'stopped'],
    ['the warm-up, which begins with a breath', EXERCISE_WARMUP, 8, 'stopped'],
  ] as const)('says nothing of %s', async (_what, type, seconds, end) => {
    const page = await visit()

    page.open(type).run(seconds, end)

    expect(page.said()).toEqual([])
  })

  it('says nothing once the page has said to reload for the sound', async () => {
    const page = await visit()
    const phone = usePhone()
    phone.wreck()
    const { soundRuns } = await import('@/lib/sound-start')
    const [runs] = await Promise.all([
      soundRuns(new AudioContext()),
      vi.advanceTimersByTimeAsync(10_000),
    ])

    page.open(EXERCISE_INTERVAL_TRAINER).run(8, 'stopped')

    expect(runs).toBe(false)
    expect(page.said()).toEqual([])
  })

  it('calls an iPad an iPad', async () => {
    restoreNavigator()
    restoreNavigator = actAsIpad()
    const page = await visit()

    page.open(EXERCISE_INTERVAL_TRAINER).run(8, 'stopped')

    expect(page.said()).toEqual([HINT.replace('phone', 'iPad')])
  })

  it('says nothing in any other browser, which has one volume', async () => {
    restoreNavigator()
    const page = await visit()

    page.open(EXERCISE_INTERVAL_TRAINER).run(8, 'stopped')

    expect(page.said()).toEqual([])
  })
})
