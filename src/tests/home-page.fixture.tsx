// ============================================================
// The website's Home, card by card and state by state
// ============================================================
//
// What Home draws of its own: the greeting and the three links beside it, the
// streak card with today's session in it, the week's Legend, the cards that
// come and go (the plan, the weekly Check-up), the Room Hall and the gallery
// of rooms. The English pins and the pseudo-language walk read the same
// screens.
//
// Each screen gives back the card it is about. The services behind the cards
// answer from here, and the day is a Wednesday in October. The Ascent's card
// stands on Home as well, and its words are the path's.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { vi } from 'vitest'
import * as AuthService from '@/db/services/auth-service'
import * as PracticeMinutes from '@/db/services/practice-minutes'
import * as SessionService from '@/db/services/session-service'
import type { RepairResult, StreakState } from '@/db/services/streak-service'
import * as StreakService from '@/db/services/streak-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import * as VoiceprintService from '@/db/services/voiceprint-service'
import * as BoardConsent from '@/features/challenges/board-consent'
import type { ActiveWeeklyRead, WeeklyBoard, WeeklyChallenge, } from '@/features/challenges/weekly-service'
import * as WeeklyService from '@/features/challenges/weekly-service'
import { WeeklyLegendHero } from '@/features/challenges/WeeklyLegendHero'
import { HomeCheckupCard } from '@/features/check-up/HomeCheckupCard'
import { DestinationArtwork, DestinationGallery, } from '@/features/home/DestinationGallery'
import { HomeMuseumCard } from '@/features/onboarding/museum/HomeMuseumCard'
import { HomePlanCard } from '@/features/plan/HomePlanCard'
import { ago, answeredAgo, fresh, seeFirstValue, } from '@/features/plan/plan-choices.fixture'
import { markPlanShown } from '@/features/plan/plan-store'
import type { RoutineSegment } from '@/features/routines/types'
import { loadSharedRoutine, useDailyRoutine, } from '@/features/routines/use-daily-routine'
import * as ShareCodec from '@/lib/share-codec'
import HomePage from '@/pages/HomePage'
import { notifications, resetNotifications } from '@/stores/notifications-store'

const nothing = (): void => undefined

/** Past the answers of the services, which settle at once. */
const settled = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0))

/** Puts back what a screen left behind it. Call it after each. */
export async function clearAway(): Promise<void> {
  cleanup()
  await settled()
  useDailyRoutine().reset()
  fresh()
  resetNotifications()
  vi.useRealTimers()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
}

/** What stands in these screens as it came: a singer's name, and what the
 *  server sends of a Legend, with the Founder's name on its board. */
export const NAMES = {
  legend: 'Hold the Night',
  about:
    'The first line of Gruber’s Silent Night (1818). A small turn from G up to A and back, then a long E. Keep that E level as it fades, without sliding flat.',
  first: 'Marta',
  founder: 'The Founder',
  routine: 'Tuesday scales',
}

const day = (hour: number, date = 14): Date =>
  new Date(2026, 9, date, hour, 5, 0)

/** The clock stands at `now`; timers go on as they are. */
const at = (now: Date): void => {
  vi.useFakeTimers({ toFake: ['Date'], now })
}

/** The Room Hall's sky is a canvas, which the test's page cannot draw. */
const withoutSky = (): void => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
}

// ── The page ───────────────────────────────────────────────────────────

const STREAK: StreakState = {
  currentStreak: 0,
  longestStreak: 0,
  freezes: 0,
  maxFreezes: 3,
  practicedToday: false,
  atRisk: false,
  canRepair: false,
  repairableStreak: 0,
}

interface Visit {
  now?: Date
  streak?: Partial<StreakState>
  /** Minutes sung today. */
  minutes?: number
  /** The scores of the week's drills. */
  scores?: readonly number[]
  /** Someone with an account is asked for none. */
  account?: boolean
}

/** The whole of Home, as someone finds it. */
const home = async (visit: Visit = {}): Promise<Element> => {
  const now = visit.now ?? day(9)
  at(now)
  withoutSky()
  vi.spyOn(StreakService, 'getStreakState').mockResolvedValue({
    ...STREAK,
    ...visit.streak,
  })
  vi.spyOn(PracticeMinutes, 'getTodayScoredMinutes').mockReturnValue(
    visit.minutes ?? 0,
  )
  vi.spyOn(SessionService, 'loadSessionRecords').mockResolvedValue(
    (visit.scores ?? []).map((score) => ({
      source: 'exercise',
      endedAt: now.toISOString(),
      score,
    })) as never,
  )
  vi.spyOn(AuthService, 'accountHeld').mockReturnValue(visit.account ?? true)
  vi.spyOn(WeeklyService, 'readActiveWeekly').mockResolvedValue({
    status: 'ok',
    challenge: null,
  })
  const { container } = render(() => <HomePage />)
  await settled()
  return container
}

