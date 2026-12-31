// ============================================================
// Party game analytics — the anonymous counts a room sends and the admin reads
// ============================================================
//
// Bez Filtera, Kviz na Eks and Karaoke Party count what is played, never who
// plays it. One report stands for one game session: the hour it opened, how
// long it was played and how much of it. There is no field for a name, a room
// code, a token or an address, and parsePartySessionReport drops whatever is
// not listed here.
//
// The rooms (workers/games-worker, workers/party-worker) send reports over a
// service binding, workers/db-worker keeps them, and the Usage view of
// #/admin/games reads the sums. Pure TypeScript, so all of them share it.

export const ADMIN_GAME_ANALYTICS_PATH = '/api/admin/game-analytics'

export const PARTY_ANALYTICS_GAMES = ['debate', 'quiz', 'karaoke'] as const
export type PartyAnalyticsGame = (typeof PARTY_ANALYTICS_GAMES)[number]

export const PARTY_ANALYTICS_RANGES = ['24h', '7d', '30d', 'all'] as const
export type PartyAnalyticsRange = (typeof PARTY_ANALYTICS_RANGES)[number]
export const DEFAULT_PARTY_ANALYTICS_RANGE: PartyAnalyticsRange = '7d'

export type PartyAnalyticsLocale = 'hr' | 'en'
export type PartyQuizMode = 'tactical' | 'classic'

/** What a session can count. Karaoke counts songs, a quiz its questions, a
 * debate its rounds and the matches they make up. */
export const PARTY_ANALYTICS_COUNTERS = [
  'rounds',
  'matches',
  'questions',
  'songs',
] as const
export type PartyAnalyticsCounter = (typeof PARTY_ANALYTICS_COUNTERS)[number]

const SESSION_NUMBERS = [
  'activeSeconds',
  'peakPlayers',
  ...PARTY_ANALYTICS_COUNTERS,
] as const
type SessionNumbers = Record<(typeof SESSION_NUMBERS)[number], number>

/** The most one session can say. More than this is a room left open or a page
 * that presses its own buttons, and neither is somebody playing. */
export const PARTY_SESSION_LIMITS: Readonly<SessionNumbers> = {
  activeSeconds: 12 * 60 * 60,
  peakPlayers: 100,
  rounds: 1000,
  matches: 500,
  questions: 1000,
  songs: 500,
}

/** Everything one session says. Every number is its total so far, so a report
 * that arrives twice, late or out of order can't be counted twice. */
export interface PartySessionReport extends SessionNumbers {
  /** A random ID made for this row alone. It is not the room's, and nothing
   * leads from it to the room. */
  sessionId: string
  game: PartyAnalyticsGame
  /** The UTC hour the session opened. No finer time is ever sent. */
  openedHour: string
  /** The session its room opened with. Rooms are counted by these. */
  firstInRoom: boolean
  /** Something was played, not only a room opened. */
  started: boolean
  /** It got to its end: the final scoreboard, or a host who ended the party. */
  completed: boolean
  locale: PartyAnalyticsLocale | null
  contentPack: PartyAnalyticsLocale | null
  /** Slugs of the official packs that questions or prompts came from. What a
   * host wrote themselves is never named. */
  packSlugs: string[]
  quizMode: PartyQuizMode | null
}

/** What some sessions add up to. */
export interface PartyAnalyticsSums extends Record<
  PartyAnalyticsCounter,
  number
> {
  /** Rooms opened, played in or not. */
  rooms: number
  /** Of those, the ones where something was played. */
  roomsPlayed: number
  /** Games started. One room can hold several. */
  sessions: number
  completed: number
  activeSeconds: number
  /** The most players of each session, added up. Divide by `sessions`. */
  players: number
}

/** One of several kinds a session can be, and how many were. */
export interface PartyAnalyticsShare<Key> {
  key: Key
  sessions: number
  activeSeconds: number
}

export interface PartyAnalyticsPack {
  slug: string
  /** Null once the pack has been deleted. */
  title: string | null
  game: PartyAnalyticsGame
  sessions: number
  activeSeconds: number
}

