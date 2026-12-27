import { describe, expect, it } from 'vitest'
import type { BadgeDefinition, SessionRecord, UserActivity, UserBadge, } from '@/db/entities'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { withLocale } from '@/lib/i18n/testing'
import type { ProgressMilestone, ProgressModel, ProgressModelInput, } from './model'
import { buildProgressModel } from './model'
import { buildProgressPageSnapshot, findProgressMoment, progressMomentId, } from './progress-view-model'

const NOW = new Date('2026-08-11T12:00:00.000Z')

function record(
  id: string,
  at: string,
  score: number,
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
    score,
    accuracy: score - 2,
    notesHit: score,
    notesTotal: 100,
    streak: 1,
    source: 'exercise',
    results: [],
    ...overrides,
  }
}

function voiceprint(
  id: string,
  takenAt: string,
  summary: VoiceprintRecord['summary'],
  twin: string | null = null,
): VoiceprintRecord {
  return { id, takenAt, source: 'mirror', twin, summary }
}

function activity(
  id: string,
  kind: UserActivity['kind'],
  at: string,
): UserActivity {
  return {
    id,
    createdAt: at,
    updatedAt: at,
    userId: 'user-1',
    kind,
    refId: id,
    at,
  }
}

function fixture(): ProgressModel {
  const oldBadge: BadgeDefinition = {
    id: 'old-mark',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    name: 'First Light',
    description: 'An earned mark from before the visible chart.',
    icon: 'star',
    tier: 'gold',
    category: 'practice',
    unlockCondition: 'first-session',
    sortOrder: 1,
  }
  const earnedBadge: UserBadge = {
    id: 'earned-old-mark',
    createdAt: '2025-01-02T00:00:00.000Z',
    updatedAt: '2025-01-02T00:00:00.000Z',
    userId: 'user-1',
    badgeId: oldBadge.id,
    earnedAt: '2025-01-02T00:00:00.000Z',
  }
  const accountActs = [
    activity('song', 'song_completed', '2026-08-07T18:00:00.000Z'),
    activity('playlist-made', 'playlist_created', '2026-08-08T18:00:00.000Z'),
    activity(
      'playlist-finished',
      'playlist_completed',
      '2026-08-09T18:00:00.000Z',
    ),
    activity('stems', 'stems_separated', '2026-08-10T18:00:00.000Z'),
    activity('ascent', 'ascent_week_completed', '2026-08-10T19:00:00.000Z'),
    activity('melody', 'melody_created', '2026-08-11T18:00:00.000Z'),
  ]
  const input: ProgressModelInput = {
    records: [
      record('thread-old', '2026-04-01T10:00:00.000Z', 52, {
        comparabilityKey: 'voice:exercise:long-note-v1',
      }),
      record('thread-a', '2026-07-01T10:00:00.000Z', 61, {
        comparabilityKey: 'voice:exercise:long-note-v1',
      }),
      record('thread-b', '2026-08-09T10:00:00.000Z', 82, {
        comparabilityKey: 'voice:exercise:long-note-v1',
        durationMs: 75_000,
      }),
      record('raw-only', '2026-08-09T11:00:00.000Z', 97, {
        melodyName: 'Crown line',
        source: 'challenge',
        comparabilityKey: undefined,
      }),
    ],
    sessionHistory: { complete: false, totalAvailable: 42 },
    currentStreak: 4,
    voiceprints: [
      voiceprint('voice-old', '2026-01-01T10:00:00.000Z', {
        lowMidi: 36,
        highMidi: 60,
        semitones: 24,
        accuracy: 55,
        steadiness: 50,
      }),
      voiceprint(
        'voice-latest',
        '2026-08-08T10:00:00.000Z',
        {
          lowMidi: 48,
          highMidi: 69,
          semitones: 21,
          accuracy: 88,
          steadiness: 77,
        },
        'Freddie Mercury',
      ),
    ],
    badgeDefinitions: [oldBadge],
    userBadges: [earnedBadge],
    achievementDefinitions: [],
    userAchievements: [],
    challengeDefinitions: [],
    activityRows: accountActs,
    recentActivity: accountActs,
    league: {
      eligible: true,
      weekStart: '2026-08-10',
      points: 124,
      rank: 2,
      cohortSize: 20,
      league: {
        id: 'silver',
        rank: 2,
        name: 'Silver League',
        trophyAsset: '/leagues/silver.webp',
        badgeAsset: null,
        isMystery: false,
        promoteCount: 3,
        relegateCount: 3,
      },
    },
  }
  return buildProgressModel(input, { now: NOW })
}

