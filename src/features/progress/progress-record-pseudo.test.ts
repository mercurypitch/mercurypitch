// ============================================================
// The Progress record in the pseudo-language
// ============================================================
//
// Every word the view model and the cabinet write comes through the
// language layer (progress-record.messages.ts, run-kinds.messages.ts), so a
// record shown in the pseudo-language has nothing in plain English but what
// is named here: what a run, a mark, a league and a singer are called, the
// dates the machine writes, and the labels of what the page read, which are
// the model's own (model.ts).
//
// The words the pages set around these are the pages' own, and no part of
// this sweep. Here a record is read as a page is handed it: every string but
// the ids, the links, the art and the states a page branches on. The last
// case holds the walk to every message of the two modules, each case of a
// select included, but the few it names.
//
// The league moment is not walked. The model builds none, and its words stay
// in the code (momentKindLabel in progress-view-model.ts).

import { describe, expect, it, vi } from 'vitest'
import type { Achievement, BadgeDefinition, SessionRecord, SessionSource, UserActivityKind, UserBadge, } from '@/db/entities'
import type { LeagueMe } from '@/db/services/league-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { definedCopies } from '@/lib/i18n/copy'
import type { Locale } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { ProgressModel, ProgressModelInput, ProgressOneMoment, } from './model'
import { buildProgressModel } from './model'
import type * as RecordMessages from './progress-record.messages'
import { buildProgressPageSnapshot, progressMomentToView, } from './progress-view-model'
import type { ProgressPageSnapshot } from './ProgressPage'
import { RUN_KINDS } from './run-kinds'
import type * as RunKindMessages from './run-kinds.messages'

/** Every message asked for: its key, and `key.case` for a select. */
const asked = vi.hoisted(() => new Set<string>())
/** A copy object that notes what it is asked for. */
const noting = vi.hoisted(
  () =>
    <T extends object>(copy: T): T =>
      new Proxy({} as T, {
        get: (_, key) => {
          const message: unknown = Reflect.get(copy, key)
          asked.add(String(key))
          if (typeof message !== 'function') return message
          return (...given: unknown[]): unknown => {
            asked.add(`${String(key)}.${String(given[0])}`)
            return Reflect.apply(message, undefined, given)
          }
        },
      }),
)
vi.mock('./progress-record.messages', async (importOriginal) => {
  const real = await importOriginal<typeof RecordMessages>()
  return { ...real, PROGRESS_RECORD: noting(real.PROGRESS_RECORD) }
})
vi.mock('./run-kinds.messages', async (importOriginal) => {
  const real = await importOriginal<typeof RunKindMessages>()
  return { ...real, RUN_KIND_WORDS: noting(real.RUN_KIND_WORDS) }
})

// ------------------------------------------------------------
// What stays as it is
// ------------------------------------------------------------

/** A Tuesday. */
const NOW = new Date('2026-08-11T12:00:00.000Z')
const AT = '2026-08-09T10:00:00.000Z'

/** Every day a date here can name, as the machine writes it. */
const DATES = Array.from({ length: 120 }, (_, back) => {
  const day = new Date(NOW.getTime() - back * 86_400_000)
  return [
    { year: 'numeric', month: 'short', day: 'numeric' } as const,
    { month: 'short', day: 'numeric' } as const,
  ].map((options) => new Intl.DateTimeFormat(undefined, options).format(day))
}).flat()

/** What a run, a mark, a league and a singer are called: data. */
const CALLED = [
  'Long Note',
  'First Light',
  'Finish one run.',
  'A first run.',
  'Ten runs',
  'Finish ten runs.',
  'Silver League',
  'Frank Sinatra',
]

/** What the page read, in the model's own words (buildCoverage, model.ts). */
const READ = [
  'All scored sessions currently available',
  'Latest 0 of 42 scored sessions',
  '13 calendar weeks',
  'Session, exercise, challenge and weekly results share this record source.',
]

/** What a page is handed and does not draw: ids, links, art and states. */
const UNDRAWN =
  /^(?:id|\w+Id|href|artUrl|portraitUrl|icon|sources?|status|coverage)$/u

/** Every string of a view a page draws. */
function drawn(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return UNDRAWN.test(key) ? [] : [value]
  if (Array.isArray(value)) return value.flatMap((item) => drawn(item, key))
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([name, item]) => drawn(item, name))
}

/** What a view shows in plain English, of the words no name above covers. */
function plainIn(view: () => unknown, locale: Locale): string[] {
  return withLocale(locale, () => {
    const page = document.createElement('div')
    for (const text of drawn(view())) {
      const line = document.createElement('p')
      line.textContent = text
      page.append(line)
    }
    return plainEnglish(page, { names: [...CALLED, ...READ, ...DATES] })
  })
}

