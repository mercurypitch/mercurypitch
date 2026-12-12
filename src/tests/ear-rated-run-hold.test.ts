// ============================================================
// Tests: a rated Ear Lab run holds its ratings on the phone until it ends.
//
//   - The run takes the hold when it starts and keeps it while the
//     singer answers.
//   - It lets go exactly once however it ends: at its last round, at
//     Stop (answered or not), when the singer leaves the room, and at
//     Close, which also puts the answers back.
//   - Both controllers that rate: the identification drills and Home.
//
// What the hold keeps off the account, and why Close may let go before it
// puts the answers back, is in practice-lists-sync.test.ts.
// ============================================================

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as SettingsService from '@/db/services/settings-service'
import { HOME_ROUNDS, useHomeController, } from '@/features/ear-lab/use-home-controller'
import { useIdentificationController } from '@/features/ear-lab/use-identification-controller'
import { LEAP_BANK } from '@/lib/ear/banks'
import { findIdentificationDrill } from '@/lib/ear/drills'
import { HOME_DRILL_ID } from '@/lib/ear/item-bank'
import { HOME_TIMING, REVEAL_HOLD } from '@/lib/ear/timing'
import { EAR_RATINGS_KEY } from '@/lib/practice-lists'
import { earPlayerRating, resetEarLabStore } from '@/stores/ear-lab-store'

const holds = vi.hoisted(() => ({ taken: [] as string[], released: 0 }))

vi.mock('@/db/services/settings-service', async (importOriginal) => ({
  ...(await importOriginal<typeof SettingsService>()),
  // Every call of a release counts, so a second one would show.
  holdProgressPush: (key: string) => {
    holds.taken.push(key)
    return () => {
      holds.released += 1
    }
  },
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))

const leap = findIdentificationDrill('leap')
if (!leap) throw new Error('drill missing from catalogue')

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  holds.taken = []
  holds.released = 0
})

describe('an identification run', () => {
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  /** A run whose question sounds at once and expects its own item. */
  const leapRun = () =>
    useIdentificationController(leap, LEAP_BANK, (picked) => ({
      expectedId: picked.itemId,
      play: async () => undefined,
    }))

  it('holds the ratings from its start, and lets go once at Stop', async () => {
    await createRoot(async (dispose) => {
      const run = leapRun()
      run.start()
      await settle()
      expect(holds.taken).toEqual([EAR_RATINGS_KEY])
      run.answer('not-it')
      expect(holds.released).toBe(0)

      run.stop()
      expect(run.phase()).toBe('done')
      expect(holds.released).toBe(1)
      dispose()
      expect(holds.released).toBe(1)
    })
  })

  it('lets go at a Stop with nothing answered', async () => {
    await createRoot(async (dispose) => {
      const run = leapRun()
      run.start()
      await settle()
      expect(holds.released).toBe(0)

      run.stop()
      expect(run.result()?.total).toBe(0)
      expect(holds.released).toBe(1)
      dispose()
      expect(holds.released).toBe(1)
    })
  })

  it('lets go when the singer leaves mid-run, and keeps the answers', async () => {
    await createRoot(async (dispose) => {
      const run = leapRun()
      run.start()
      await settle()
      run.answer('not-it')
      const answered = earPlayerRating('leap')

      dispose()
      expect(holds.released).toBe(1)
      expect(earPlayerRating('leap')).toEqual(answered)
    })
  })

  it('at Close puts the answers back and lets go once', async () => {
    await createRoot(async (dispose) => {
      const before = earPlayerRating('leap')
      const run = leapRun()
      run.start()
      await settle()
      run.answer('not-it')
      expect(earPlayerRating('leap')).not.toEqual(before)

      run.abandon()
      expect(earPlayerRating('leap')).toEqual(before)
      expect(holds.released).toBe(1)
      dispose()
      expect(holds.released).toBe(1)
    })
  })
})

describe('a Home run', () => {
  const ROUND_MS =
    4 * (HOME_TIMING.chordMs + HOME_TIMING.chordGapMs) + HOME_TIMING.probeMs
  const audio = {
    playTone: vi.fn(async () => undefined),
    playChord: vi.fn().mockResolvedValue(undefined),
  }

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the hold through every round, and lets go once at its end', async () => {
    await createRoot(async (dispose) => {
      const home = useHomeController(audio)
      home.start('tap')
      expect(holds.taken).toEqual([EAR_RATINGS_KEY])
      for (let i = 0; i < HOME_ROUNDS; i++) {
        await vi.advanceTimersByTimeAsync(ROUND_MS)
        expect(holds.released).toBe(0)
        home.answer(home.currentDegree()?.degree as number)
        await vi.advanceTimersByTimeAsync(REVEAL_HOLD.defaultMs)
      }
      expect(home.phase()).toBe('done')
      expect(holds.released).toBe(1)
      dispose()
      expect(holds.released).toBe(1)
    })
  })

  it('lets go once at Stop', async () => {
    await createRoot(async (dispose) => {
      const home = useHomeController(audio)
      home.start('tap')
      await vi.advanceTimersByTimeAsync(ROUND_MS)
      home.answer(home.currentDegree()?.degree as number)

      home.stop()
      expect(home.phase()).toBe('done')
      expect(holds.released).toBe(1)
      dispose()
      expect(holds.released).toBe(1)
    })
  })

  it('at Close puts the answers back and lets go once', async () => {
    await createRoot(async (dispose) => {
      const before = earPlayerRating(HOME_DRILL_ID)
      const home = useHomeController(audio)
      home.start('tap')
      await vi.advanceTimersByTimeAsync(ROUND_MS)
      home.answer(home.currentDegree()?.degree as number)
      expect(earPlayerRating(HOME_DRILL_ID)).not.toEqual(before)

      home.abandon()
      expect(earPlayerRating(HOME_DRILL_ID)).toEqual(before)
      expect(holds.released).toBe(1)
      dispose()
      expect(holds.released).toBe(1)
    })
  })
})
