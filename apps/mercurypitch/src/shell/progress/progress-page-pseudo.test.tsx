// ============================================================
// The phone's Progress page in the pseudo-language
// ============================================================
//
// The page at each thing it can show, over records the app builds
// (buildProgressModel, progress-view-model.ts), opened in English and then
// turned to the pseudo-language with a sheet open or without. Every word on
// it comes through the language layer: the page's own
// (progress-page.messages.ts), the record's, what of it could be read, the
// guide's and the kinds of run. What still reads the same is named below:
// what a run and a league are called, two marks that no message names (the
// others are walked in src/features/progress/seed-marks-pseudo.test.ts), and
// the dates the machine writes.
//
// The walk is held to every message of the page's own module. Then what the
// page picks by what the record holds, a picture, a tag, a figure and a
// keyboard, is the same as in English, where progress-choices.test.tsx holds
// each to what it is.

import type { JSX } from 'solid-js'
import { createMemo } from 'solid-js'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('./progress-page.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { PROGRESS_PAGE } = await importOriginal<{ PROGRESS_PAGE: object }>()
  return { PROGRESS_PAGE: noteAsked('i18n:progress-page', PROGRESS_PAGE) }
})

import type { Achievement, BadgeDefinition, SessionRecord, SessionSource, UserActivityKind, } from '@/db/entities'
import type { LeagueMe } from '@/db/services/league-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { ProgressModelInput } from '@/features/progress/model'
import { buildProgressModel } from '@/features/progress/model'
import { buildProgressPageSnapshot } from '@/features/progress/progress-view-model'
import type { ProgressPageSnapshot } from '@/features/progress/ProgressPage'
import { havingEarned } from '@/features/progress/seed-marks.fixture'
import { PROGRESS_EMPTY_ACTION } from '@/features/progress/useProgressRecord'
import { setAppLocale } from '@/lib/i18n/locale'
import { loadMarkWords } from '@/lib/mark-words'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { renderShell } from '../render-for-test'
import type { ProgressViewProps } from './ProgressView'
import { ProgressView } from './ProgressView'

// ------------------------------------------------------------
// Records
// ------------------------------------------------------------

/** A Tuesday: its week began on Monday 10 August. */
const NOW = new Date('2026-08-11T12:00:00.000Z')
const AT = '2026-08-09T10:00:00.000Z'
const stamped = { createdAt: AT, updatedAt: AT, userId: 'user-1' }

const pageOf = (
  over: Partial<ProgressModelInput> = {},
  accountHeld = true,
): ProgressPageSnapshot =>
  buildProgressPageSnapshot(
    buildProgressModel(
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
        ...over,
      },
      { now: NOW },
    ),
    { accountHeld },
  )

function run(day: number, source: SessionSource, score = 82): SessionRecord {
  const at = `2026-08-${String(day).padStart(2, '0')}T10:00:00.000Z`
  return {
    ...stamped,
    id: `run-${day}-${source}`,
    melodyName: 'Long Note',
    startedAt: at,
    endedAt: at,
    score,
    accuracy: 80,
    notesHit: 9,
    notesTotal: 10,
    streak: 1,
    source,
    results: [],
    comparabilityKey: `${source}:long-note`,
  }
}

const VOICE: VoiceprintRecord = {
  id: 'voice',
  takenAt: AT,
  source: 'mirror',
  twin: 'Frank Sinatra',
  summary: {
    lowMidi: 48,
    highMidi: 69,
    semitones: 21,
    accuracy: 88,
    steadiness: 77,
  },
}

