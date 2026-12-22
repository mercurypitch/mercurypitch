// ============================================================
// What the Progress record could read, in English, pinned before it moves
// ============================================================
//
// The model says of each part of a record how much of it was read
// (buildCoverage in model.ts). The page draws two of those labels at its
// foot, and names the parts it could not read in the line over a record
// read in part (useProgressRecord.ts). Both are held here as a singer reads
// them, and then every label by its own id. Written before the words moved
// into messages, and left as it was by the move.

import { cleanup, renderHook, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ loadProgressModel: vi.fn() }))

vi.mock('@/db/services/auth-service', () => ({ accountHeld: () => false }))
vi.mock('@/db/services/session-service', () => ({
  sessionRecordVersion: () => 0,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }))
vi.mock('./progress-data', () => ({
  loadProgressModel: mocks.loadProgressModel,
}))

import type { ProgressModelInput } from './model'
import { modelOf, run } from './progress-moments.fixture'
import { buildProgressPageSnapshot } from './progress-view-model'
import { useProgressRecord } from './useProgressRecord'

/** A run whose length was measured, so the record can say how long it was. */
const MEASURED = { records: [run('08-09', { durationMs: 60_000 })] }

const inPart = (totalAvailable: number | null) => ({
  sessionHistory: { complete: false, totalAvailable },
})

/** The line at the foot of the page. */
const foot = (input: Partial<ProgressModelInput>): string =>
  buildProgressPageSnapshot(modelOf(input), { accountHeld: true }).coverage
    .detail

describe('the foot of the page, word for word', () => {
  it.each([
    ['a history read whole', {}, 'All scored sessions currently available'],
    [
      'one run of forty-two',
      { ...MEASURED, ...inPart(42) },
      'Latest 1 of 42 scored sessions',
    ],
    [
      'two runs of five thousand',
      { records: [run('08-08'), run('08-09')], ...inPart(5231) },
      'Latest 2 of 5231 scored sessions',
    ],
    [
      'one run of no one knows how many',
      { ...MEASURED, ...inPart(null) },
      'Latest 1 scored sessions',
    ],
    [
      'two runs of no one knows how many',
      { records: [run('08-08'), run('08-09')], ...inPart(null) },
      'Latest 2 scored sessions',
    ],
    [
      'a history that could not be read',
      { availability: { sessions: false } },
      'Scored session history unavailable',
    ],
  ] satisfies Array<[string, Partial<ProgressModelInput>, string]>)(
    'says %s',
    (_, input, read) => {
      expect(foot(input)).toBe(
        `${read} · 13 calendar weeks. Session, exercise, challenge and weekly results share this record source.`,
      )
    },
  )
})

describe('the line over a record read in part, word for word', () => {
  afterEach(() => {
    cleanup()
    mocks.loadProgressModel.mockReset()
  })

  it.each([
    [
      'the history',
      { ...MEASURED, availability: { sessions: false } },
      'Scored session history unavailable and 13 calendar weeks. The available record is still shown.',
    ],
    [
      'the voiceprints',
      { ...MEASURED, availability: { voiceprints: false } },
      'Voiceprint history unavailable. The available record is still shown.',
    ],
    [
      'what the account did',
      { ...MEASURED, availability: { activity: false } },
      'Account activity unavailable. The available record is still shown.',
    ],
    [
      'the marks',
      { ...MEASURED, availability: { account: false } },
      'Earned marks unavailable. The available record is still shown.',
    ],
    [
      'the marks, of runs nobody timed',
      { records: [run('08-09')], availability: { account: false } },
      'Earned marks unavailable and Practice minutes not shown. The available record is still shown.',
    ],
    [
      'the marks and what the account did',
      { ...MEASURED, availability: { account: false, activity: false } },
      'Account activity unavailable and Earned marks unavailable. The available record is still shown.',
    ],
  ] satisfies Array<[string, Partial<ProgressModelInput>, string]>)(
    'names %s',
    async (_, input, said) => {
      mocks.loadProgressModel.mockResolvedValue(modelOf(input))
      const { result } = renderHook(() => useProgressRecord())
      await waitFor(() => expect(result.status()).toBe('error'))
      expect(result.errorMessage()).toBe(said)
    },
  )
})

describe('every label and its line, by its own id', () => {
  /** What the model says of each part it read. */
  const read = (input: Partial<ProgressModelInput>) =>
    Object.fromEntries(
      modelOf(input).coverage.map(({ id, label, detail }) => [
        id,
        [label, detail],
      ]),
    )

  it('says a record read whole', () => {
    expect(read({ ...MEASURED, currentStreak: 3 })).toEqual({
      sessions: [
        'All scored sessions currently available',
        'Session, exercise, challenge and weekly results share this record source.',
      ],
      rhythm: [
        '13 calendar weeks',
        'Practice days use the device local date of each scored session.',
      ],
      scores: [
        'Like-for-like personal bests',
        'A score is compared only with the same source and task or song.',
      ],
      streak: [
        'Current streak plus loaded history',
        'The longest value may predate the loaded session window.',
      ],
      voiceprints: [
        'Measured voiceprints',
        'Growth appears only when both the first and latest metric exist.',
      ],
      'account-activity': [
        'Registered-account activity',
        'Playlists, karaoke, stems, melodies and Ascent acts are not stored while signed out.',
      ],
      recognition: [
        'Earned badges and achievements',
        'Only saved badge and achievement records appear on the milestone shelf.',
      ],
      duration: [
        'Measured practice time available',
        'Every available scored session carries measured duration.',
      ],
    })
  })

  it('says a record of which nothing could be read', () => {
    const labels = Object.entries(
      read({
        availability: {
          sessions: false,
          voiceprints: false,
          activity: false,
          account: false,
        },
      }),
    ).map(([id, [label]]) => [id, label])
    expect(labels).toEqual([
      ['sessions', 'Scored session history unavailable'],
      ['rhythm', '13 calendar weeks'],
      ['scores', 'Like-for-like personal bests'],
      ['streak', 'Loaded session streaks only'],
      ['voiceprints', 'Voiceprint history unavailable'],
      ['account-activity', 'Account activity unavailable'],
      ['recognition', 'Earned marks unavailable'],
      ['duration', 'Practice minutes not shown'],
    ])
  })
})
