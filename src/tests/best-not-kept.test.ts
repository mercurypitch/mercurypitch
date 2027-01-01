// ============================================================
// A best this device would not keep is not called a new best
// ============================================================
//
// With the browser's storage full, or closed to the app, every exercise used
// to say "a new best" over a best that was gone at the next start. Each store
// that keeps bests is held here to one answer: nothing improved that lasts,
// and a notice says what could not be saved.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EXERCISE_DRONE_INTONATION } from '@/features/exercises/types'
import { recordLongNoteBest } from '@/features/long-note/long-note-best'
import { APP_NOTICES } from '@/lib/app-notices.messages'
import { EXERCISE_HISTORY_KEY } from '@/lib/practice-lists'
import { createPersistedSignal, persistedWriteRefused } from '@/lib/storage'
import { recordEchoBest } from '@/stores/echo-store'
import { clearExerciseHistory, flushExerciseHistoryWrites, recordExerciseResult, } from '@/stores/exercise-history-store'
import { recordFirstNoteBest } from '@/stores/first-note-store'
import { recordHarmonyBest } from '@/stores/harmony-store'
import { recordHomeNoteBest } from '@/stores/home-note-store'
import { recordLeapBest } from '@/stores/leap-store'
import { recordLipBest } from '@/stores/lip-roll-store'
import { recordNgBest } from '@/stores/ng-slides-store'
import { notifications, resetNotifications } from '@/stores/notifications-store'

/** Each exercise's best of `n`: a higher `n` beats a lower one. */
const KEEPS: Record<string, (n: number) => { improved: boolean }> = {
  'Home note': (n) =>
    recordHomeNoteBest('singer', { found: n, rounds: 6, seconds: 2, at: n }),
  'First note': (n) =>
    recordFirstNoteBest('singer', {
      onNote: n,
      found: n,
      rounds: 6,
      cents: 10,
      at: n,
    }),
  Leap: (n) =>
    recordLeapBest('singer', { landed: n, rounds: 6, seconds: 2, at: n }),
  Harmony: (n) =>
    recordHarmonyBest('singer', {
      inHarmony: n,
      lines: 6,
      notesLanded: n,
      notes: 24,
      at: n,
    }),
  Echo: (n) =>
    recordEchoBest('singer', { landed: n, notes: 20, accuracy: 80, at: n }),
  'Lip roll': (n) =>
    recordLipBest('singer', { lit: n, arches: 3, jumps: 0, at: n }),
  'NG slides': (n) =>
    recordNgBest('singer', { lit: n, arches: 3, jumps: 0, at: n }),
  'Long note': (n) =>
    recordLongNoteBest(60, { inBandSeconds: n, steadiness: 80, at: n }),
}

const said = (): string[] => notifications().map((notice) => notice.message)

/** The browser refuses every write from here on, as a full storage does. */
function fillStorage(): void {
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
}

beforeEach(() => {
  resetNotifications()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  resetNotifications()
})

describe('a persisted signal whose write was refused', () => {
  it('says so until a write goes through', () => {
    const [value, setValue] = createPersistedSignal('refused-key', 0)
    setValue(1)
    expect(persistedWriteRefused('refused-key')).toBe(false)

    fillStorage()
    setValue(2)
    expect(value()).toBe(2)
    expect(persistedWriteRefused('refused-key')).toBe(true)
    expect(persistedWriteRefused('another-key')).toBe(false)

    vi.mocked(localStorage.setItem).mockRestore()
    setValue(3)
    expect(persistedWriteRefused('refused-key')).toBe(false)
  })
})

describe('a new best on a device with no room left', () => {
  for (const [name, keep] of Object.entries(KEEPS)) {
    it(`${name}: is not called an improvement, and a notice says why`, () => {
      keep(1)
      expect(keep(2).improved).toBe(true)
      expect(said()).toEqual([])

      fillStorage()
      expect(keep(3).improved).toBe(false)
      expect(said()).toEqual([APP_NOTICES.bestNotSaved])

      // Said once, however many bests are refused.
      keep(4)
      expect(said()).toEqual([APP_NOTICES.bestNotSaved])
    })
  }

  it('a run that beat nothing says nothing', () => {
    KEEPS.Leap(5)
    fillStorage()
    expect(KEEPS.Leap(1).improved).toBe(false)
    expect(said()).toEqual([])
  })
})

describe("a drill's best, which is its score in the run log", () => {
  const sing = (score: number, metrics: Record<string, number> = {}) =>
    recordExerciseResult({
      type: EXERCISE_DRONE_INTONATION,
      score,
      metrics,
      completedAt: score,
    })

  beforeEach(() => clearExerciseHistory())
  afterEach(async () => {
    vi.restoreAllMocks()
    await flushExerciseHistoryWrites()
    clearExerciseHistory()
  })

  it('a best the log could not take is said, and a lesser run is not', () => {
    sing(70)
    fillStorage()
    sing(60)
    expect(said()).toEqual([])
    expect(persistedWriteRefused(EXERCISE_HISTORY_KEY)).toBe(true)
    sing(90)
    expect(said()).toEqual([APP_NOTICES.bestNotSaved])
  })

  it('a run stopped early is no best, kept or not', () => {
    sing(70)
    fillStorage()
    sing(100, { stoppedEarly: 1 })
    expect(said()).toEqual([])
  })
})