const part = (of: Element, selector: string): Element => {
  const found = of.querySelector(selector)
  if (found === null) throw new Error(`Home draws no ${selector}`)
  return found
}

/** The greeting, the day and the links beside them. */
const head = async (now: Date): Promise<Element> =>
  part(await home({ now }), '[data-testid="home-rooms-hall"]').parentElement!
    .parentElement!

/** The streak card, today's session with it. */
const streakCard = async (visit: Visit): Promise<Element> =>
  part(await home(visit), '.home-streak-card')

/** What the "i" of that name says, under it. */
const explained = async (name: string): Promise<Element> => {
  await home()
  fireEvent.click(screen.getByRole('button', { name }))
  return part(document.body, '[role="tooltip"]')
}

const segment = (
  type: RoutineSegment['type'],
  minutes: number,
  config: RoutineSegment['config'] = {},
): RoutineSegment => ({ type, durationSec: minutes * 60, config })

/** One segment of each kind, the second and third with their drills. */
const SEGMENTS = [
  segment('warmup', 1),
  segment('exercise', 3, { exercise: 'long-note' }),
  segment('challenge-prep', 2),
  segment('cooldown', 2),
]

/** Today's session, with the first `done` of its segments behind it. */
const session = async (
  done: number,
  segments: RoutineSegment[] = SEGMENTS,
  now = day(9),
): Promise<Element> => {
  at(day(9))
  loadSharedRoutine({
    id: 'home',
    name: NAMES.routine,
    description: NAMES.routine,
    segments,
  })
  const routine = useDailyRoutine()
  for (let i = 0; i < done; i++) routine.completeSegment()
  return part(await home({ now }), '.home-session-card')
}

/** The tick beside the button that starts the segment in hand. */
const tick = (card: Element): HTMLButtonElement =>
  part(card, 'li button + button') as HTMLButtonElement

// ── The Legend ─────────────────────────────────────────────────────────

const LEGEND: WeeklyChallenge = {
  id: 'legend',
  slug: 'hold-the-night',
  title: NAMES.legend,
  description: NAMES.about,
  featType: 'sustain',
  voiceTypeSplit: null,
  difficulty: 'beginner',
  targetItems: [],
  targetScore: 75,
  hearItUrl: null,
  startsAt: day(9, 1).toISOString(),
  endsAt: day(9, 20).toISOString(),
  rewardBadgeId: null,
  founderScore: null,
  founderTrace: null,
  status: 'active',
}

type Me = NonNullable<WeeklyBoard['you']>
const ME: Me = {
  best: 81,
  rank: 12,
  percentile: 25,
  beatFounder: false,
  completed: true,
  ranked: true,
}

const BOARD: WeeklyBoard = {
  top: [
    { rank: 1, displayName: NAMES.first, best: 96, isFounder: false },
    { rank: 2, displayName: NAMES.founder, best: 88, isFounder: true },
  ],
  attemptedCount: 41,
  rankedCount: 38,
  completedCount: 0,
  targetScore: 75,
  founderScore: 88,
  frozen: false,
  you: null,
}

const legendCard = async (
  read: Promise<ActiveWeeklyRead>,
  board: WeeklyBoard | null = null,
  archiveBelow = false,
): Promise<Element> => {
  vi.spyOn(WeeklyService, 'readActiveWeekly').mockReturnValue(read)
  vi.spyOn(WeeklyService, 'getWeeklyBoard').mockResolvedValue(board)
  const { container } = render(() => (
    <WeeklyLegendHero showPastLink={!archiveBelow} />
  ))
  await settled()
  return container
}

/** A Legend that runs, with `more` about it and `board` under it. */
const legend = (
  more: Partial<WeeklyChallenge> = {},
  board: Partial<WeeklyBoard> | null = null,
): Promise<Element> => {
  at(day(9))
  return legendCard(
    Promise.resolve({ status: 'ok', challenge: { ...LEGEND, ...more } }),
    board === null ? null : { ...BOARD, ...board },
  )
}

