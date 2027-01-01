// ============================================================
// The Ascent — path progress engine tests (path-progress.ts)
// ============================================================

import { beforeEach, describe, expect, it } from 'vitest'
import { ASCENT_WEEKS, DAYS_PER_WEEK } from '@/features/path/path-content'
import type { PathProgress } from '@/features/path/path-progress'
import { activePathExercises, ENDOWED_DAY, mergePathProgress, pathComplete, pathFreeRoam, pathProgress, recordPathPracticeDay, resetAscent, ringFill, setPathFreeRoam, startAscent, weekState, } from '@/features/path/path-progress'
import { PATH_WEEKS } from '@/features/path/path-weeks.messages'

const day = (n: number): string => `2026-08-${String(n).padStart(2, '0')}` // distinct local dates

beforeEach(() => {
  localStorage.clear()
  resetAscent()
  setPathFreeRoam(false) // the in-memory signal survives localStorage.clear()
})

describe('startAscent', () => {
  it('begins week 1 with the endowed segment pre-lit', () => {
    startAscent()
    expect(pathProgress()?.currentWeek).toBe(1)
    expect(ringFill(1)).toBe(1) // endowed head start — never an empty ring
    expect(pathProgress()?.weekDays[1]).toEqual([ENDOWED_DAY])
  })

  it('is idempotent — restarting never wipes progress', () => {
    startAscent()
    recordPathPracticeDay(day(1))
    startAscent()
    expect(ringFill(1)).toBe(2)
  })
})

describe('recordPathPracticeDay', () => {
  it('defaults to the singer’s calendar day, not UTC’s', () => {
    // The default argument is what production actually calls: the daily-goal
    // accumulator passes no date. It used to be
    // `new Date().toISOString().slice(0, 10)`, so an Ascent day practiced at
    // 01:00 in Zagreb was filed under the previous day and a singer could
    // fill two ring segments with one calendar day of practice — or none, on
    // the other side of Greenwich.
    const originalTz = process.env.TZ
    process.env.TZ = 'Europe/Zagreb'
    try {
      startAscent()
      recordPathPracticeDay()
      const [, recorded] = pathProgress()?.weekDays[1] ?? []
      const now = new Date()
      expect(recorded).toBe(
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
      )
      // Idempotent on the same local day, which is the property the key is
      // for: a second call must not fill a second segment.
      recordPathPracticeDay()
      expect(ringFill(1)).toBe(2)
    } finally {
      process.env.TZ = originalTz
    }
  })

  it('no-ops before the path is started', () => {
    recordPathPracticeDay(day(1))
    expect(pathProgress()).toBeNull()
  })

  it('adds one segment per distinct day, deduped', () => {
    startAscent()
    recordPathPracticeDay(day(1))
    recordPathPracticeDay(day(1)) // same day again — no double fill
    expect(ringFill(1)).toBe(2) // endowed + day 1
    recordPathPracticeDay(day(2))
    expect(ringFill(1)).toBe(3)
  })

  it('completes the week at 7 segments and unlocks the next', () => {
    startAscent()
    // endowed counts as one — six real days finish week 1.
    for (let i = 1; i <= 6; i++) recordPathPracticeDay(day(i))
    expect(ringFill(1)).toBe(DAYS_PER_WEEK)
    expect(weekState(1)).toBe('complete')
    expect(pathProgress()?.currentWeek).toBe(2)
    expect(weekState(2)).toBe('active')
    expect(weekState(3)).toBe('locked')
  })

  it('week 2 has no endowed segment — seven real days required', () => {
    startAscent()
    for (let i = 1; i <= 6; i++) recordPathPracticeDay(day(i))
    expect(ringFill(2)).toBe(0)
    for (let i = 7; i <= 13; i++) recordPathPracticeDay(day(i))
    expect(weekState(2)).toBe('complete')
    expect(pathProgress()?.currentWeek).toBe(3)
  })

  it('completes the whole path and stops counting', () => {
    startAscent()
    // 6 (endowed week) + 7 * 6 remaining weeks = 48 practice days total.
    for (let i = 1; i <= 48; i++) recordPathPracticeDay(day(i))
    expect(pathComplete()).toBe(true)
    expect(pathProgress()?.completedWeeks).toHaveLength(ASCENT_WEEKS.length)
    // Further days are a no-op — nothing left to fill.
    recordPathPracticeDay(day(49))
    expect(pathComplete()).toBe(true)
  })
})

describe('weekState', () => {
  it('shows week 1 available (not locked) before starting', () => {
    expect(weekState(1)).toBe('available')
    expect(weekState(2)).toBe('locked')
  })
})