describe('progress page view model', () => {
  it('keeps the Atlas to one normalized 13-week window and labels capped history honestly', () => {
    const model = fixture()
    const snapshot = buildProgressPageSnapshot(model, { accountHeld: true })

    expect(snapshot.periodOptions).toEqual([
      { id: '13-weeks', label: '13 weeks' },
    ])
    expect(snapshot.periodContext).toBe('Scored voice practice')
    expect(snapshot.weeks).toHaveLength(13)
    for (const week of snapshot.weeks) {
      expect(week.rangeLabel).toMatch(
        /^[A-Z][a-z]{2} \d{1,2} to [A-Z][a-z]{2} \d{1,2}$/u,
      )
    }
    expect(Math.max(...snapshot.weeks.map((week) => week.activityLevel))).toBe(
      1,
    )
    expect(snapshot.weeks.every((week) => week.coverage === 'partial')).toBe(
      true,
    )
    expect(
      snapshot.weeks.find((week) => week.attemptsLabel === '0 attempts')
        ?.summary,
    ).toContain('appears in the loaded history')
    expect(snapshot.milestones.map((milestone) => milestone.title)).toContain(
      'First Light',
    )

    const milestones: ProgressMilestone[] = Array.from(
      { length: 9 },
      (_, index) => ({
        id: `mark-${index}`,
        kind: 'achievement',
        name: `Mark ${index}`,
        description: 'Earned evidence',
        icon: 'star',
        occurredAt: `2025-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`,
      }),
    )
    const bounded = buildProgressPageSnapshot(
      {
        ...model,
        recognition: { ...model.recognition, milestones },
      },
      { accountHeld: true },
    )
    expect(bounded.milestones.map((milestone) => milestone.id)).toEqual(
      milestones.slice(0, 8).map((milestone) => milestone.id),
    )
  })

  it('writes its days in the language the app shows', () => {
    // No Spanish catalog is loaded here, so the days alone are Spanish.
    const snapshot = withLocale('es', () =>
      buildProgressPageSnapshot(fixture(), { accountHeld: true }),
    )
    for (const week of snapshot.weeks) {
      expect(week.rangeLabel).toMatch(
        /^\d{1,2} [a-z]{3,4} to \d{1,2} [a-z]{3,4}$/u,
      )
    }
    expect(snapshot.weeks.at(-1)?.shortLabel).toBe('10 ago')
    expect(
      snapshot.history?.items.map((item) => item.occurredAtLabel),
    ).toContain('9 ago 2026')
  })

  it('connects only explicit comparable scores and uses only the latest voiceprint metrics', () => {
    const model = fixture()
    const personalBest = model.eligibleMoments.find(
      (moment) => moment.kind === 'personal-best',
    )
    expect(personalBest).toBeDefined()
    if (personalBest === undefined) return

    const selectedId = progressMomentId(personalBest)
    const snapshot = buildProgressPageSnapshot(model, {
      accountHeld: true,
      selectedMomentId: selectedId,
      historyFilterId: 'exercise',
    })

    expect(findProgressMoment(model, selectedId)).toBe(personalBest)
    expect(snapshot.moment.id).toBe(selectedId)
    expect(snapshot.skillThreads).toHaveLength(1)
    expect(snapshot.skillThreads[0].points.map((point) => point.id)).toEqual([
      'thread-a',
      'thread-b',
    ])
    expect(
      snapshot.skillThreads.flatMap((thread) =>
        thread.points.map((point) => point.id),
      ),
    ).not.toContain('raw-only')
    expect(
      Object.fromEntries(
        snapshot.voice?.metrics.map((metric) => [metric.id, metric.value]) ??
          [],
      ),
    ).toEqual({
      range: 'C3-A4',
      span: '21 semitones',
      accuracy: '88%',
      steadiness: '77%',
    })
    expect(
      snapshot.history.items.every((item) => item.source === 'exercise'),
    ).toBe(true)
  })

  it('sends a lone voiceprint reading to a first exercise', () => {
    const readingOnly = (
      voiceprints: VoiceprintRecord[],
      comparable: boolean,
    ) =>
      buildProgressModel(
        {
          records: [],
          voiceprints,
          voiceprintHistory: {
            complete: true,
            totalAvailable: voiceprints.length,
            comparable,
          },
          badgeDefinitions: [],
          userBadges: [],
          achievementDefinitions: [],
          userAchievements: [],
          challengeDefinitions: [],
          activityRows: [],
          recentActivity: [],
          league: null,
        },
        { now: NOW },
      )
    const measured = {
      lowMidi: 48,
      highMidi: 69,
      semitones: 21,
      accuracy: 88,
      steadiness: 77,
    }

    const reading = buildProgressPageSnapshot(
      readingOnly(
        [
          voiceprint(
            'reading',
            '2026-08-10T10:00:00.000Z',
            measured,
            'Frank Sinatra',
          ),
        ],
        false,
      ),
      { accountHeld: false },
    )
    expect(reading.moment).toMatchObject({
      kindLabel: 'Voiceprint',
      title: 'You share a range with Frank Sinatra.',
      primaryAction: { label: 'Start an exercise', href: '#/exercises' },
      shareable: true,
    })
    expect(reading.moment.evidence.map((fact) => fact.id)).toEqual([
      'range',
      'accuracy',
      'steadiness',
    ])
    expect(reading.moment.evidence[0]).toMatchObject({
      label: 'Latest measured range',
      value: 'C3-A4',
    })

    const growth = buildProgressPageSnapshot(
      readingOnly(
        [
          voiceprint('old', '2026-08-01T10:00:00.000Z', measured),
          voiceprint('new', '2026-08-10T10:00:00.000Z', {
            ...measured,
            semitones: 24,
          }),
        ],
        true,
      ),
      { accountHeld: true },
    )
    expect(growth.moment.primaryAction).toMatchObject({
      label: 'Explore constellation',
      href: '#/voice-constellation',
    })
  })

  it('adds real account acts to Practice Paths without treating them as 13-week scores', () => {
    const snapshot = buildProgressPageSnapshot(fixture(), {
      accountHeld: false,
    })
    const accountPaths = snapshot.paths.segments.filter((segment) =>
      segment.id.startsWith('path:account:'),
    )

    expect(accountPaths.map((segment) => segment.label)).toEqual([
      'Karaoke performances',
      'Playlists made',
      'Playlists completed',
      'Stems separated',
      'Melodies created',
      'Ascent weeks',
    ])
    expect(
      accountPaths.every(
        (segment) =>
          segment.source === undefined &&
          segment.detail.endsWith('recorded overall'),
      ),
    ).toBe(true)
    expect(snapshot.paths.summary).toContain(
      'account acts are recorded overall',
    )
    expect(snapshot.paths.recommendation).toMatchObject({
      label: 'Open Compose',
      href: '#/compose',
    })
    expect(
      accountPaths.find((segment) => segment.label === 'Melodies created')
        ?.status,
    ).toBe('current')
    expect(snapshot.league).toMatchObject({
      title: 'Silver League',
      rankLabel: 'Rank 2 of 20',
      zoneLabel: 'Promotion zone',
    })
    expect(snapshot.coverage).toMatchObject({
      scopeLabel: 'On this device',
      status: 'device-only',
    })
    expect(snapshot.coverage.continuityAction).toBeDefined()
  })
})