/** The two tags of a Legend: its feat, and how hard it is. */
export const tagsOf = async (
  featType: string,
  difficulty: string,
): Promise<Element> => part(await legend({ featType, difficulty }), 'h3 + div')

const NO_ANSWER = (): Promise<ActiveWeeklyRead> =>
  Promise.resolve({ status: 'unreachable' })

/** The question before the first take that goes on the board. */
const consent = async (): Promise<Element> => {
  vi.spyOn(BoardConsent, 'hasBoardConsent').mockResolvedValue(false)
  const card = await legend()
  fireEvent.click(within(card as HTMLElement).getByText('Sing it'))
  await settled()
  return part(document.body, '[role="alertdialog"]')
}

// ── The cards that come and go ─────────────────────────────────────────

/** The Check-up card, for a last take `days` days ago. */
const checkup = async (days: number, account: boolean): Promise<Element> => {
  at(day(9))
  const taken = day(9).getTime() - days * 24 * 60 * 60 * 1000
  vi.spyOn(VoiceprintService, 'listVoiceprints').mockResolvedValue([
    {
      id: 'take',
      takenAt: new Date(taken).toISOString(),
      twin: null,
      source: 'mirror',
      summary: {
        lowMidi: 43,
        highMidi: 60,
        semitones: 17,
        accuracy: 60,
        steadiness: 70,
      },
    } satisfies VoiceprintRecord,
  ])
  vi.spyOn(AuthService, 'accountHeld').mockReturnValue(account)
  const { container } = render(() => <HomeCheckupCard />)
  await settled()
  return container
}

/** The plan card, over what `before` left on this device. */
const plan = (before: () => void): Element => {
  vi.spyOn(console, 'info').mockImplementation(nothing)
  at(day(9))
  fresh()
  before()
  return render(() => <HomePlanCard onHomeSession={nothing} />).container
}

/** The Room Hall, with the sky of that hour in it. */
const hall = (hour: number): Element => {
  at(day(hour))
  withoutSky()
  return render(() => <HomeMuseumCard />).container
}

/** The Room Hall where there is room for its two arrows. */
const wideHall = (): Element => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(888)
  return hall(21)
}

