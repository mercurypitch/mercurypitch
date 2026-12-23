// ============================================================
// Progress's, Leagues' and Legend's numbers in Spanish
// ============================================================
//
// A score is "65 %" there, with a space that does not break, a difference
// "3,5 puntos" and ten thousand notes "10.000". The pseudo-language's walks
// find a number that code writes by hand; here are the real screens in
// Spanish: the Progress page with its cabinet and a week's sheet, a league
// and its board, the Legend room's door and a take's result.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const held = vi.hoisted(() => ({ league: null as unknown }))

vi.mock('./settings/account-state', () => ({ accountSignedIn: () => true }))

vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUserId: () => 'acc-1',
}))

vi.mock('./leagues/league-store', () => ({
  leagueCard: () => held.league,
  leagueLadder: () => [],
  leagueReadFailed: () => false,
  leagueReading: () => false,
  leagueReadThisWeek: () => true,
  refreshLeague: vi.fn(async () => undefined),
}))

// No GPU here: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  canRunLiveMerc: () => false,
}))

import { modelOf, run } from '@/features/progress/progress-moments.fixture'
import { buildProgressPageSnapshot } from '@/features/progress/progress-view-model'
import { havingEarned } from '@/features/progress/seed-marks.fixture'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { loadMarkWords } from '@/lib/mark-words'
import { englishNumbersIn } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'
import { LEAGUE } from './leagues/leagues.fixture'
import { LeaguesScreen } from './leagues/LeaguesScreen'
import { BOARD, PAST, renderDoor, renderTake, RUNNING, } from './legend/legend.fixture'
import { ProgressView } from './progress/ProgressView'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'

/** A best by 3.5 points, a mark of ten thousand notes, and a long history. */
const RECORD = {
  ...havingEarned(['Ten Thousand Notes']),
  records: [
    run('08-01', { score: 61, comparabilityKey: 'exercise:long-note' }),
    run('08-04', {
      score: 64.5,
      comparabilityKey: 'exercise:long-note',
      durationMs: 42_000,
    }),
  ],
  sessionHistory: { complete: false, totalAvailable: 12_000 },
}

const Progress = (): JSX.Element => (
  <ProgressView
    status="ready"
    snapshot={buildProgressPageSnapshot(modelOf(RECORD), { accountHeld: true })}
    onShareMoment={() => undefined}
    onRetry={() => undefined}
  />
)

/** The page with one of its sheets open. */
function progressAt(selector: string): RenderedShell {
  const page = renderShell(Progress)
  page.container.querySelector<HTMLElement>(selector)!.click()
  return page
}

/** Each screen: how it is opened, and numbers it has to say. */
const SCREENS: Record<string, { open: () => RenderedShell; says: string[] }> = {
  'the Progress page': {
    open: () => renderShell(Progress),
    says: [
      '65\u00a0%',
      '3,5 puntos',
      'Precisión: 80\u00a0%',
      '2 de 12.000 rondas puntuadas',
    ],
  },
  'the cabinet of badges and achievements': {
    open: () => progressAt('[data-testid="progress-cabinet"]'),
    says: ['10.000 / 10.000', '80\u00a0% o más'],
  },
  "a week's sheet": {
    open: () => progressAt('[data-week="2026-08-03"]'),
    says: ['65\u00a0%'],
  },
  'the Leagues screen': {
    open: () => renderShell(() => <LeaguesScreen />),
    says: ['12.000\u00a0puntos', '9500\u00a0puntos'],
  },
  "the Legend room's door": {
    open: () =>
      renderDoor({
        running: () => RUNNING,
        board: () => ({
          ...BOARD,
          attemptedCount: 12_000,
          completedCount: 10_500,
          rankedCount: 11_000,
        }),
        archive: () => [PAST],
      }),
    says: [
      // What the Legend asks for, the Founder's score, a singer's and a past
      // Legend's.
      '70\u00a0%',
      '88\u00a0%',
      '95\u00a0%',
      '91\u00a0%',
      '12.000 cantantes la han cantado, 10.500',
      'el 12\u00a0% mejor de 11.000 cantantes',
    ],
  },
  "a take's result": {
    open: () => renderTake({ phase: 'result', saveState: 'posted', score: 82 }),
    // The figure and its sign are drawn apart.
    says: ['82\n\u00a0%'],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

beforeAll(async () => {
  held.league = {
    ...LEAGUE,
    points: 9500,
    standings: LEAGUE.standings?.map((singer, at) => ({
      ...singer,
      points: [12_000, 9500, 0][at] ?? 0,
    })),
  }
  await loadMarkWords()
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { open }] of Object.entries(SCREENS)) {
    const screen = open()
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body),
    })
    screen.unmount()
    document.body.innerHTML = ''
  }
})

afterAll(() => setAppLocale('en'))

describe("Progress's, Leagues' and Legend's numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    expect(english).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })
})
