// ============================================================
// Practice lists: the pull's resolvers for the runs, readings, Index runs
// and ratings that follow the account
// ============================================================
//
// Pure: raw strings in, the string both sides should hold out. The fixtures
// at the top are every shape the two stores have written since they began
// (git log -p of exercise-history-store.ts and ear-lab-store.ts), so a merge
// that loses one fails here before it can lose a singer's run.

import { describe, expect, it } from 'vitest'
import { EAR_CALIBRATIONS_KEPT, EAR_READINGS_KEPT, EXERCISE_HISTORY_KEPT, mergeEarCalibrationsOnPull, mergeEarRatingsOnPull, mergeEarReadingsOnPull, mergeExerciseHistoryOnPull, readPracticeList, } from './practice-lists'

const T0 = Date.UTC(2026, 5, 8, 9, 0)
const MINUTE = 60_000

/** A run as `recordExerciseResult` has stored one since October 2026. */
const run = (minute: number, type = 'pitch-hold', score = 80) => ({
  type,
  score,
  metrics: { avgAccuracy: score, holdTime: 4.2 },
  completedAt: T0 + minute * MINUTE,
  scoringVersion: 1,
})

/** A practice reading as `recordThresholdReading` has stored one since
 *  September 2026. */
const reading = (
  minute: number,
  drillId = 'hairline',
  source = 'practice',
) => ({
  drillId,
  value: 12.5,
  spread: 2.1,
  tracks: source === 'calibration' ? 3 : 1,
  source,
  ...(source === 'practice' ? { provisional: false } : {}),
  at: T0 + minute * MINUTE,
})

/** An Index run as `completeCalibrationRun` has stored one since August 2026. */
const indexRun = (minute: number) => ({
  at: T0 + minute * MINUTE,
  index: 512,
  parts: { resolution: 610, time: 480 },
  readings: [{ drillId: 'hairline', value: 9.5, spread: 1.2 }],
})

const rating = (value: number, attempts: number) => ({
  rating: value,
  attempts,
})

const list = (raw: string): unknown[] => JSON.parse(raw) as unknown[]

// ── Every shape the stores have written ────────────────────────────

/** exercise-history-store.ts, from its first commit (58bf17a9a). */
const RUN_SHAPES = [
  // The first shape, June 2026: no scoring version.
  {
    type: 'pitch-hold',
    score: 82,
    metrics: { avgAccuracy: 82, holdTime: 4.2 },
    completedAt: T0,
  },
  // Since October 2026 (904dfb438): the drill's scoring version.
  {
    type: 'arpeggio-jumper',
    score: 91,
    metrics: { avgAccuracy: 91, notesHit: 11, notesTotal: 12 },
    completedAt: T0 + 1 * MINUTE,
    scoringVersion: 2,
  },
  // Since November 2026 (6fba508b6): a run stopped before its end.
  {
    type: 'scale-runner',
    score: 40,
    metrics: { stoppedEarly: 1, avgAccuracy: 40 },
    completedAt: T0 + 2 * MINUTE,
    scoringVersion: 2,
  },
  // A metric a drill computed as NaN: JSON keeps it as null, and the
  // store reads the run back as it is.
  {
    type: 'siren',
    score: 0,
    metrics: { glideAccuracy: null, jumps: 3 },
    completedAt: T0 + 3 * MINUTE,
    scoringVersion: 2,
  },
  // A score computed as NaN.
  {
    type: 'vibrato',
    score: null,
    metrics: {},
    completedAt: T0 + 4 * MINUTE,
    scoringVersion: 1,
  },
  // A drill that records no metrics.
  {
    type: 'note-reading',
    score: 70,
    metrics: {},
    completedAt: T0 + 5 * MINUTE,
    scoringVersion: 1,
  },
  // A field a later build adds: kept, not stripped.
  {
    type: 'long-note-lantern',
    score: 77,
    metrics: { inBandSeconds: 6.5 },
    completedAt: T0 + 6 * MINUTE,
    scoringVersion: 1,
    laterField: 'kept',
  },
]