/** One bar of the trend. A session belongs to the hour it opened in. */
export interface PartyAnalyticsBucket {
  /** `2026-12-31T19` for an hour, `2026-12-31` for a day, `2026-12` for a
   * month. All in UTC. */
  at: string
  sessions: Record<PartyAnalyticsGame, number>
  activeSeconds: number
}

export interface PartyAnalyticsResponse {
  range: PartyAnalyticsRange
  /** The first UTC hour counted, or null for all time. */
  since: string | null
  totals: PartyAnalyticsSums
  games: Record<PartyAnalyticsGame, PartyAnalyticsSums>
  locales: PartyAnalyticsShare<PartyAnalyticsLocale>[]
  contentPacks: PartyAnalyticsShare<PartyAnalyticsLocale>[]
  quizModes: PartyAnalyticsShare<PartyQuizMode>[]
  packs: PartyAnalyticsPack[]
  /** Oldest first, with no gaps. */
  trend: PartyAnalyticsBucket[]
}

const HOUR_MS = 60 * 60 * 1000
/** Two Workers' clocks can disagree a little about what hour it is. */
const CLOCK_SLACK_MS = HOUR_MS
const SESSION_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const MAX_SLUG_LENGTH = 80
/** More packs than one game can have picked (games-worker, CONTENT_LIMITS). */
export const MAX_SESSION_PACKS = 100

function isRecord(raw: unknown): raw is Record<string, unknown> {
  return typeof raw === 'object' && raw !== null && !Array.isArray(raw)
}

function isOneOf<T extends string>(
  options: readonly T[],
  raw: unknown,
): raw is T {
  return (options as readonly unknown[]).includes(raw)
}

export function isPartyAnalyticsRange(
  raw: unknown,
): raw is PartyAnalyticsRange {
  return isOneOf(PARTY_ANALYTICS_RANGES, raw)
}

/** The UTC hour a moment falls in: `2026-12-31T19:00:00.000Z`. */
export function utcHour(at: number): string {
  return new Date(Math.floor(at / HOUR_MS) * HOUR_MS).toISOString()
}

function localeOrNull(raw: unknown): PartyAnalyticsLocale | null {
  return isOneOf(['hr', 'en'] as const, raw) ? raw : null
}

/** A count within its limits, or null when it is no count at all. */
function countOf(raw: unknown, most: number): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return null
  return Math.min(Math.trunc(raw), most)
}

function hourOf(raw: unknown, now: number): string | null {
  if (typeof raw !== 'string') return null
  const at = Date.parse(raw)
  if (Number.isNaN(at) || at < 0 || at > now + CLOCK_SLACK_MS) return null
  return utcHour(at)
}

function slugsOf(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const slugs = raw.filter(
    (slug): slug is string =>
      typeof slug === 'string' && slug !== '' && slug.length <= MAX_SLUG_LENGTH,
  )
  return [...new Set(slugs)].slice(0, MAX_SESSION_PACKS)
}

/** One session's report with nothing in it but what is listed above, or null
 * when it isn't one. */
export function parsePartySessionReport(
  raw: unknown,
  now: number,
): PartySessionReport | null {
  if (!isRecord(raw)) return null
  const { sessionId, game } = raw
  if (typeof sessionId !== 'string' || !SESSION_ID.test(sessionId)) return null
  if (!isOneOf(PARTY_ANALYTICS_GAMES, game)) return null
  const openedHour = hourOf(raw.openedHour, now)
  if (openedHour === null) return null

  const numbers = {} as SessionNumbers
  for (const key of SESSION_NUMBERS) {
    const count = countOf(raw[key], PARTY_SESSION_LIMITS[key])
    if (count === null) return null
    numbers[key] = count
  }

  const started = raw.started === true
  return {
    sessionId,
    game,
    openedHour,
    firstInRoom: raw.firstInRoom === true,
    started,
    completed: started && raw.completed === true,
    ...numbers,
    locale: localeOrNull(raw.locale),
    contentPack: localeOrNull(raw.contentPack),
    packSlugs: slugsOf(raw.packSlugs),
    quizMode: isOneOf(['tactical', 'classic'] as const, raw.quizMode)
      ? raw.quizMode
      : null,
  }
}
