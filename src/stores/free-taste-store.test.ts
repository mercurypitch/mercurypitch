// The premium rooms' free taste on this phone (free-taste-store.ts): the
// gate on wherever the build has it (PREMIUM_GATE: the rooms and Cloud
// both in), runs counted from the first, a Warm-up stop's runs left to the
// Warm-up, a run held back in a room whose taste is used, and the
// Developer screen's waiver, which opens every room on a phone with that
// screen and is never read on any other.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EXERCISE_ECHO_STARS, EXERCISE_LEAP_CLIFFS, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import { FREE_TASTE_WAIVE_KEY, freeTasteOn, freeTasteWaived, holdAnotherRun, holdTasteForStop, noteRoomOpened, noteTasteRun, provideTasteOffer, provideTasteSubscription, resetFreeTaste, resetFreeTasteForTests, tasteAllows, tasteRunsLeft, tasteRunsUsed, tasteShows, waiveFreeTaste, } from './free-taste-store'

const build = vi.hoisted(() => ({ gate: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get PREMIUM_GATE() {
    return build.gate
  },
}))

beforeEach(() => {
  localStorage.clear()
  build.gate = true
  // A build with the Developer screen, as every build but the store
  // binary is.
  vi.stubEnv('VITE_PORTABLE_CONSOLE', 'true')
  resetFreeTasteForTests()
})

afterEach(() => {
  resetFreeTasteForTests()
  vi.unstubAllEnvs()
})

describe('the free taste', () => {
  it('is on wherever the build has its gate, and counts from the first run', () => {
    expect(freeTasteOn()).toBe(true)
    expect(tasteShows()).toBe(true)
    noteTasteRun(EXERCISE_LEAP_CLIFFS)
    expect(tasteRunsUsed(EXERCISE_LEAP_CLIFFS)).toBe(1)
  })

  it('is off, and counts nothing, in a build without the gate', () => {
    build.gate = false
    expect(freeTasteOn()).toBe(false)
    noteTasteRun(EXERCISE_LEAP_CLIFFS)
    expect(tasteRunsUsed(EXERCISE_LEAP_CLIFFS)).toBe(0)
    expect(tasteAllows(EXERCISE_LEAP_CLIFFS)).toBe(true)
    expect(tasteShows()).toBe(false)
  })

  it("counts a room's finished runs and closes it once they are used", () => {
    for (let i = 0; i < 2; i += 1) noteTasteRun(EXERCISE_LEAP_CLIFFS)
    expect(tasteRunsLeft(EXERCISE_LEAP_CLIFFS)).toBe(1)
    expect(tasteAllows(EXERCISE_LEAP_CLIFFS)).toBe(true)
    noteTasteRun(EXERCISE_LEAP_CLIFFS)
    expect(tasteAllows(EXERCISE_LEAP_CLIFFS)).toBe(false)
    // Another room's taste is its own.
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(true)
    // And a run that is not a premium room's counts for nothing.
    noteTasteRun('long-note')
    expect(
      Object.keys(
        JSON.parse(localStorage.getItem('mp:free-taste-runs') ?? '{}'),
      ),
    ).toEqual([EXERCISE_LEAP_CLIFFS])
  })

  it('keeps the counts on this phone, under an mp: key', () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    expect(
      JSON.parse(localStorage.getItem('mp:free-taste-runs') ?? '{}'),
    ).toEqual({ [EXERCISE_ECHO_STARS]: 1 })
  })

  it('opens every room to a singer with the subscription', () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(false)
    const release = provideTasteSubscription(() => true)
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(true)
    expect(tasteShows()).toBe(false)
    release()
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(false)
  })

  it("leaves a Warm-up stop's runs to the Warm-up", () => {
    const release = holdTasteForStop(EXERCISE_ECHO_STARS)
    noteTasteRun(EXERCISE_ECHO_STARS)
    expect(tasteRunsUsed(EXERCISE_ECHO_STARS)).toBe(0)
    noteTasteRun(EXERCISE_WARM_UP_PATH)
    expect(tasteAllows(EXERCISE_WARM_UP_PATH)).toBe(false)
    release()
    noteTasteRun(EXERCISE_ECHO_STARS)
    expect(tasteRunsUsed(EXERCISE_ECHO_STARS)).toBe(1)
  })

  it('holds another run back in a room a card opened, once its taste is used', () => {
    const offered: string[] = []
    provideTasteOffer((id) => offered.push(id))
    // No room opened by a card: nothing to hold.
    expect(holdAnotherRun()).toBe(false)
    noteRoomOpened(EXERCISE_ECHO_STARS)
    expect(holdAnotherRun()).toBe(false)
    noteTasteRun(EXERCISE_ECHO_STARS)
    expect(holdAnotherRun()).toBe(true)
    expect(offered).toEqual([EXERCISE_ECHO_STARS])
  })

  it('holds no run back with Cloud off, whatever its taste would say', () => {
    // A native build without Cloud: no gate, so a card-opened room runs
    // its Again and its Start as often as the singer likes.
    build.gate = false
    const offered: string[] = []
    provideTasteOffer((id) => offered.push(id))
    noteRoomOpened(EXERCISE_ECHO_STARS)
    for (let i = 0; i < 3; i += 1) noteTasteRun(EXERCISE_ECHO_STARS)
    expect(holdAnotherRun()).toBe(false)
    expect(offered).toEqual([])
  })

  it('gives every room its runs again from the Developer screen', () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    resetFreeTaste()
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(true)
  })
})

describe("the Developer screen's waiver", () => {
  it('opens every room on this phone, and counts nothing while it holds', () => {
    noteTasteRun(EXERCISE_ECHO_STARS)
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(false)

    waiveFreeTaste(true)
    expect(freeTasteWaived()).toBe(true)
    expect(freeTasteOn()).toBe(false)
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(true)
    expect(tasteShows()).toBe(false)
    noteTasteRun(EXERCISE_LEAP_CLIFFS)
    expect(tasteRunsUsed(EXERCISE_LEAP_CLIFFS)).toBe(0)

    waiveFreeTaste(false)
    expect(tasteAllows(EXERCISE_ECHO_STARS)).toBe(false)
  })

  it('is kept on this phone, under an mp: key of its own', () => {
    waiveFreeTaste(true)
    expect(FREE_TASTE_WAIVE_KEY).toBe('mp:free-taste-waive')
    expect(localStorage.getItem(FREE_TASTE_WAIVE_KEY)).toBe('true')
  })

  it('is never read in a build without the Developer screen', () => {
    // What a TestFlight build left on a phone the store build then reads:
    // the two share the data container.
    localStorage.setItem(FREE_TASTE_WAIVE_KEY, 'true')
    vi.stubEnv('VITE_PORTABLE_CONSOLE', 'false')
    expect(freeTasteWaived()).toBe(false)
    expect(freeTasteOn()).toBe(true)
  })
})