// ------------------------------------------------------------
// Records
// ------------------------------------------------------------

const stamped = { createdAt: AT, updatedAt: AT, userId: 'user-1' }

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

const pageOf = (
  overrides: Partial<ProgressModelInput> = {},
  accountHeld = true,
): ProgressPageSnapshot =>
  buildProgressPageSnapshot(modelOf(overrides), { accountHeld })

function run(
  day: string,
  overrides: Partial<SessionRecord> = {},
): SessionRecord {
  const at = `2026-${day}T10:00:00.000Z`
  return {
    ...stamped,
    id: `run-${day}-${overrides.source ?? 'exercise'}`,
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

/** Two scores of one exercise, the later the better. */
const BEST = [
  run('08-01', { score: 61, comparabilityKey: 'voice:exercise:long-note:v2' }),
  run('08-02', { score: 82, comparabilityKey: 'voice:exercise:long-note:v2' }),
]

const voice = (overrides: Partial<VoiceprintRecord> = {}): VoiceprintRecord =>
  ({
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
    },
    ...overrides,
  }) as VoiceprintRecord

const badge = (tier?: BadgeDefinition['tier']): BadgeDefinition =>
  ({
    ...stamped,
    id: `badge-${tier}`,
    name: 'First Light',
    description: 'A first run.',
    icon: 'star',
    tier,
    category: 'practice',
    unlockCondition: 'Finish one run.',
    sortOrder: 1,
  }) as BadgeDefinition

const earned = (badgeId: string, earnedAt = AT): UserBadge => ({
  ...stamped,
  id: `earned-${badgeId}`,
  badgeId,
  earnedAt,
})

const goal = (category: Achievement['category']): Achievement => ({
  ...stamped,
  id: `goal-${category}`,
  name: 'Ten runs',
  description: 'Finish ten runs.',
  icon: 'star',
  points: 25,
  condition: 'sessions',
  required: 10,
  sortOrder: 1,
  category,
})

/** The badges and achievements of a record, a goal on each shelf. */
const marks = (at: string): Partial<ProgressModelInput> => {
  const badges = [
    badge('bronze'),
    badge('silver'),
    badge('gold'),
    badge('platinum'),
    badge(),
  ]
  return {
    badgeDefinitions: badges,
    userBadges: badges.map(({ id }) => earned(id, at)),
    achievementDefinitions: [
      goal('beginnings'),
      goal('building'),
      goal('mastery'),
    ],
    userAchievements: [
      {
        ...stamped,
        id: 'done',
        achievementId: 'goal-beginnings',
        progress: 100,
        unlocked: true,
        unlockedAt: at,
      },
      {
        ...stamped,
        id: 'begun',
        achievementId: 'goal-building',
        progress: 30,
        unlocked: false,
        unlockedAt: null,
      },
    ],
  }
}

const ACTS: readonly UserActivityKind[] = [
  'song_completed',
  'playlist_created',
  'playlist_completed',
  'stems_separated',
  'melody_created',
  'ascent_week_completed',
  'karaoke_scored',
]

/** An account that did one thing, twice. */
const did = (
  kind: UserActivityKind,
  complete: boolean,
  records: SessionRecord[] = [],
): ProgressPageSnapshot => {
  const rows = [1, 2].map((index) => ({
    ...stamped,
    id: `${kind}-${index}`,
    kind,
    refId: `${kind}-${index}`,
    at: AT,
  }))
  return pageOf({
    records,
    activityRows: rows,
    recentActivity: rows,
    activityHistory: { complete, totalAvailable: rows.length },
  })
}

const standing = (overrides: Partial<LeagueMe>): ProgressPageSnapshot =>
  pageOf({
    league: {
      eligible: true,
      league: {
        id: 'silver',
        rank: 2,
        name: 'Silver League',
        trophyAsset: null,
        badgeAsset: null,
        isMystery: false,
        promoteCount: 3,
        relegateCount: 3,
      },
      ...overrides,
    },
  })

/** One moment's card, whether the model would pick it or not. */
const moment = (
  kind: ProgressOneMoment['kind'],
  overrides: Partial<ProgressOneMoment> = {},
  model = modelOf(),
) =>
  progressMomentToView(model, {
    kind,
    priority: 1,
    headline: 'The share card reads this',
    detail: 'and this',
    occurredAt: AT,
    ...overrides,
  })

const mark = (kind: 'badge' | 'achievement') =>
  moment('milestone', {
    milestone: {
      id: 'mark',
      kind,
      name: 'First Light',
      description: 'A first run.',
      icon: 'star',
      occurredAt: AT,
      tier: kind === 'badge' ? 'gold' : undefined,
    },
  })

const SOURCES: readonly SessionSource[] = [
  'practice',
  'exercise',
  'challenge',
  'weekly',
]

/** Every state that brings out a message, each as a page is handed it. */
const RECORDS: Readonly<Record<string, () => unknown>> = {
  'a record with nothing in it': () => pageOf(),
  "a guest's record": () => pageOf({ records: [run('08-09')] }, false),
  'a history read in part': () =>
    pageOf({ sessionHistory: { complete: false, totalAvailable: 42 } }),
  'a record of which nothing was read': () =>
    buildProgressPageSnapshot(
      { ...modelOf(), coverage: [] },
      { accountHeld: true },
    ),
  'a day of each kind of run': () =>
    SOURCES.map((source) => pageOf({ records: [run('08-09', { source })] })),
  'runs of every length': () =>
    pageOf({
      records: [
        run('08-07', { durationMs: 59_000 }),
        run('08-08', { durationMs: 60_000 }),
        run('08-09', { durationMs: 75_000 }),
      ],
    }),
  'a new best and a score below it': () => [
    pageOf({ records: BEST }),
    pageOf({
      records: [...BEST].reverse().map((r, i) => ({ ...r, score: 82 - i })),
    }),
  ],
  'an exercise scored another way before': () =>
    pageOf({
      records: [
        ...BEST,
        ...['07-01', '07-02'].map((day) =>
          run(day, { comparabilityKey: 'voice:exercise:long-note:v1' }),
        ),
      ],
    }),
  'a voice, with a twin, without and with no date': () => [
    pageOf({ voiceprints: [voice({ twin: 'Frank Sinatra' })] }),
    pageOf({ voiceprints: [voice()] }),
    pageOf({ voiceprints: [voice({ takenAt: 'never' })] }),
  ],
  'a voice that moved': () =>
    pageOf({
      voiceprints: [
        voice({
          id: 'old',
          takenAt: '2026-08-01T10:00:00.000Z',
          summary: { ...voice().summary, accuracy: 70 },
        }),
        voice(),
      ],
    }),
  'every act of an account': () =>
    ACTS.flatMap((kind) => [did(kind, true), did(kind, false)]),
  'acts beside runs': () => [
    did('song_completed', true, [run('08-10')]),
    did('song_completed', false, [run('08-10')]),
  ],
  'every mark, dated and not': () => [
    pageOf(marks(AT)),
    pageOf(marks('never')),
    pageOf({ ...marks(AT), userAchievements: [] }),
  ],
  'every standing in a league': () => [
    standing({ rank: 2, cohortSize: 20, points: 9, weekStart: '2026-08-10' }),
    standing({ rank: 10, cohortSize: 20, points: 9 }),
    standing({ rank: 19, cohortSize: 20, points: 9 }),
    standing({ rank: 2 }),
    standing({ rank: null, points: 2 }),
    standing({ rank: null }),
  ],
  'a mark as the moment': () => [mark('badge'), mark('achievement')],
  'a best and practice with no name': () => [
    moment('personal-best'),
    moment('challenge'),
    moment('latest-attempt'),
  ],
  'a streak, counted and not': () => [
    moment('consistency', {}, modelOf({ currentStreak: 3 })),
    moment('consistency'),
  ],
  'a challenge with its trace': () =>
    moment('challenge', {
      trace: { at: AT } as unknown as ProgressOneMoment['trace'],
    }),
  'a return': () => moment('return', { returnGapDays: 8 }),
  'the kinds of run, with what each is': () =>
    RUN_KINDS.map(({ label, blurb }) => ({ label, blurb })),
}

describe('the Progress record in the pseudo-language', () => {
  it.each(Object.entries(RECORDS))(
    'leaves nothing in plain English of %s',
    (_, view) => {
      // The sweep reads the same record in English, so it sees its words.
      expect(plainIn(view, 'en')).not.toEqual([])
      expect(plainIn(view, 'en-XA')).toEqual([])
    },
  )

  it('asks for every message but what no record brings out', () => {
    asked.clear()
    for (const view of Object.values(RECORDS)) plainIn(view, 'en-XA')
    const unasked = ['i18n:progress-record', 'i18n:run-kinds'].flatMap((id) =>
      Object.entries(definedCopies().get(id)?.english ?? {}).flatMap(
        ([key, message]) =>
          (typeof message === 'object' && message.kind === 'select'
            ? Object.keys(message.cases).map((name) => `${key}.${name}`)
            : [key]
          ).filter((name) => !asked.has(name)),
      ),
    )
    expect(unasked).toEqual([
      // The history keeps only the runs whose date it can read.
      'runUndated',
      // What one run was: the phone's rows and the share card, not here.
      'run.practice',
      'run.exercise',
      'run.challenge',
      'run.weekly',
    ])
  })
})