describe('free-roam', () => {
  it('defaults off under test (sequential lock stays intact)', () => {
    expect(pathFreeRoam()).toBe(false)
  })

  it('opens unreached weeks without touching real states', () => {
    // Explicit param keeps the assertion pure (no global toggle).
    expect(weekState(3, null, false)).toBe('locked')
    expect(weekState(3, null, true)).toBe('available')

    startAscent()
    for (let i = 1; i <= 6; i++) recordPathPracticeDay(day(i)) // finish week 1
    // Completed + active weeks are unchanged; only future weeks open up.
    expect(weekState(1, pathProgress(), true)).toBe('complete')
    expect(weekState(2, pathProgress(), true)).toBe('active')
    expect(weekState(5, pathProgress(), false)).toBe('locked')
    expect(weekState(5, pathProgress(), true)).toBe('available')
  })

  it('the reactive flag flips weekState for the whole path', () => {
    startAscent()
    expect(weekState(5)).toBe('locked')
    setPathFreeRoam(true)
    expect(weekState(5)).toBe('available')
    expect(weekState(1)).toBe('active') // still honours real progress
  })
})

describe('activePathExercises', () => {
  it('is null before start and after completion', () => {
    expect(activePathExercises()).toBeNull()
    startAscent()
    for (let i = 1; i <= 48; i++) recordPathPracticeDay(day(i))
    expect(activePathExercises()).toBeNull()
  })

  it("returns the active week's bound exercises", () => {
    startAscent()
    expect(activePathExercises()).toEqual(ASCENT_WEEKS[0]!.exercises)
    for (let i = 1; i <= 6; i++) recordPathPracticeDay(day(i))
    expect(activePathExercises()).toEqual(ASCENT_WEEKS[1]!.exercises)
  })
})

describe('path content sanity', () => {
  it('has sequential orders and non-empty exercise pools', () => {
    expect(ASCENT_WEEKS.map((w) => w.order)).toEqual([1, 2, 3, 4, 5, 6, 7])
    for (const w of ASCENT_WEEKS) {
      expect(w.exercises.length).toBeGreaterThan(0)
      expect(w.goals.length).toBeGreaterThanOrEqual(2)
    }
  })

  // The weeks keep a title and a subtitle for the page that edits the Ascent
  // and for Jam's songs. A singer reads both from messages.
  it('names a week in the data as the page does in English', () => {
    for (const { theme, title, subtitle } of ASCENT_WEEKS) {
      expect(PATH_WEEKS.title(theme)).toBe(title)
      expect(PATH_WEEKS.subtitle(theme)).toBe(subtitle)
    }
  })
})

// ── Cross-device merge ──────────────────────────────────────────
// Signing in on a second device must never cost someone practice days.

describe('mergePathProgress', () => {
  const make = (over: Partial<PathProgress> = {}): PathProgress => ({
    pathId: 'ascent',
    startedAt: '2026-08-01T00:00:00.000Z',
    currentWeek: 1,
    weekDays: { 1: [ENDOWED_DAY] },
    completedWeeks: [],
    ...over,
  })

  it('returns the other side when one is missing', () => {
    const p = make()
    expect(mergePathProgress(null, p)).toBe(p)
    expect(mergePathProgress(p, null)).toBe(p)
    expect(mergePathProgress(null, null)).toBeNull()
  })

  it('unions practice days rather than overwriting them', () => {
    const phone = make({ weekDays: { 1: [ENDOWED_DAY, day(1), day(2)] } })
    const laptop = make({ weekDays: { 1: [ENDOWED_DAY, day(3)] } })
    const merged = mergePathProgress(phone, laptop)
    expect(merged!.weekDays[1]).toEqual(
      [day(1), day(2), day(3), ENDOWED_DAY].sort(),
    )
    // Nothing invented, nothing duplicated.
    expect(new Set(merged!.weekDays[1]).size).toBe(4)
  })

  it('keeps the furthest week and the earliest start', () => {
    const ahead = make({
      startedAt: '2026-08-05T00:00:00.000Z',
      currentWeek: 3,
      completedWeeks: [1, 2],
      weekDays: { 3: [day(9)] },
    })
    const behind = make({
      startedAt: '2026-08-01T00:00:00.000Z',
      currentWeek: 2,
      completedWeeks: [1],
      weekDays: { 2: [day(8)] },
    })
    const merged = mergePathProgress(ahead, behind)!
    expect(merged.currentWeek).toBe(3)
    expect(merged.completedWeeks).toEqual([1, 2])
    expect(merged.startedAt).toBe('2026-08-01T00:00:00.000Z')
    // Weeks only one side knew about survive.
    expect(merged.weekDays[2]).toEqual([day(8)])
    expect(merged.weekDays[3]).toEqual([day(9)])
  })

  it('cannot blend two different paths — the deeper one wins', () => {
    const ascent = make({ weekDays: { 1: [day(1), day(2), day(3)] } })
    const other = make({ pathId: 'other', weekDays: { 1: [day(1)] } })
    expect(mergePathProgress(other, ascent)).toBe(ascent)
    expect(mergePathProgress(ascent, other)).toBe(ascent)
  })
})
