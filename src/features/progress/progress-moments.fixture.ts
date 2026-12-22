// ============================================================
// Records that bring out every moment, for the tests of its words
// ============================================================
//
// A moment is what the model makes of a record (buildMomentCandidates in
// model.ts), so its tests build the record and read the moment from it. The
// English pins and the walks in the pseudo-language go over the same
// records, by the names they have here: a state added for one of them is
// asked of the other.

import type { BadgeDefinition, SessionRecord } from '@/db/entities'
import type { LeagueMe } from '@/db/services/league-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { ProgressModel, ProgressModelInput, ProgressOneMoment, } from './model'
import { buildProgressModel } from './model'

/** A Tuesday: its week began on Monday 10 August. */
export const NOW = new Date('2026-08-11T12:00:00.000Z')
const AT = '2026-08-09T10:00:00.000Z'
const stamped = { createdAt: AT, updatedAt: AT, userId: 'user-1' }

export function modelOf(
  input: Partial<ProgressModelInput> = {},
): ProgressModel {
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
      ...input,
    },
    { now: NOW },
  )
}

/** A scored run on a day of 2026, "08-09". */
export function run(
  day: string,
  overrides: Partial<SessionRecord> = {},
): SessionRecord {
  const at = `2026-${day}T10:00:00.000Z`
  return {
    ...stamped,
    id: `run-${day}`,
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

/** A score the model takes for none, as an old row may hold. */
const NO_SCORE = { score: -1 } as const

/** A set task, everybody's the same. */
const TASK = { source: 'challenge', melodyName: 'Octave Leap' } as const

function voice(
  day: string,
  summary: Partial<VoiceprintRecord['summary']>,
  twin: string | null = null,
): VoiceprintRecord {
  return {
    id: `voice-${day}`,
    takenAt: `2026-${day}T10:00:00.000Z`,
    source: 'mirror',
    twin,
    summary: {
      lowMidi: 48,
      highMidi: 69,
      semitones: 21,
      accuracy: 80,
      steadiness: 70,
      ...summary,
    },
  }
}

/** Two voiceprints, the second as far from the first as `change` says. */
function voices(change: {
  readonly semitones?: number
  readonly accuracy?: number
  readonly steadiness?: number
}): Partial<ProgressModelInput> {
  return {
    voiceprints: [
      voice('06-01', {}),
      voice('08-08', {
        semitones: 21 + (change.semitones ?? 0),
        accuracy: 80 + (change.accuracy ?? 0),
        steadiness: 70 + (change.steadiness ?? 0),
      }),
    ],
  }
}

/** One mark, just earned. A tier left out is a badge row from before tiers. */
function badge(tier?: BadgeDefinition['tier']): Partial<ProgressModelInput> {
  return {
    badgeDefinitions: [
      {
        ...stamped,
        id: 'badge',
        name: 'First Light',
        description: 'A first run.',
        icon: 'star',
        tier,
        category: 'practice',
        unlockCondition: 'Finish one run.',
        sortOrder: 1,
      } as BadgeDefinition,
    ],
    userBadges: [{ ...stamped, id: 'earned', badgeId: 'badge', earnedAt: AT }],
  }
}

const ACHIEVEMENT: Partial<ProgressModelInput> = {
  achievementDefinitions: [
    {
      ...stamped,
      id: 'goal',
      name: 'Ten runs',
      description: 'Finish ten runs.',
      icon: 'star',
      points: 25,
      condition: 'sessions',
      required: 10,
      sortOrder: 1,
      category: 'beginnings',
    },
  ],
  userAchievements: [
    {
      ...stamped,
      id: 'done',
      achievementId: 'goal',
      progress: 100,
      unlocked: true,
      unlockedAt: AT,
    },
  ],
}

/** A best over the score before it, by this much. */
const best = (by: number): Partial<ProgressModelInput> => ({
  records: [
    run('08-01', { score: 61, comparabilityKey: 'voice:exercise:long-note' }),
    run('08-02', {
      score: 61 + by,
      comparabilityKey: 'voice:exercise:long-note',
    }),
  ],
})

/** A task with its trace saved, as the stage saves one. */
const traced = (
  source: 'challenge' | 'weekly',
): Partial<ProgressModelInput> => ({
  records: [run('08-09', { source, sourceRef: 'task' })],
  challengeTraces: {
    task: {
      ownerId: 'user-1',
      score: 82,
      at: new Date(AT).getTime(),
      durationMs: 2_000,
      samples: [
        [0, 220],
        [1, 247],
        [2, 262],
      ],
      targets: [],
    },
  },
})

/** A run after this many days with none. */
const after = (days: number): Partial<ProgressModelInput> => ({
  records: [
    run('08-09'),
    run(new Date(Date.UTC(2026, 7, 9 - days)).toISOString().slice(5, 10)),
  ],
})

/**
 * Every moment the model can make, each with the record that brings it out.
 * The league's is not here: no record brings it (LEAGUE_MOMENT, below).
 */
const MOMENT_RECORDS = {
  'a bronze badge': ['milestone', badge('bronze')],
  'a silver badge': ['milestone', badge('silver')],
  'a gold badge': ['milestone', badge('gold')],
  'a platinum badge': ['milestone', badge('platinum')],
  'a badge from before tiers': ['milestone', badge()],
  'an achievement': ['milestone', ACHIEVEMENT],
  'a best by 21 points': ['personal-best', best(21)],
  'a best by 3.5 points': ['personal-best', best(3.5)],
  'a wider range': ['voiceprint-growth', voices({ semitones: 3 })],
  'a narrower range': ['voiceprint-growth', voices({ semitones: -2 })],
  'a truer pitch': ['voiceprint-growth', voices({ accuracy: 4 })],
  'a steadier tone': ['voiceprint-growth', voices({ steadiness: 5 })],
  'every measure moved': [
    'voiceprint-growth',
    voices({ semitones: 1, accuracy: 4, steadiness: -1.5 }),
  ],
  'a streak of 2 days': [
    'consistency',
    { currentStreak: 2, records: [run('07-01', { streak: 2 })] },
  ],
  'a streak of 3 days after one of 9': [
    'consistency',
    { currentStreak: 3, records: [run('08-09', { streak: 9 }), run('08-08')] },
  ],
  'a streak in a history read in part': [
    'consistency',
    {
      currentStreak: 12,
      records: [run('08-09', { streak: 30 })],
      sessionHistory: { complete: false, totalAvailable: 42 },
    },
  ],
  'a challenge': ['challenge', { records: [run('08-09', TASK)] }],
  'a challenge with its trace': ['challenge', traced('challenge')],
  'a challenge with no score': [
    'challenge',
    { records: [run('08-09', { ...TASK, ...NO_SCORE })] },
  ],
  'a Legend Attempt with its trace': ['challenge', traced('weekly')],
  'a return after 7 days': ['return', after(7)],
  'a return after 12 days': ['return', after(12)],
  'practice with a score': ['latest-attempt', { records: [run('08-09')] }],
  'practice with no score': [
    'latest-attempt',
    { records: [run('08-09', { ...NO_SCORE, source: 'practice' })] },
  ],
  'an exercise with no score': [
    'latest-attempt',
    { records: [run('08-09', NO_SCORE)] },
  ],
  'a challenge as the latest, with no score': [
    'latest-attempt',
    { records: [run('08-09', { ...TASK, ...NO_SCORE })] },
  ],
  'a Legend Attempt as the latest, with no score': [
    'latest-attempt',
    { records: [run('08-09', { source: 'weekly', ...NO_SCORE })] },
  ],
  'a first voiceprint': [
    'voiceprint-reading',
    { voiceprints: [voice('08-08', {})] },
  ],
  "a first voiceprint near a singer's": [
    'voiceprint-reading',
    { voiceprints: [voice('08-08', {}, 'Frank Sinatra')] },
  ],
  'a first voiceprint with no range': [
    'voiceprint-reading',
    { voiceprints: [voice('08-08', { lowMidi: null, highMidi: null })] },
  ],
  'nothing yet': ['empty', {}],
} as const satisfies Record<
  string,
  readonly [ProgressOneMoment['kind'], Partial<ProgressModelInput>]
>

export type MomentName = keyof typeof MOMENT_RECORDS

export const MOMENT_NAMES = Object.keys(MOMENT_RECORDS) as MomentName[]

/** The model of a record, and the moment it was made for. */
export function momentIn(name: MomentName): {
  model: ProgressModel
  moment: ProgressOneMoment
} {
  const [kind, input] = MOMENT_RECORDS[name]
  const model = modelOf(input)
  const moment = [...model.eligibleMoments, model.oneMoment].find(
    (each) => each.kind === kind,
  )
  if (moment === undefined) throw new Error(`no ${kind} in ${name}`)
  return { model, moment }
}

/** A place in a league, as the server answers it. */
export const LEAGUE: LeagueMe = {
  eligible: true,
  weekStart: '2026-08-10',
  league: {
    id: 'l2',
    rank: 2,
    name: 'Sparkwing',
    trophyAsset: null,
    badgeAsset: null,
    isMystery: false,
    promoteCount: 3,
    relegateCount: 3,
  },
  points: 120,
  rank: 4,
  cohortSize: 20,
}

/**
 * The league's moment, which the type and both readers of a moment know and
 * no model makes: a standing changes under a singer who does nothing.
 */
export function leagueMoment(
  overrides: Partial<LeagueMe> = {},
): ProgressOneMoment {
  return {
    kind: 'league',
    priority: 1,
    headline: 'A headline',
    detail: 'And its line',
    occurredAt: AT,
    league: { ...LEAGUE, ...overrides },
  }
}