const badge = (id: string): BadgeDefinition => ({
  ...stamped,
  id,
  name: 'First Light',
  description: 'A first run.',
  icon: 'star',
  tier: 'gold',
  category: 'practice',
  unlockCondition: 'Finish one run.',
  sortOrder: 1,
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

const LEAGUE = {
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
  rank: 7,
  cohortSize: 20,
  points: 9,
} as LeagueMe

const acts = (['playlist_created', 'song_completed'] as const).map(
  (kind: UserActivityKind) => ({
    ...stamped,
    id: kind,
    kind,
    refId: kind,
    at: AT,
  }),
)

/** A record with something on every card, read in part. */
const FULL: Partial<ProgressModelInput> = {
  records: [
    run(4, 'exercise', 61),
    run(5, 'exercise', 70),
    run(6, 'practice'),
    run(7, 'challenge'),
    run(8, 'weekly'),
    run(9, 'exercise'),
  ],
  sessionHistory: { complete: false, totalAvailable: 42 },
  currentStreak: 3,
  voiceprints: [VOICE],
  badgeDefinitions: [badge('won'), badge('to-win')],
  userBadges: [{ ...stamped, id: 'won-1', badgeId: 'won', earnedAt: AT }],
  achievementDefinitions: [goal('beginnings'), goal('building')],
  userAchievements: [
    {
      ...stamped,
      id: 'done',
      achievementId: 'goal-beginnings',
      progress: 100,
      unlocked: true,
      unlockedAt: AT,
    },
  ],
  activityRows: acts,
  recentActivity: acts,
  activityHistory: { complete: true, totalAvailable: acts.length },
  league: LEAGUE,
}

/** The week of the record's runs, and of its badge. */
const WEEK = '2026-08-03'

/** Every mark of the seed, a badge and an achievement earned in that week. */
const SEED = havingEarned(['First Victory', 'Night Owl'])

// ------------------------------------------------------------
// What stays as it is
// ------------------------------------------------------------

/** Every day a date here can name, as the machine writes it. */
const DATES = Array.from({ length: 100 }, (_, back) => {
  const day = new Date(NOW.getTime() - back * 86_400_000)
  return [
    { year: 'numeric', month: 'short', day: 'numeric' } as const,
    { month: 'short', day: 'numeric' } as const,
  ].map((options) => new Intl.DateTimeFormat(undefined, options).format(day))
}).flat()

const NAMES = [
  // What a run, an unknown mark and a league are called.
  'Long Note',
  'First Light',
  'Finish one run.',
  'A first run.',
  'Ten runs',
  'Finish ten runs.',
  'Silver League',
  ...DATES,
]

// ------------------------------------------------------------
// The walk
// ------------------------------------------------------------

let close: (() => void) | null = null

// The table a mark is read from in another language, as the app loads it.
beforeAll(loadMarkWords)

afterEach(() => {
  close?.()
  close = null
  document.body.innerHTML = ''
})

/** The page over a record built again in each language, as the app's is. */
function Page(
  props: Omit<ProgressViewProps, 'snapshot' | 'status'> & {
    status?: ProgressViewProps['status']
    build?: () => ProgressPageSnapshot
  },
): JSX.Element {
  const snapshot = createMemo(() => props.build?.())
  return (
    <ProgressView
      status={props.status ?? 'ready'}
      snapshot={snapshot()}
      errorMessage={props.errorMessage}
      emptyAction={props.emptyAction}
      onShareMoment={vi.fn()}
      onRetry={vi.fn()}
    />
  )
}

function open(page: () => JSX.Element, ...taps: string[]): void {
  close?.()
  document.body.innerHTML = ''
  close = renderShell(page).unmount
  for (const selector of taps) {
    const button = document.querySelector<HTMLElement>(selector)
    if (button === null) throw new Error(`nothing at ${selector}`)
    button.click()
  }
}

const tap = (name: string): string => `[data-testid="progress-${name}"]`

/** Everything the page can show, each as a singer comes to it. */
const PAGES: Readonly<Record<string, () => void>> = {
  'a record with something on every card': () =>
    open(() => <Page build={() => pageOf(FULL)} />),
  "a week's sheet": () =>
    open(() => <Page build={() => pageOf(FULL)} />, `[data-week="${WEEK}"]`),
  'the badges and achievements': () =>
    open(() => <Page build={() => pageOf(FULL)} />, tap('cabinet')),
  'every mark of the seed': () =>
    open(() => <Page build={() => pageOf(SEED)} />, tap('cabinet')),
  'the week a mark of the seed was earned': () =>
    open(() => <Page build={() => pageOf(SEED)} />, `[data-week="${WEEK}"]`),
  'the guide What counts where': () =>
    open(() => <Page build={() => pageOf(FULL)} />, tap('what-counts')),
  'a record with nothing on any card': () =>
    open(() => <Page build={() => pageOf()} />),
  'marks that could not be read': () =>
    open(
      () => <Page build={() => pageOf({ availability: { account: false } })} />,
      tap('cabinet'),
    ),
  'a record read in part': () =>
    open(() => <Page status="error" build={() => pageOf(FULL)} />),
  // Two periods, bars the record does not name, no voice at all and a stop
  // with a name of its own: the page draws each, and no record of today's
  // brings it to.
  'what no record has yet': () =>
    open(() => (
      <Page
        build={() => {
          const page = pageOf(FULL)
          return {
            ...page,
            atlasTrace: undefined,
            voice: undefined,
            periodOptions: [
              { id: 'one', label: '7' },
              { id: 'two', label: '13' },
            ],
            paths: {
              ...page.paths,
              segments: page.paths.segments.map((stop) => ({
                ...stop,
                label: 'Long Note',
                namedByKind: false,
              })),
            },
          }
        }}
      />
    )),
  'a record being opened': () => open(() => <Page status="loading" />),
  'a first visit': () =>
    open(() => <Page status="empty" emptyAction={PROGRESS_EMPTY_ACTION} />),
  'a record that could not be read': () => open(() => <Page status="error" />),
}

/** Lines drawn around a name or a note, each read whole. */
const DRAWN_AROUND = '.mp-prog-keys__lit, .mp-prog-week-sheet__mark span'

/**
 * What the page and the sheet over it say in plain English, with what a
 * screen reader calls a part of it by kind, which the sweep does not read.
 */
function plain(): string[] {
  const kinds = document.createElement('div')
  for (const part of document.querySelectorAll('[aria-roledescription]')) {
    const line = document.createElement('p')
    line.textContent = part.getAttribute('aria-roledescription')
    kinds.append(line)
  }
  return [document.body, kinds].flatMap((root) =>
    plainEnglishAcross(root, DRAWN_AROUND, { names: NAMES }),
  )
}

describe('the Progress page in the pseudo-language', () => {
  it.each(Object.entries(PAGES))(
    'leaves nothing in plain English of %s',
    (_, show) => {
      show()
      // The sweep reads the same page in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(3)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  // A mark's name stands inside a message there ("Milestone: First Victory"),
  // where the sweep above lets it pass: read letter by letter.
  it.each([
    'every mark of the seed',
    'the week a mark of the seed was earned',
  ] as const)('writes no letter in plain English of %s', (page) => {
    PAGES[page]()
    expect(plainIn(document.body, NAMES).length).toBeGreaterThan(3)
    setAppLocale('en-XA')
    expect(plainIn(document.body, NAMES)).toEqual([])
  })

  it('draws every message of the page', () => {
    forgetAsked()
    for (const show of Object.values(PAGES)) show()
    expect(neverAsked('i18n:progress-page')).toEqual([])
  })
})

// ------------------------------------------------------------
// What the page picks
// ------------------------------------------------------------

/** What a page picks to draw, its words left out. */
function picked(): Record<string, unknown[]> {
  const all = <T,>(selector: string, read: (found: Element) => T): T[] =>
    [...document.querySelectorAll(selector)].map(read)
  return {
    chips: all('.mp-prog-chip svg', (icon) => icon.innerHTML),
    tags: all('.mp-prog-route__name', (name) =>
      name.querySelector('.mp-prog-tag') === null ? 'none' : 'a tag',
    ),
    figures: all('.mp-prog-week-sheet .mp-prog-tile__value', (figure) => [
      figure.textContent,
      figure.getAttribute('data-long'),
    ]),
    kept: all('.mp-prog-item__where svg', (icon) => icon.innerHTML),
    lit: all('.mp-prog-keys [data-lit]', (key) => key.getAttribute('x')),
  }
}

describe('what the page picks in another language', () => {
  it.each([
    ['an account', true],
    ['a phone signed out', false],
  ])('is what it picks in English, of the record of %s', (_, accountHeld) => {
    open(
      () => <Page build={() => pageOf(FULL, accountHeld)} />,
      `[data-week="${WEEK}"]`,
    )
    const english = picked()
    expect(
      Object.fromEntries(
        Object.entries(english).map(([what, found]) => [what, found.length]),
      ),
    ).toEqual({ chips: 4, tags: 6, figures: 2, kept: 6, lit: 22 })

    setAppLocale('en-XA')
    expect(picked()).toEqual(english)
  })
})