/** ear-lab-store.ts readings, from its first commit (7db94fb36). */
const READING_SHAPES = [
  // August 2026: a practice reading, before sprints could shorten a run.
  {
    drillId: 'hairline',
    value: 14,
    spread: 3,
    tracks: 1,
    source: 'practice',
    at: T0,
  },
  // Since September 2026 (854cca8c1): provisional, either way.
  {
    drillId: 'the-grid',
    value: 22.5,
    spread: 4,
    tracks: 1,
    source: 'practice',
    provisional: true,
    at: T0 + 1 * MINUTE,
  },
  {
    drillId: 'drift',
    value: 3.1,
    spread: 0.6,
    tracks: 1,
    source: 'practice',
    provisional: false,
    at: T0 + 2 * MINUTE,
  },
  // A calibration's pooled reading: three tracks, never provisional.
  {
    drillId: 'hairline',
    value: 9.5,
    spread: 1.2,
    tracks: 3,
    source: 'calibration',
    at: T0 + 3 * MINUTE,
  },
  // A value a staircase computed as NaN, kept as null.
  {
    drillId: 'colour',
    value: null,
    spread: null,
    tracks: 1,
    source: 'practice',
    provisional: true,
    at: T0 + 4 * MINUTE,
  },
]

/** ear-lab-store.ts Index runs, from its first commit (7db94fb36). */
const INDEX_RUN_SHAPES = [
  {
    at: T0,
    index: 512,
    parts: { resolution: 610, time: 480 },
    readings: [{ drillId: 'hairline', value: 9.5, spread: 1.2 }],
  },
  // A calibration before any faculty had a settled reading.
  { at: T0 + 1 * MINUTE, index: 0, parts: {}, readings: [] },
  // A part computed as NaN.
  {
    at: T0 + 2 * MINUTE,
    index: 433,
    parts: { resolution: null, shape: 520 },
    readings: [{ drillId: 'span', value: 6, spread: 0.5 }],
  },
]

describe('every shape the stores have written', () => {
  it.each([
    ['runs', RUN_SHAPES, mergeExerciseHistoryOnPull],
    ['readings', READING_SHAPES, mergeEarReadingsOnPull],
    ['Index runs', INDEX_RUN_SHAPES, mergeEarCalibrationsOnPull],
  ] as const)(
    'keeps each of the %s, field for field, beside an account that has none of them',
    (_kind, shapes, merge) => {
      const local = JSON.stringify([...shapes].reverse())

      const merged = merge(local, '[]')

      expect(list(merged)).toEqual([...shapes].reverse())
    },
  )

  it.each([
    ['runs', RUN_SHAPES, mergeExerciseHistoryOnPull],
    ['readings', READING_SHAPES, mergeEarReadingsOnPull],
    ['Index runs', INDEX_RUN_SHAPES, mergeEarCalibrationsOnPull],
  ] as const)(
    'keeps each of the %s when the two sides hold half each',
    (_kind, shapes, merge) => {
      const newestFirst = [...shapes].reverse()
      const phone = newestFirst.filter((_, i) => i % 2 === 0)
      const account = newestFirst.filter((_, i) => i % 2 === 1)

      const merged = merge(JSON.stringify(phone), JSON.stringify(account))

      expect(list(merged)).toEqual(newestFirst)
    },
  )
})

// ── The run list ───────────────────────────────────────────────────