describe('skill threads across a rescore', () => {
  /** A model holding only these scored runs. */
  function modelOf(records: SessionRecord[]): ProgressModel {
    return buildProgressModel(
      {
        records,
        voiceprints: [],
        badgeDefinitions: [],
        userBadges: [],
        achievementDefinitions: [],
        userAchievements: [],
        challengeDefinitions: [],
        activityRows: [],
        recentActivity: [],
        league: null,
      },
      { now: NOW },
    )
  }

  const jumper = (
    id: string,
    at: string,
    score: number,
    version: number,
  ): SessionRecord =>
    record(id, at, score, {
      melodyName: 'Arpeggio Jumper',
      comparabilityKey: `voice:exercise:arpeggio-jumper:v${version}`,
    })

  it("labels a rescored drill's thread on its old scoring", () => {
    // Arrange: two runs graded the old way, then two the new way, all in
    // the period. Each scoring version keeps a thread of its own.
    const model = modelOf([
      jumper('old-1', '2026-07-20T10:00:00.000Z', 62, 1),
      jumper('old-2', '2026-07-27T10:00:00.000Z', 68, 1),
      jumper('new-1', '2026-08-05T10:00:00.000Z', 85, 2),
      jumper('new-2', '2026-08-09T10:00:00.000Z', 88, 2),
    ])

    // Act
    const threads = buildProgressPageSnapshot(model, {
      accountHeld: true,
    }).skillThreads

    // Assert
    const labelOf = (pointId: string) =>
      threads.find((t) => t.points.some((p) => p.id === pointId))?.label
    expect(threads).toHaveLength(2)
    expect(labelOf('new-2')).toBe('Arpeggio Jumper')
    expect(labelOf('old-2')).toBe('Arpeggio Jumper (earlier scoring)')
  })

  it("threads a drill's forms apart, each under the name its runs carry", () => {
    // Arrange: Chord Stacker's sevenths in root position, its first form,
    // and its triads, each a record of its own after the version.
    const stacker = (
      id: string,
      at: string,
      score: number,
      form: { name: string; key: string },
    ): SessionRecord =>
      record(id, at, score, {
        melodyName: form.name,
        comparabilityKey: `voice:exercise:chord-stacker:v1${form.key}`,
      })
    const sevenths = { name: 'Exercise: Chord Stacker', key: '' }
    const triads = {
      name: 'Exercise: Chord Stacker · Triads',
      key: ':triads',
    }
    const model = modelOf([
      stacker('7-1', '2026-07-20T10:00:00.000Z', 62, sevenths),
      stacker('7-2', '2026-07-27T10:00:00.000Z', 68, sevenths),
      stacker('3-1', '2026-08-05T10:00:00.000Z', 85, triads),
      stacker('3-2', '2026-08-09T10:00:00.000Z', 88, triads),
    ])

    // Act
    const threads = buildProgressPageSnapshot(model, {
      accountHeld: true,
    }).skillThreads

    // Assert: two threads, and neither reads as the other's earlier ruler.
    expect(threads.map((t) => t.label).sort()).toEqual([
      'Exercise: Chord Stacker',
      'Exercise: Chord Stacker · Triads',
    ])
  })

  it("leaves a drill's only thread under its own name", () => {
    const model = modelOf([
      jumper('old-1', '2026-07-20T10:00:00.000Z', 62, 1),
      jumper('old-2', '2026-07-27T10:00:00.000Z', 68, 1),
    ])

    const threads = buildProgressPageSnapshot(model, {
      accountHeld: true,
    }).skillThreads

    expect(threads.map((t) => t.label)).toEqual(['Arpeggio Jumper'])
  })
})

describe("the league card's zone", () => {
  // The cut moves up only members with points (league-cut.ts), and the
  // phone draws this card beside its own Leagues screen: a place in the top
  // three with no points this week is held, not promoted.
  it('holds a place in the top three that has no points this week', () => {
    const model = fixture()
    const league = model.league
    if (league === null) throw new Error('the fixture has a league')
    const snapshot = buildProgressPageSnapshot(
      { ...model, league: { ...league, points: 0 } },
      { accountHeld: true },
    )
    expect(snapshot.league?.zoneLabel).toBe('Holding your rung')
  })

  it('promotes the same place once it has points', () => {
    expect(
      buildProgressPageSnapshot(fixture(), { accountHeld: true }).league
        ?.zoneLabel,
    ).toBe('Promotion zone')
  })
})