/** Every screen, by what it shows. */
export const SCREENS = {
  'the head of the page in the morning': () => head(day(9)),
  'the head of the page in the afternoon': () => head(day(15)),
  'the head of the page in the evening': () => head(day(21)),

  'the streak card on a first visit': () => streakCard({}),
  'the streak card once today counts': () =>
    streakCard({
      streak: { currentStreak: 12, longestStreak: 30, freezes: 2 },
      minutes: 6,
      scores: [80, 91],
    }),
  'a streak that is open today, with a freeze': () =>
    streakCard({
      streak: {
        currentStreak: 12,
        longestStreak: 30,
        freezes: 1,
        atRisk: true,
      },
      minutes: 2,
    }),
  'a streak that ends today': () =>
    streakCard({
      streak: { currentStreak: 12, longestStreak: 30, atRisk: true },
    }),
  'a streak that can be repaired': () =>
    streakCard({
      streak: { longestStreak: 30, canRepair: true, repairableStreak: 12 },
    }),
  'the offer of an account beside a streak': () =>
    streakCard({ streak: { currentStreak: 2 }, account: false }),
  'how the streak works': () => explained('How the streak works'),

  'how a session is chosen': () => explained("How today's session is chosen"),
  'a session to start': () => session(0),
  'a session with a drill in hand': () => session(1, SEGMENTS, day(11)),
  'a session to pick up again': () => session(2),
  'a session that is done': () => session(4),
  'the question before a tick by hand': async () => {
    fireEvent.click(tick(await session(1)))
    return part(document.body, '[role="alertdialog"]')
  },

  'the Legend while it loads': () =>
    legendCard(new Promise<ActiveWeeklyRead>(nothing)),
  'no Legend': () =>
    legendCard(Promise.resolve({ status: 'ok', challenge: null })),
  'no Legend, over the past ones': () =>
    legendCard(Promise.resolve({ status: 'ok', challenge: null }), null, true),
  'a Legend that could not be read': () => legendCard(NO_ANSWER()),
  'a Legend that is asked for again': async () => {
    const card = await legendCard(NO_ANSWER())
    vi.spyOn(WeeklyService, 'readActiveWeekly').mockReturnValue(
      new Promise<ActiveWeeklyRead>(nothing),
    )
    fireEvent.click(screen.getByTestId('legend-retry'))
    return card
  },
  'a Legend that could not be read again': async () => {
    const card = await legendCard(NO_ANSWER())
    fireEvent.click(screen.getByTestId('legend-retry'))
    await screen.findByTestId('legend-retry-failed')
    return card
  },
  'a Legend for some days yet': () => legend(),
  'a Legend for some hours yet': () =>
    legend({ endsAt: day(14).toISOString() }),
  'a Legend that closes now': () => legend({ endsAt: day(9).toISOString() }),
  'a Legend that runs again, with its song to hear': () =>
    legend({
      slug: 'hold-the-night-encore-2',
      hearItUrl: 'https://example.com/song',
    }),
  'a Legend and who sang it': () => legend({}, {}),
  'a Legend and who sang it to the end': () =>
    legend({}, { completedCount: 29 }),
  'a Legend and my place': () => legend({}, { you: ME }),
  'a Legend and my take, off the board': () =>
    legend({}, { you: { ...ME, ranked: false } }),
  'a Legend and my take, over the Founder’s': () =>
    legend({}, { you: { ...ME, beatFounder: true } }),
  'the question before a take for the board': consent,

  'the Check-up a week later': () => checkup(8, false),
  'the Check-up long after': () => checkup(25, false),
  'the Check-up after a year’s end': () => checkup(400, true),

  'the plan': () => plan(() => answeredAgo(1)),
  'the plan with a stop done': () =>
    plan(() => {
      answeredAgo(1)
      seeFirstValue('karaoke')
    }),
  'the plan to ask for': () => plan(() => markPlanShown('layer', ago(1))),

  'the Room Hall by day': () => hall(9),
  'the Room Hall by night': () => hall(21),
  'the Room Hall in a wide window': wideHall,

  'the gallery of rooms': () => render(() => <DestinationGallery />).container,
  'a room that is opening': () => {
    const { container } = render(() => <DestinationGallery />)
    const cover = part(container, '[data-destination="guitarNight"]')
    // The room is a page of its own, which the test's browser cannot open.
    window.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    })
    fireEvent.click(cover)
    return cover
  },
  'the Ascent’s picture, on First Light’s map': () =>
    render(() => <DestinationArtwork visual="ascent" />).container,
} satisfies Record<string, () => Element | Promise<Element>>

export type Screen = keyof typeof SCREENS

/** The one button of the card that has words and is not the session's. */
const wordy = (card: Element): HTMLButtonElement => {
  const found = [...card.querySelectorAll('button')].find(
    (button) =>
      button.closest('.home-session-card') === null &&
      button.getAttribute('aria-label') === null,
  )
  if (found === undefined) throw new Error('no such button')
  return found
}

const repairing = async (result: RepairResult): Promise<() => void> => {
  vi.spyOn(StreakService, 'repairStreak').mockResolvedValue(result)
  const card = await SCREENS['a streak that can be repaired']()
  return () => wordy(card).click()
}

const sharing = async (copied: boolean): Promise<() => void> => {
  vi.spyOn(ShareCodec, 'copyShareUrl').mockResolvedValue(copied)
  const card = await SCREENS['a session that is done']()
  return () =>
    (
      part(card, 'button:last-of-type:not(:first-of-type)') as HTMLButtonElement
    ).click()
}

/** Each notice Home raises: opens the screen, and gives back the press. */
export const NOTICES = {
  'a streak was repaired': () => repairing({ ok: true, streak: 12 }),
  'a streak is past repair': () =>
    repairing({ ok: false, reason: 'not-repairable' }),
  'a streak was not repaired': () => repairing({ ok: false, reason: 'error' }),
  'a session’s link was copied': () => sharing(true),
  'a session’s link was not copied': () => sharing(false),
  'the yes to the board was not kept': async () => {
    vi.spyOn(BoardConsent, 'grantBoardConsent').mockResolvedValue(false)
    const dialog = await consent()
    const buttons = [...dialog.querySelectorAll('button')]
    return () => buttons[buttons.length - 1]!.click()
  },
} satisfies Record<string, () => Promise<() => void>>

/** What the notices on the screen say. */
export const raised = (): string[] =>
  notifications().map((notice) => notice.message)