describe('mergeExerciseHistoryOnPull', () => {
  it('merges two run lists by type and finish time, newest first, 100 kept', () => {
    // Arrange: this phone ran 70 times, the other phone 70, and one run is
    // on both (the account already has it).
    const phone = Array.from({ length: 70 }, (_, i) => run(2 * i))
    const other = Array.from({ length: 70 }, (_, i) => run(2 * i + 1))
    other.push(run(0))

    // Act
    const merged = list(
      mergeExerciseHistoryOnPull(
        JSON.stringify(phone.reverse()),
        JSON.stringify(other.reverse()),
      ),
    )

    // Assert: the newest 100 of the 140 distinct runs, newest first.
    expect(merged).toHaveLength(EXERCISE_HISTORY_KEPT)
    const times = merged.map((e) => (e as { completedAt: number }).completedAt)
    expect(times[0]).toBe(T0 + 139 * MINUTE)
    expect(times.at(-1)).toBe(T0 + 40 * MINUTE)
    expect([...times].sort((a, b) => b - a)).toEqual(times)
  })

  it('tells two drills that finished in the same millisecond apart', () => {
    const merged = list(
      mergeExerciseHistoryOnPull(
        JSON.stringify([run(5, 'siren')]),
        JSON.stringify([run(5, 'vibrato')]),
      ),
    )

    expect(merged.map((e) => (e as { type: string }).type).sort()).toEqual([
      'siren',
      'vibrato',
    ])
  })

  it('returns the same string when one side already holds the union', () => {
    const both = JSON.stringify([run(3), run(2), run(1)])
    // The phone's string is spaced differently, so a rewrite would show.
    const phone = JSON.stringify([run(3), run(2), run(1)], null, 1)
    const fewer = JSON.stringify([run(2)])

    expect(mergeExerciseHistoryOnPull(phone, both)).toBe(both)
    expect(mergeExerciseHistoryOnPull(fewer, both)).toBe(both)
    expect(mergeExerciseHistoryOnPull(phone, fewer)).toBe(phone)
  })

  it('keeps a run with a metric the phone stored as null', () => {
    // A NaN metric is null in storage. The store reads the run back, so
    // the merge keeps it rather than lose a run the phone still shows.
    const stored = { ...run(1), metrics: { glideAccuracy: null } }

    const merged = list(
      mergeExerciseHistoryOnPull(JSON.stringify([stored]), '[]'),
    )

    expect(merged).toEqual([stored])
  })

  it('keeps a run stored twice on the phone twice', () => {
    const twice = JSON.stringify([run(4), run(4)])

    const merged = list(
      mergeExerciseHistoryOnPull(twice, JSON.stringify([run(4)])),
    )

    expect(merged).toEqual([run(4), run(4)])
  })

  it('keeps an entry that has no type or time after the dated ones', () => {
    const odd = { score: 50, metrics: {} }

    const merged = list(
      mergeExerciseHistoryOnPull(
        JSON.stringify([odd, run(1)]),
        JSON.stringify([run(2)]),
      ),
    )

    expect(merged).toEqual([run(2), run(1), odd])
  })

  it('gives way to the side that parses', () => {
    const good = JSON.stringify([run(1)])

    expect(mergeExerciseHistoryOnPull('{not json', good)).toBe(good)
    expect(mergeExerciseHistoryOnPull(null, good)).toBe(good)
    expect(mergeExerciseHistoryOnPull(good, '{not json')).toBe(good)
    expect(mergeExerciseHistoryOnPull(good, '{"a":1}')).toBe(good)
    expect(mergeExerciseHistoryOnPull('7', 'also not a list')).toBe(
      'also not a list',
    )
  })

  it('comes to the same list from either side', () => {
    const a = JSON.stringify([run(9), run(4), run(1, 'siren')])
    const b = JSON.stringify([run(7), run(4), run(2, 'siren')])

    expect(list(mergeExerciseHistoryOnPull(a, b))).toEqual(
      list(mergeExerciseHistoryOnPull(b, a)),
    )
  })
})

// ── The Ear Lab's lists ────────────────────────────────────────────

