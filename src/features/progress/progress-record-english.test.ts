// ============================================================
// The Progress record's English, pinned before it moves into messages
// ============================================================
//
// Every line the view model writes, held to its exact English: each kind
// of moment with its title, its reason and its evidence, the weeks, the
// rhythm, the skill threads, the voice, the paths, the milestones, the
// league, the history and the coverage. Every line built from a count is
// read at 0, 1 and 2 where the record can hold them, and the points, which
// round to a tenth first, at -1, 0.5 and 1.5 too. These cases were written
// before the words moved into their messages module and stay as they are
// through the move, so the move is seen to change no word.
//
// A date is written by the machine, in its own language, so a date here is
// asked of the same formatter: the words around it are what is pinned.

import { describe, expect, it } from 'vitest'
import type { Achievement, BadgeDefinition, SessionRecord, SessionSource, UserAchievement, UserActivity, UserBadge, } from '@/db/entities'
import type { LeagueMe, LeagueRung } from '@/db/services/league-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { ProgressModel, ProgressModelInput, ProgressOneMoment, ProgressScorePoint, } from './model'
import { buildProgressModel } from './model'
import type { BuildProgressPageSnapshotOptions } from './progress-view-model'
import { buildProgressPageSnapshot, progressMomentToView, } from './progress-view-model'
import type { ProgressMomentView, ProgressPageSnapshot } from './ProgressPage'

/** A Tuesday: its week began on Monday 10 August. */
const NOW = new Date('2026-08-11T12:00:00.000Z')
const AT = '2026-08-09T10:00:00.000Z'