describe('mergeEarReadingsOnPull', () => {
  it('merges readings by drill, source and time, 300 kept', () => {
    const phone = Array.from({ length: 200 }, (_, i) => reading(i))
    // The account holds the same times on another drill, the same drill
    // and time from a calibration, and 20 of this phone's own readings.
    const account = [
      ...Array.from({ length: 150 }, (_, i) => reading(i, 'drift')),
      reading(199, 'hairline', 'calibration'),
      ...phone.slice(180),
    ]

    const merged = list(
      mergeEarReadingsOnPull(
        JSON.stringify(phone.reverse()),
        JSON.stringify(account.reverse()),
      ),
    )

    expect(merged).toHaveLength(EAR_READINGS_KEPT)
    expect(merged[0]).toMatchObject({ at: T0 + 199 * MINUTE })
    const keys = merged.map((e) => {
      const r = e as { drillId: string; source: string; at: number }
      return `${r.drillId}|${r.source}|${r.at}`
    })
    expect(new Set(keys).size).toBe(EAR_READINGS_KEPT)
    expect(keys).toContain(`hairline|calibration|${T0 + 199 * MINUTE}`)
  })

  it('gives way to the side that parses', () => {
    const good = JSON.stringify([reading(1)])

    expect(mergeEarReadingsOnPull('nope', good)).toBe(good)
    expect(mergeEarReadingsOnPull(good, 'nope')).toBe(good)
  })
})

describe('mergeEarCalibrationsOnPull', () => {
  it('merges Index runs by time, 120 kept', () => {
    const phone = Array.from({ length: 100 }, (_, i) => indexRun(2 * i))
    const other = Array.from({ length: 100 }, (_, i) => indexRun(2 * i + 1))

    const merged = list(
      mergeEarCalibrationsOnPull(
        JSON.stringify(phone.reverse()),
        JSON.stringify(other.reverse()),
      ),
    )

    expect(merged).toHaveLength(EAR_CALIBRATIONS_KEPT)
    expect(merged[0]).toEqual(indexRun(199))
    expect(merged.at(-1)).toEqual(indexRun(80))
  })

  it('returns the same string when one side already holds the union', () => {
    const both = JSON.stringify([indexRun(2), indexRun(1)])

    expect(
      mergeEarCalibrationsOnPull(JSON.stringify([indexRun(1)]), both),
    ).toBe(both)
  })
})

// ── The ratings ────────────────────────────────────────────────────

describe('mergeEarRatingsOnPull', () => {
  it('keeps, per drill, the rating with more answers behind it', () => {
    const phone = JSON.stringify({
      home: rating(1310, 42),
      leap: rating(1150, 8),
    })
    const account = JSON.stringify({
      home: rating(1405, 30),
      leap: rating(1220, 19),
      stack: rating(1190, 12),
    })

    const merged = JSON.parse(mergeEarRatingsOnPull(phone, account)) as Record<
      string,
      unknown
    >

    expect(merged).toEqual({
      home: rating(1310, 42),
      leap: rating(1220, 19),
      stack: rating(1190, 12),
    })
  })

  it("keeps the account's rating when both have as many answers", () => {
    const account = JSON.stringify({ home: rating(1250, 20) })

    expect(
      mergeEarRatingsOnPull(
        JSON.stringify({ home: rating(1300, 20) }),
        account,
      ),
    ).toBe(account)
  })

  it('returns the same string when one side already holds the winners', () => {
    const phone = JSON.stringify({
      home: rating(1310, 42),
      leap: rating(1150, 8),
    })

    expect(
      mergeEarRatingsOnPull(phone, JSON.stringify({ home: rating(1200, 3) })),
    ).toBe(phone)
  })

  it('lets a rating with a count beat one without', () => {
    const merged = JSON.parse(
      mergeEarRatingsOnPull(
        JSON.stringify({ home: { rating: 1500 } }),
        JSON.stringify({ home: rating(1200, 1) }),
      ),
    ) as Record<string, unknown>

    expect(merged.home).toEqual(rating(1200, 1))
  })

  it('gives way to the side that parses', () => {
    const good = JSON.stringify({ home: rating(1200, 1) })

    expect(mergeEarRatingsOnPull('[1,2]', good)).toBe(good)
    expect(mergeEarRatingsOnPull(good, 'null')).toBe(good)
  })
})

describe('readPracticeList', () => {
  it('reads what the stores read: any JSON list, nothing else', () => {
    expect(readPracticeList('[1,{"a":2}]')).toEqual([1, { a: 2 }])
    expect(readPracticeList('{}')).toBeNull()
    expect(readPracticeList('')).toBeNull()
    expect(readPracticeList(null)).toBeNull()
  })
})