const written = (key: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(undefined, options).format(
    new Date(`${key}T12:00:00`),
  )
const day = (key: string): string =>
  written(key, { year: 'numeric', month: 'short', day: 'numeric' })
const shortDay = (key: string): string =>
  written(key, { month: 'short', day: 'numeric' })

function modelOf(overrides: Partial<ProgressModelInput> = {}): ProgressModel {
  return buildProgressModel(
    {
      records: [],
      voiceprints: [],
      badgeDefinitions: [],
      userBadges: [],
      achievementDefinitions: [],
      userAchievements: [],
      challengeDefinitions: [],
      activityRows: [],
      recentActivity: [],
      league: null,
      ...overrides,
    },
    { now: NOW },
  )
}

function snapshotOf(
  overrides: Partial<ProgressModelInput> = {},
  options: Partial<BuildProgressPageSnapshotOptions> = {},
): ProgressPageSnapshot {
  return buildProgressPageSnapshot(modelOf(overrides), {
    accountHeld: true,
    ...options,
  })
}

function record(
  id: string,
  at: string,
  overrides: Partial<SessionRecord> = {},
): SessionRecord {
  return {
    id,
    createdAt: at,
    updatedAt: at,
    userId: 'user-1',
    melodyName: 'Long Note',
    startedAt: at,
    endedAt: at,
    score: 82,
    accuracy: 80,
    notesHit: 9,
    notesTotal: 10,
    streak: 1,
    source: 'exercise',
    results: [],
    ...overrides,
  }
}

/** `n` runs on the days given, one after another. */
function runsOn(...days: string[]): SessionRecord[] {
  return days.map((key, index) =>
    record(`run-${index}`, `${key}T1${index}:00:00.000Z`),
  )
}

function voiceprint(
  summary: Partial<VoiceprintRecord['summary']> = {},
  overrides: Partial<VoiceprintRecord> = {},
): VoiceprintRecord {
  return {
    id: 'voice',
    takenAt: AT,
    source: 'mirror',
    twin: null,
    summary: {
      lowMidi: 48,
      highMidi: 69,
      semitones: 21,
      accuracy: 88,
      steadiness: 77,
      ...summary,
    },
    ...overrides,
  }
}

function badge(
  tier: BadgeDefinition['tier'],
  overrides: Partial<BadgeDefinition> = {},
): BadgeDefinition {
  return {
    id: `badge-${tier}`,
    createdAt: AT,
    updatedAt: AT,
    name: 'First Light',
    description: 'A first run.',
    icon: 'star',
    tier,
    category: 'practice',
    unlockCondition: 'Finish one run.',
    sortOrder: 1,
    ...overrides,
  }
}

function earned(badgeId: string, earnedAt: string): UserBadge {
  return {
    id: `earned-${badgeId}`,
    createdAt: AT,
    updatedAt: AT,
    userId: 'user-1',
    badgeId,
    earnedAt,
  }
}

function moment(
  kind: ProgressOneMoment['kind'],
  overrides: Partial<ProgressOneMoment> = {},
): ProgressOneMoment {
  return {
    kind,
    priority: 1,
    headline: 'The share card reads this',
    detail: 'and this',
    occurredAt: AT,
    ...overrides,
  }
}

/** What a moment's card says around its evidence. */
const words = (view: ProgressMomentView): string[] => [
  view.kindLabel,
  view.title,
  view.reason,
  view.confidenceLabel,
]

/** The evidence, as its tiles read: a label and its value. */
const facts = (view: ProgressMomentView): string[][] =>
  view.evidence.map((fact) =>
    fact.detail === undefined
      ? [fact.label, fact.value]
      : [fact.label, fact.value, fact.detail],
  )

const PRACTICE_BASIS = 'Based on the practice details available here.'

describe("a moment's words", () => {
  const milestone = (
    kind: 'badge' | 'achievement',
    tier?: BadgeDefinition['tier'],
  ): ProgressOneMoment =>
    moment('milestone', {
      milestone: {
        id: 'mark',
        kind,
        name: 'First Light',
        description: 'A first run.',
        icon: 'star',
        occurredAt: AT,
        tier,
      },
    })

  it('says a milestone, and what kind of mark it was', () => {
    const view = progressMomentToView(modelOf(), milestone('badge', 'gold'))
    expect(words(view)).toEqual([
      'Milestone',
      'First Light is now part of your record.',
      'This is the newest recently earned mark in the loaded record.',
      PRACTICE_BASIS,
    ])
    expect(view.context).toBe(day('2026-08-09'))
    expect(facts(view)).toEqual([
      ['Earned mark', 'Badge', 'gold'],
      ['Earned', day('2026-08-09')],
    ])
    expect(
      facts(progressMomentToView(modelOf(), milestone('achievement'))),
    ).toEqual([
      ['Earned mark', 'Achievement'],
      ['Earned', day('2026-08-09')],
    ])
  })

  it.each(['bronze', 'silver', 'gold', 'platinum'] as const)(
    "names a badge's %s tier by its word",
    (tier) => {
      const view = progressMomentToView(modelOf(), milestone('badge', tier))
      expect(view.evidence[0].detail).toBe(tier)
    },
  )

  const best = [
    record('first', '2026-08-01T10:00:00.000Z', {
      score: 61,
      comparabilityKey: 'voice:exercise:long-note:v1',
    }),
    record('best', AT, {
      score: 82,
      comparabilityKey: 'voice:exercise:long-note:v1',
    }),
  ]

  it('says a personal best, with the scores behind it', () => {
    const view = snapshotOf({ records: best }).moment
    expect(words(view)).toEqual([
      'Comparable best',
      'A new like-for-like best on Long Note.',
      'This score beat an earlier attempt of the same exercise or song.',
      PRACTICE_BASIS,
    ])
    expect(facts(view)).toEqual([
      ['Current score', '82%'],
      ['Previous comparable best', '61%'],
      ['Difference', '21 points'],
    ])
    expect(view.primaryAction?.label).toBe('Open Exercises')
  })

  it('says a personal best whose run it cannot name', () => {
    expect(progressMomentToView(modelOf(), moment('personal-best')).title).toBe(
      'A new like-for-like best on this practice.',
    )
  })

  it.each([
    [0, '0 points'],
    [1, '1 point'],
    [2, '2 points'],
    [-1, '-1 point'],
    [0.5, '0.5 points'],
    [1.5, '1.5 points'],
    // Rounded to a tenth before it is counted.
    [0.96, '1 point'],
    [1.04, '1 point'],
    [-0.04, '0 points'],
    [12.25, '12.3 points'],
  ])('counts a difference of %s as "%s"', (improvement, said) => {
    const model = modelOf({ records: best })
    const points = model.scoreTrend.points.map(
      (point): ProgressScorePoint =>
        point.recordId === 'best' ? { ...point, improvement } : point,
    )
    const view = progressMomentToView(
      { ...model, scoreTrend: { ...model.scoreTrend, points } },
      moment('personal-best', { recordId: 'best', score: 82 }),
    )
    expect(facts(view).at(-1)).toEqual(['Difference', said])
  })

  it('says a voiceprint that moved', () => {
    const view = snapshotOf({
      voiceprints: [
        voiceprint(
          { accuracy: 70 },
          { id: 'old', takenAt: '2026-08-01T10:00:00.000Z' },
        ),
        voiceprint(),
      ],
    }).moment
    expect(words(view)).toEqual([
      'Voiceprint',
      'Your voiceprint has a new reading.',
      'The first and latest saved voiceprints share measured fields, and at least one change cleared the display threshold.',
      PRACTICE_BASIS,
    ])
    expect(facts(view)).toEqual([
      ['Latest measured range', 'C3-A4'],
      ['Latest accuracy', '88%'],
      ['Latest steadiness', '77%'],
    ])
    expect(view.primaryAction?.label).toBe('Explore constellation')
  })

  it('says a first voiceprint, with its closest singer and without', () => {
    const reading = (twin: string | null) =>
      snapshotOf({ voiceprints: [voiceprint({}, { twin })] }).moment
    expect(words(reading(null))).toEqual([
      'Voiceprint',
      'Your voiceprint is saved.',
      'Your saved voiceprint is the only reading so far, and no practice is recorded yet.',
      'Based on your saved voiceprint.',
    ])
    expect(reading(null).primaryAction?.label).toBe('Start an exercise')
    expect(reading('Frank Sinatra').title).toBe(
      'You share a range with Frank Sinatra.',
    )
  })

  it.each([
    [0, 'You kept a practice streak of 0 days.', '0 days'],
    [1, 'You kept a practice streak of 1 day.', '1 day'],
    [2, 'You kept a practice streak of 2 days.', '2 days'],
  ])('says a streak of %i', (currentStreak, title, value) => {
    const view = progressMomentToView(
      modelOf({ currentStreak, records: runsOn('2026-08-09') }),
      moment('consistency'),
    )
    expect(words(view)).toEqual([
      'Consistency',
      title,
      'Your current streak is the clearest consistency signal.',
      'Based on your saved practice dates.',
    ])
    expect(facts(view)).toEqual([
      ['Current streak', value],
      ['Active weeks', '1'],
      ['Recorded attempts', '1'],
    ])
  })

  it('says a streak it has no count of', () => {
    const view = progressMomentToView(modelOf(), moment('consistency'))
    expect(view.title).toBe('Your practice rhythm is still active.')
  })

  it('says a challenge sung, a Legend Attempt and one it cannot name', () => {
    const challenge = (source: SessionSource) =>
      snapshotOf({
        records: [record('sung', AT, { melodyName: 'Crown line', source })],
      }).moment
    const view = challenge('challenge')
    expect(words(view)).toEqual([
      'Challenge',
      'You completed Crown line.',
      'This is the latest recorded challenge or Legend Attempt.',
      PRACTICE_BASIS,
    ])
    expect(view.context).toBe(`Challenges · ${day('2026-08-09')}`)
    expect(facts(view)).toEqual([
      ['Recorded score', '82%'],
      ['Practice kind', 'Challenges'],
      ['Recorded', day('2026-08-09')],
    ])
    expect(view.primaryAction?.label).toBe('Open Challenges')

    const legend = challenge('weekly')
    expect(legend.context).toBe(`Legend Attempt · ${day('2026-08-09')}`)
    expect(facts(legend)[1]).toEqual(['Practice kind', 'Legend Attempt'])
    expect(legend.primaryAction?.label).toBe('Open Challenges')

    expect(progressMomentToView(modelOf(), moment('challenge')).title).toBe(
      'You completed a challenge.',
    )
  })

  it("says a challenge that kept the take's pitch trace", () => {
    const trace = { at: AT } as unknown as ProgressOneMoment['trace']
    expect(
      progressMomentToView(modelOf(), moment('challenge', { trace })).reason,
    ).toBe(
      'This is the latest recorded challenge or Legend Attempt with a saved pitch trace from that take.',
    )
  })

  it.each([
    [0, '0 days'],
    [1, '1 day'],
    [7, '7 days'],
  ])('says a return after %i days', (returnGapDays, away) => {
    const view = progressMomentToView(
      modelOf(),
      moment('return', { returnGapDays }),
    )
    expect(words(view)).toEqual([
      'Return',
      'You found your way back.',
      'This is the first recorded practice after a gap of at least seven days.',
      'Based on your saved practice dates.',
    ])
    expect(facts(view)).toEqual([
      ['Time away', away],
      ['Recorded', day('2026-08-09')],
    ])
  })

  it('says the latest practice, and one it cannot name', () => {
    const view = snapshotOf({
      records: [record('sung', AT, { source: 'practice' })],
    }).moment
    expect(words(view)).toEqual([
      'Latest practice',
      'You completed Long Note.',
      'No stronger recent candidate outranked the latest completed attempt.',
      PRACTICE_BASIS,
    ])
    expect(view.context).toBe(`Singing · ${day('2026-08-09')}`)
    expect(facts(view)[1]).toEqual(['Practice kind', 'Singing'])
    expect(view.primaryAction?.label).toBe('Open Singing')
    expect(
      progressMomentToView(modelOf(), moment('latest-attempt')).title,
    ).toBe('You completed your latest practice.')
  })

  it('says a record with nothing in it yet', () => {
    const view = snapshotOf().moment
    expect(words(view)).toEqual([
      'First reading',
      'Your next moment starts here.',
      'Complete a scored practice to begin the record.',
      'No scored reading yet.',
    ])
    expect(view.context).toBe('Loaded progress record')
    expect(view.evidence).toEqual([])
    expect(view.primaryAction).toBeUndefined()
  })

  it('says the other moments on offer by title and kind', () => {
    const others = snapshotOf({ records: best }).alternateMoments
    expect(others?.map((option) => [option.kindLabel, option.title])).toEqual([
      ['Return', 'You found your way back.'],
      ['Latest practice', 'You completed Long Note.'],
    ])
  })
})

describe('the weeks', () => {
  /** Monday 3 to Sunday 9 August, the week before this one. */
  const lastWeek = (overrides: Partial<ProgressModelInput>) =>
    snapshotOf(overrides).weeks.at(-2)

  it.each([
    [0, 0, [], 'No scored practice recorded in this week.'],
    [1, 1, ['2026-08-04'], '1 scored attempt across 1 active day.'],
    [
      2,
      1,
      ['2026-08-04', '2026-08-04'],
      '2 scored attempts across 1 active day.',
    ],
    [
      2,
      2,
      ['2026-08-04', '2026-08-05'],
      '2 scored attempts across 2 active days.',
    ],
  ])(
    'counts %i attempts over %i days',
    (attempts, days, on: string[], summary) => {
      const week = lastWeek({ records: runsOn(...on) })
      expect(week?.attemptsLabel).toBe(
        ['0 attempts', '1 attempt', '2 attempts'][attempts],
      )
      expect(week?.activeDaysLabel).toBe(
        ['0 active days', '1 active day', '2 active days'][days],
      )
      expect(week?.summary).toBe(summary)
    },
  )

  it('says an empty week of a history that is not all loaded', () => {
    expect(
      lastWeek({ sessionHistory: { complete: false, totalAvailable: 42 } })
        ?.summary,
    ).toBe('No scored attempt appears in the loaded history for this week.')
  })

  it('names a week by its first and last days, this one by today', () => {
    const { weeks } = snapshotOf()
    expect(weeks.at(-2)?.rangeLabel).toBe(
      `${shortDay('2026-08-03')} to ${shortDay('2026-08-09')}`,
    )
    expect(weeks.at(-1)?.rangeLabel).toBe(
      `${shortDay('2026-08-10')} to ${shortDay('2026-08-11')}`,
    )
  })
})

describe('the rhythm', () => {
  it.each([
    [
      [],
      'The last 13 weeks are still quiet.',
      'Finish a scored practice to leave the first mark in this period.',
    ],
    [
      ['2026-08-04'],
      '1 active week in view.',
      '1 scored attempt across 1 active day.',
    ],
    [
      ['2026-08-04', '2026-08-05'],
      '1 active week in view.',
      '2 scored attempts across 2 active days.',
    ],
    [
      ['2026-07-28', '2026-08-04', '2026-08-04'],
      '2 active weeks in view.',
      '3 scored attempts across 2 active days.',
    ],
  ])('says the runs of %j', (on: string[], title, summary) => {
    const { rhythm } = snapshotOf({ records: runsOn(...on) })
    expect([rhythm.title, rhythm.summary]).toEqual([title, summary])
  })

  it('names its figures', () => {
    const tiles = (currentStreak: number | null) =>
      snapshotOf({
        currentStreak,
        records: runsOn('2026-08-04'),
      }).rhythm.facts.map((fact) => [fact.label, fact.value])
    expect(tiles(null)).toEqual([
      ['Active days', '1'],
      ['Scored attempts', '1'],
      ['Practice kinds', '1'],
    ])
    expect(tiles(0)).toEqual([
      ['Current streak', '0 days'],
      ['Active days', '1'],
      ['Scored attempts', '1'],
    ])
    expect(tiles(1)[0]).toEqual(['Current streak', '1 day'])
    expect(tiles(2)[0]).toEqual(['Current streak', '2 days'])
  })
})

describe('the skill threads', () => {
  const threadOf = (scores: number[], overrides: Partial<SessionRecord> = {}) =>
    snapshotOf({
      records: scores.map((score, index) =>
        record(`run-${index}`, `2026-08-0${index + 1}T10:00:00.000Z`, {
          score,
          comparabilityKey: 'voice:exercise:long-note:v1',
          ...overrides,
        }),
      ),
    }).skillThreads

  it.each([
    [0.5, '0.5 points'],
    [1, '1 point'],
    [1.5, '1.5 points'],
    [2, '2 points'],
    [21, '21 points'],
  ])('says a latest score %s above the last best', (by, points) => {
    expect(threadOf([60, 60 + by])[0].summary).toBe(
      `The latest score is ${points} above the previous comparable best.`,
    )
  })

  it('counts the attempts when the latest is no new best', () => {
    // One attempt makes no thread, so two is the fewest it counts.
    expect(threadOf([82])).toEqual([])
    expect(threadOf([82, 80])[0].summary).toBe(
      '2 scored attempts were recorded for the same exercise or song.',
    )
    expect(threadOf([82, 80, 70])[0].summary).toBe(
      '3 scored attempts were recorded for the same exercise or song.',
    )
  })

  it.each([
    ['practice', 'Singing · same task setup', 'Open Singing'],
    ['exercise', 'Exercises · same task setup', 'Open Exercises'],
    ['challenge', 'Challenges · same task setup', 'Open Challenges'],
    ['weekly', 'Legend Attempt · same task setup', 'Open Challenges'],
  ] as const)('says a thread of %s', (source, context, action) => {
    const thread = threadOf([60, 82], { source })[0]
    expect(thread.context).toBe(context)
    expect(thread.metricLabel).toBe('Score')
    expect(thread.action?.label).toBe(action)
  })

  it('says a thread on an older scoring', () => {
    const at = (id: string, on: string, version: number) =>
      record(id, `${on}T10:00:00.000Z`, {
        comparabilityKey: `voice:exercise:long-note:v${version}`,
      })
    const labels = snapshotOf({
      records: [
        at('old-1', '2026-07-01', 1),
        at('old-2', '2026-07-02', 1),
        at('new-1', '2026-08-01', 2),
        at('new-2', '2026-08-02', 2),
      ],
    }).skillThreads.map((thread) => thread.label)
    expect(labels).toEqual(['Long Note', 'Long Note (earlier scoring)'])
  })
})

describe('the voice', () => {
  it('says what a first voiceprint would add', () => {
    const voice = snapshotOf().voice
    expect(voice?.title).toBe('Map your voice to begin this chapter.')
    expect(voice?.measuredAtLabel).toBe('No saved voiceprint')
    expect(voice?.description).toBe(
      'A saved Voice Mirror reading can place measured range, accuracy, and steadiness beside practice history.',
    )
    expect(voice?.actions.map((action) => action.label)).toEqual([
      'Map my voice again',
      'Open Analysis',
    ])
  })

  it('says the latest reading, its date and its measurements', () => {
    const voice = snapshotOf({ voiceprints: [voiceprint()] }).voice
    expect(voice?.title).toBe('Your latest measured voiceprint.')
    expect(voice?.measuredAtLabel).toBe(`Mapped ${day('2026-08-09')}`)
    expect(voice?.description).toBe(
      'This chapter shows only the latest saved reading. Each measurement stays separate; there is no composite voice score.',
    )
    expect(
      voice?.metrics.map((metric) => [metric.label, metric.value]),
    ).toEqual([
      ['Measured range', 'C3-A4'],
      ['Measured span', '21 semitones'],
      ['Accuracy', '88%'],
      ['Steadiness', '77%'],
    ])
  })

  it('says a reading with a closest singer, and one with no date', () => {
    const voice = snapshotOf({
      voiceprints: [voiceprint({}, { twin: 'Freddie Mercury', takenAt: '' })],
    }).voice
    expect(voice?.title).toBe(
      'Your latest voiceprint overlaps with Freddie Mercury.',
    )
    expect(voice?.measuredAtLabel).toBe('Mapped on an unknown date')
    expect(voice?.actions.map((action) => action.label)).toEqual([
      'Map my voice again',
      'Open Analysis',
      'Explore constellation',
    ])
  })

  it.each([
    [0, '0 semitones'],
    [1, '1 semitone'],
    [2, '2 semitones'],
    // Rounded to a whole semitone before it is counted.
    [1.4, '1 semitone'],
  ])('counts a span of %s', (semitones, said) => {
    const metrics = snapshotOf({ voiceprints: [voiceprint({ semitones })] })
      .voice?.metrics
    expect(metrics?.find((metric) => metric.id === 'span')?.value).toBe(said)
  })
})

describe('the paths', () => {
  const act = (
    kind: UserActivity['kind'],
    index: number,
    at = AT,
  ): UserActivity => ({
    id: `${kind}-${index}`,
    createdAt: at,
    updatedAt: at,
    userId: 'user-1',
    kind,
    refId: `${kind}-${index}`,
    at,
  })

  const pathsOf = (
    kind: UserActivity['kind'],
    count: number,
    complete: boolean,
    records: SessionRecord[] = [],
  ) => {
    const rows = Array.from({ length: count }, (_, index) => act(kind, index))
    return snapshotOf({
      records,
      activityRows: rows,
      recentActivity: rows,
      activityHistory: { complete, totalAvailable: count },
    }).paths
  }

  // None done draws no path, so one is the fewest it counts.
  it.each([
    [
      'song_completed',
      'Karaoke performances',
      '1 recorded performance',
      '2 recorded performances',
      'Open Karaoke',
    ],
    [
      'playlist_created',
      'Playlists made',
      '1 playlist made',
      '2 playlists made',
      'Open Karaoke',
    ],
    [
      'playlist_completed',
      'Playlists completed',
      '1 recorded playlist completion',
      '2 recorded playlist completions',
      'Open Karaoke',
    ],
    [
      'stems_separated',
      'Stems separated',
      '1 recorded stem separation',
      '2 recorded stem separations',
      'Open Karaoke',
    ],
    [
      'melody_created',
      'Melodies created',
      '1 recorded melody',
      '2 recorded melodies',
      'Open Compose',
    ],
    [
      'ascent_week_completed',
      'Ascent weeks',
      '1 completed week',
      '2 completed weeks',
      'Open Ascent',
    ],
    [
      'karaoke_scored',
      'Karaoke runs scored',
      '1 scored run',
      '2 scored runs',
      'Open Karaoke',
    ],
  ] as const)('says the %s path', (kind, label, one, two, action) => {
    expect(pathsOf(kind, 0, true).segments).toEqual([])
    const said = (count: number, complete: boolean) =>
      pathsOf(kind, count, complete).segments.map((path) => [
        path.label,
        path.detail,
      ])
    expect(said(1, true)).toEqual([[label, `${one} · recorded overall`]])
    expect(said(2, true)).toEqual([[label, `${two} · recorded overall`]])
    expect(said(1, false)).toEqual([
      [label, `At least ${one} in loaded account history`],
    ])
    expect(said(2, false)).toEqual([
      [label, `At least ${two} in loaded account history`],
    ])
    const { recommendation, recommendationReason } = pathsOf(kind, 1, true)
    expect(recommendation?.label).toBe(action)
    expect(recommendationReason).toBe(`Your most recent account act: ${label}.`)
  })

  it.each([
    ['practice', 'Singing', 'Open Singing', 'Singing appears'],
    ['exercise', 'Exercises', 'Open Exercises', 'Exercises appear'],
    ['challenge', 'Challenges', 'Open Challenges', 'Challenges appear'],
    ['weekly', 'Legend Attempt', 'Open Challenges', 'A Legend Attempt appears'],
  ] as const)('says the %s path', (source, label, action, appears) => {
    const paths = (...on: string[]) =>
      snapshotOf({
        records: runsOn(...on).map((run) => ({ ...run, source })),
      }).paths
    const one = paths('2026-08-04')
    expect(one.segments.map((path) => [path.label, path.detail])).toEqual([
      [label, '1 active day in this view'],
    ])
    expect(paths('2026-08-04', '2026-08-05').segments[0].detail).toBe(
      '2 active days in this view',
    )
    expect(one.recommendation?.label).toBe(action)
    expect(one.recommendationReason).toBe(
      `${appears} in your most recent active day.`,
    )
  })

  it('says what the paths cover', () => {
    const runs = runsOn('2026-08-10')
    expect(snapshotOf().paths.summary).toBe(
      'No scored practice appears in this 13-week view and no recorded account act is available.',
    )
    expect(pathsOf('song_completed', 1, true, runs).summary).toBe(
      'Scored practice paths cover 13 weeks; account acts are recorded overall totals.',
    )
    expect(pathsOf('song_completed', 1, false, runs).summary).toBe(
      'Scored practice paths cover 13 weeks; account acts show the minimum found in loaded history.',
    )
    expect(snapshotOf({ records: runs }).paths.summary).toBe(
      'Scored practice paths cover the last 13 weeks.',
    )
    expect(pathsOf('song_completed', 1, true).summary).toBe(
      'Account acts are recorded overall totals; no scored path appears in this 13-week view.',
    )
    expect(pathsOf('song_completed', 1, false).summary).toBe(
      'Account acts show the minimum found in loaded history; no scored path appears in this 13-week view.',
    )
  })
})

describe('the milestones', () => {
  it.each([
    ['bronze', 'Bronze badge'],
    ['silver', 'Silver badge'],
    ['gold', 'Gold badge'],
    ['platinum', 'Platinum badge'],
    // A badge row from before tiers.
    [undefined, 'Badge'],
  ] as const)('names a %s badge', (tier, kindLabel) => {
    const definition = {
      ...badge('gold'),
      tier,
    } as unknown as BadgeDefinition
    const milestones = snapshotOf({
      badgeDefinitions: [definition],
      userBadges: [earned(definition.id, AT)],
    }).milestones
    expect(
      milestones.map((mark) => [mark.kindLabel, mark.earnedAtLabel]),
    ).toEqual([[kindLabel, `Earned ${day('2026-08-09')}`]])
  })

  it('names an achievement, and a mark with no date', () => {
    const goal: Achievement = {
      id: 'goal',
      createdAt: AT,
      updatedAt: AT,
      name: 'Ten runs',
      description: 'Finish ten runs.',
      icon: 'star',
      points: 25,
      condition: 'sessions',
      required: 10,
      sortOrder: 1,
      category: 'beginnings',
    }
    const done = (unlockedAt: string): UserAchievement => ({
      id: 'done',
      createdAt: AT,
      updatedAt: AT,
      userId: 'user-1',
      achievementId: 'goal',
      progress: 100,
      unlocked: true,
      unlockedAt,
    })
    /** Each mark's kind, and what it says of its date. */
    const said = (at: string) =>
      Object.fromEntries(
        snapshotOf({
          achievementDefinitions: [goal],
          userAchievements: [done(at)],
          badgeDefinitions: [badge('gold')],
          userBadges: [earned('badge-gold', at)],
        }).milestones.map((mark) => [mark.kindLabel, mark.earnedAtLabel]),
      )
    expect(said(AT)).toEqual({
      Achievement: `Earned ${day('2026-08-09')}`,
      'Gold badge': `Earned ${day('2026-08-09')}`,
    })
    expect(said('never')).toEqual({
      Achievement: 'Earned date unavailable',
      'Gold badge': 'Earned date unavailable',
    })
  })
})

describe('the league', () => {
  const rung: LeagueRung = {
    id: 'silver',
    rank: 2,
    name: 'Silver League',
    trophyAsset: null,
    badgeAsset: null,
    isMystery: false,
    promoteCount: 3,
    relegateCount: 3,
  }
  const leagueOf = (overrides: Partial<LeagueMe>) =>
    snapshotOf({
      league: { eligible: true, league: rung, ...overrides },
    }).league

  it.each([
    [{ rank: 2, cohortSize: 20 }, 'Rank 2 of 20'],
    [{ rank: 2 }, 'Rank 2'],
    [{ rank: null, points: 0 }, '0 points'],
    [{ points: 1 }, '1 point'],
    [{ points: 2 }, '2 points'],
    [{ rank: null }, 'Standing available'],
  ])('says where %j stands', (standing: Partial<LeagueMe>, said) => {
    expect(leagueOf(standing)?.rankLabel).toBe(said)
  })

  it.each([
    [2, 124, 'Promotion zone'],
    [10, 40, 'Holding zone'],
    [19, 1, 'Relegation zone'],
  ])('names the zone of place %i', (rank, points, zone) => {
    expect(leagueOf({ rank, points, cohortSize: 20 })?.zoneLabel).toBe(zone)
  })

  it('names its week, and where the card leads', () => {
    expect(leagueOf({ weekStart: '2026-08-10' })?.periodLabel).toBe(
      `Week of ${day('2026-08-10')}`,
    )
    // A week it cannot read as a date is said as it came.
    expect(leagueOf({ weekStart: 'soon' })?.periodLabel).toBe('Week of soon')
    expect(leagueOf({})?.periodLabel).toBe('Current week')
    expect(leagueOf({})?.action?.label).toBe('Open Leaderboard')
  })
})

describe('the history', () => {
  it.each([
    [[], '0 recent scored attempts available in this 13-week view.'],
    [['2026-08-04'], '1 recent scored attempt available in this 13-week view.'],
    [
      ['2026-08-04', '2026-08-05'],
      '2 recent scored attempts available in this 13-week view.',
    ],
  ])('counts the attempts of %j', (on: string[], summary) => {
    expect(snapshotOf({ records: runsOn(...on) }).history.summary).toBe(summary)
  })

  it('names its filters', () => {
    expect(
      snapshotOf().history.filters.map((filter) => [filter.id, filter.label]),
    ).toEqual([
      ['all', 'All'],
      ['practice', 'Singing'],
      ['exercise', 'Exercises'],
      ['challenge', 'Challenges'],
      ['weekly', 'Legend Attempt'],
    ])
  })

  const itemOf = (
    overrides: Partial<SessionRecord> = {},
    options: Partial<BuildProgressPageSnapshotOptions> = {},
  ) =>
    snapshotOf({ records: [record('run', AT, overrides)] }, options).history
      .items[0]

  it.each([
    [{ notesHit: 0, notesTotal: 1 }, '0\u00a0of\u00a01\u00a0note'],
    [{ notesHit: 1, notesTotal: 1 }, '1\u00a0of\u00a01\u00a0note'],
    [{ notesHit: 1, notesTotal: 2 }, '1\u00a0of\u00a02\u00a0notes'],
    [{ notesHit: 9, notesTotal: 10 }, '9\u00a0of\u00a010\u00a0notes'],
  ])('says the notes of %j', (notes, said) => {
    expect(itemOf(notes).facts).toEqual(['82% score', '80% accuracy', said])
  })

  it('says no notes of a run that had none', () => {
    expect(itemOf({ notesHit: 0, notesTotal: 0 }).facts).toEqual([
      '82% score',
      '80% accuracy',
    ])
  })

  it.each([
    [1, '1s measured'],
    [1_000, '1s measured'],
    [59_000, '59s measured'],
    [60_000, '1m measured'],
    [75_000, '1m 15s measured'],
    [3_600_000, '60m measured'],
  ])('says %i ms of singing', (durationMs, said) => {
    expect(itemOf({ durationMs }).facts.at(-1)).toBe(said)
  })

  it('says a new best among its facts', () => {
    const key = { comparabilityKey: 'voice:exercise:long-note:v1' }
    const items = snapshotOf({
      records: [
        record('first', '2026-08-01T10:00:00.000Z', { ...key, score: 61 }),
        record('best', AT, key),
      ],
    }).history.items
    expect(items[0].facts.at(-1)).toBe('Comparable personal best')
    expect(items[0].context).toBe('Comparable attempt details')
    expect(items[0].coverageLabel).toBe('Ready for like-for-like comparison')
  })

  it('says where a run is kept, when it was sung and whether it compares', () => {
    const item = itemOf()
    expect(item.occurredAtLabel).toBe(day('2026-08-09'))
    expect(item.context).toBe('Scored attempt')
    expect(item.coverageLabel).toBe(
      'This older attempt cannot be compared like for like',
    )
    expect(item.storageLabel).toBe('Account history')
    expect(item.action?.label).toBe('Open Exercises')
    expect(itemOf({}, { accountHeld: false }).storageLabel).toBe(
      'On this device',
    )
  })
})

describe('where the record is kept', () => {
  it('says an account, a device, and what the page read', () => {
    const held = snapshotOf().coverage
    expect(held.scopeLabel).toBe('Account progress')
    // The labels and their detail are the model's, joined here.
    expect(held.detail).toBe(
      'All scored sessions currently available · 13 calendar weeks. Session, exercise, challenge and Legend results share this record source.',
    )
    expect(held.boundaryLabel).toBeUndefined()
    expect(held.continuityAction).toBeUndefined()

    const device = snapshotOf({}, { accountHeld: false }).coverage
    expect(device.scopeLabel).toBe('On this device')
    expect(device.continuityAction?.label).toBe('Keep progress with an account')
  })

  it('says a history that is not all loaded', () => {
    expect(
      snapshotOf({ sessionHistory: { complete: false, totalAvailable: 42 } })
        .coverage.boundaryLabel,
    ).toBe('Earlier records may exist outside the loaded history window.')
  })

  it('says a page that read nothing', () => {
    expect(
      buildProgressPageSnapshot(
        { ...modelOf(), coverage: [] },
        { accountHeld: true },
      ).coverage.detail,
    ).toBe('Progress coverage is unavailable.')
  })
})

describe('the period', () => {
  it('is thirteen weeks of scored practice', () => {
    const snapshot = snapshotOf()
    expect(snapshot.periodLabel).toBe('Last 13 weeks')
    expect(snapshot.periodContext).toBe('Scored voice practice')
    expect(snapshot.periodOptions.map((option) => option.label)).toEqual([
      '13 weeks',
    ])
    expect(snapshot.atlasTrace?.label).toBe('Weekly scored activity')
  })
})
