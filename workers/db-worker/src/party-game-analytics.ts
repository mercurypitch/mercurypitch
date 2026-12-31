// ============================================================
// Party game analytics store — one row per session, sums for the admin
// ============================================================
//
// Backed by party_game_sessions (0081_party_game_analytics.sql); the contract
// is src/lib/party-game-analytics.ts.
//
//   GET /api/admin/game-analytics?range=24h|7d|30d|all   Admin. Sums only: no
//                                                        row, and no row's id,
//                                                        ever leaves here.
//
// Nothing on HTTP writes a row. The rooms do, through the PartyAnalytics
// entrypoint (party-analytics-access.ts).

import type { PartyAnalyticsBucket, PartyAnalyticsGame, PartyAnalyticsPack, PartyAnalyticsRange, PartyAnalyticsResponse, PartyAnalyticsShare, PartyAnalyticsSums, } from '../../../src/lib/party-game-analytics'
import { ADMIN_GAME_ANALYTICS_PATH, DEFAULT_PARTY_ANALYTICS_RANGE, isPartyAnalyticsRange, parsePartySessionReport, PARTY_ANALYTICS_GAMES, utcHour, } from '../../../src/lib/party-game-analytics'
import type { AdminResolution } from './access'
import type { Env } from './auth'

type Respond = (body: object | null, init?: ResponseInit) => Response

export interface PartyGameAnalyticsContext {
  respond: Respond
  admin: () => Promise<AdminResolution>
}

const NO_STORE = { 'Cache-Control': 'private, no-store' }
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS
const MAX_PACKS = 50

/** A session's totals. Of two reports the larger number is the later one, so
 * a report that comes twice or out of order changes nothing. */
const GROWING = [
  'started',
  'completed',
  'active_seconds',
  'peak_players',
  'rounds',
  'matches',
  'questions',
  'songs',
]
/** What the host chose. It can change until the game starts, not after. */
const CHOSEN = ['game_id', 'locale', 'content_pack', 'quiz_mode']

/** A pack's slug is kept only if a pack of ours has it, so a room can't write
 * words of its own here. The list only grows, as a mixed game reaches one pack
 * after the other. */
const UPSERT = `
  INSERT INTO party_game_sessions (
    id, game_id, opened_hour, first_in_room, started, completed,
    active_seconds, peak_players, rounds, matches, questions, songs,
    locale, content_pack, pack_slugs, quiz_mode
  ) VALUES (
    ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14,
    (SELECT json_group_array(slug) FROM party_game_packs
      WHERE game_id = ?2 AND slug IN (SELECT value FROM json_each(?15))),
    ?16
  )
  ON CONFLICT(id) DO UPDATE SET ${[
    ...GROWING.map(
      (column) => `${column} = MAX(${column}, excluded.${column})`,
    ),
    ...CHOSEN.map(
      (column) =>
        `${column} = CASE started WHEN 1 THEN ${column} ELSE excluded.${column} END`,
    ),
    `pack_slugs = CASE
      WHEN json_array_length(excluded.pack_slugs) > json_array_length(pack_slugs)
      THEN excluded.pack_slugs ELSE pack_slugs END`,
  ].join(', ')}`

/** Keeps what a room says of one session. False when it isn't a report. */
export async function recordPartySession(
  db: D1Database,
  raw: unknown,
  now: number,
): Promise<boolean> {
  const report = parsePartySessionReport(raw, now)
  if (report === null) return false
  await db
    .prepare(UPSERT)
    .bind(
      report.sessionId,
      report.game,
      report.openedHour,
      Number(report.firstInRoom),
      Number(report.started),
      Number(report.completed),
      report.activeSeconds,
      report.peakPlayers,
      report.rounds,
      report.matches,
      report.questions,
      report.songs,
      report.locale,
      report.contentPack,
      JSON.stringify(report.packSlugs),
      report.quizMode,
    )
    .run()
  return true
}

const SUMS = `
  SUM(first_in_room) AS rooms,
  SUM(first_in_room * started) AS roomsPlayed,
  SUM(started) AS sessions,
  SUM(completed) AS completed,
  SUM(active_seconds) AS activeSeconds,
  SUM(peak_players) AS players,
  SUM(rounds) AS rounds,
  SUM(matches) AS matches,
  SUM(questions) AS questions,
  SUM(songs) AS songs`

type GameRow = PartyAnalyticsSums & { game: PartyAnalyticsGame }

interface MixRow {
  locale: string | null
  contentPack: string | null
  quizMode: string | null
  sessions: number
  activeSeconds: number
}

interface TrendRow {
  at: string
  game: PartyAnalyticsGame
  sessions: number
  activeSeconds: number
}

const noSums = (): PartyAnalyticsSums => ({
  rooms: 0,
  roomsPlayed: 0,
  sessions: 0,
  completed: 0,
  activeSeconds: 0,
  players: 0,
  rounds: 0,
  matches: 0,
  questions: 0,
  songs: 0,
})

function addTo(sums: PartyAnalyticsSums, more: PartyAnalyticsSums): void {
  for (const key of Object.keys(sums) as (keyof PartyAnalyticsSums)[]) {
    sums[key] += more[key]
  }
}

/** Where a range starts, and how much of `opened_hour` names one bucket: the
 * hour, the day or the month. */
function windowOf(
  range: PartyAnalyticsRange,
  now: number,
): { since: string | null; digits: 13 | 10 | 7 } {
  if (range === 'all') return { since: null, digits: 7 }
  if (range === '24h') return { since: utcHour(now - 23 * HOUR_MS), digits: 13 }
  const today = Math.floor(now / DAY_MS) * DAY_MS
  const before = range === '7d' ? 6 : 29
  return { since: utcHour(today - before * DAY_MS), digits: 10 }
}

/** Every bucket from the first hour to now, so a day without play shows. */
function bucketNames(
  first: string,
  now: number,
  digits: 13 | 10 | 7,
): string[] {
  const last = utcHour(now).slice(0, digits)
  const at = new Date(first)
  const names: string[] = []
  for (;;) {
    const name = at.toISOString().slice(0, digits)
    names.push(name)
    if (name >= last) return names
    if (digits === 13) at.setUTCHours(at.getUTCHours() + 1)
    else if (digits === 10) at.setUTCDate(at.getUTCDate() + 1)
    else at.setUTCMonth(at.getUTCMonth() + 1, 1)
  }
}

function trendOf(
  rows: TrendRow[],
  first: string,
  now: number,
  digits: 13 | 10 | 7,
): PartyAnalyticsBucket[] {
  const buckets = new Map<string, PartyAnalyticsBucket>()
  for (const at of bucketNames(first, now, digits)) {
    buckets.set(at, {
      at,
      sessions: { debate: 0, quiz: 0, karaoke: 0 },
      activeSeconds: 0,
    })
  }
  for (const row of rows) {
    const bucket = buckets.get(row.at)
    if (bucket === undefined) continue
    bucket.sessions[row.game] += row.sessions
    bucket.activeSeconds += row.activeSeconds
  }
  return [...buckets.values()]
}

function sharesOf<Key extends string>(
  rows: MixRow[],
  column: 'locale' | 'contentPack' | 'quizMode',
  keys: readonly Key[],
): PartyAnalyticsShare<Key>[] {
  return keys
    .map((key) => {
      const share = { key, sessions: 0, activeSeconds: 0 }
      for (const row of rows) {
        if (row[column] !== key) continue
        share.sessions += row.sessions
        share.activeSeconds += row.activeSeconds
      }
      return share
    })
    .filter((share) => share.sessions > 0)
}

async function readPartyAnalytics(
  db: D1Database,
  range: PartyAnalyticsRange,
  now: number,
): Promise<PartyAnalyticsResponse> {
  const { since, digits } = windowOf(range, now)
  // Every hour sorts after the empty string, so all time needs no other query.
  const from = since ?? ''
  const read = (sql: string): D1PreparedStatement => db.prepare(sql).bind(from)
  const [games, mixes, packs, trend, first] = await db.batch([
    read(`
      SELECT game_id AS game, ${SUMS}
      FROM party_game_sessions WHERE opened_hour >= ?1
      GROUP BY game_id`),
    read(`
      SELECT locale, content_pack AS contentPack, quiz_mode AS quizMode,
        COUNT(*) AS sessions, SUM(active_seconds) AS activeSeconds
      FROM party_game_sessions WHERE opened_hour >= ?1 AND started = 1
      GROUP BY locale, content_pack, quiz_mode`),
    read(`
      SELECT played.value AS slug, p.title AS title, s.game_id AS game,
        COUNT(*) AS sessions, SUM(s.active_seconds) AS activeSeconds
      FROM party_game_sessions s, json_each(s.pack_slugs) played
      LEFT JOIN party_game_packs p ON p.slug = played.value
      WHERE s.opened_hour >= ?1 AND s.started = 1
      GROUP BY played.value, s.game_id
      ORDER BY sessions DESC, slug LIMIT ${MAX_PACKS}`),
    read(`
      SELECT substr(opened_hour, 1, ${digits}) AS at, game_id AS game,
        SUM(started) AS sessions, SUM(active_seconds) AS activeSeconds
      FROM party_game_sessions WHERE opened_hour >= ?1
      GROUP BY at, game_id`),
    read(`
      SELECT MIN(opened_hour) AS hour
      FROM party_game_sessions WHERE opened_hour >= ?1`),
  ])

  const response: PartyAnalyticsResponse = {
    range,
    since,
    totals: noSums(),
    games: { debate: noSums(), quiz: noSums(), karaoke: noSums() },
    locales: [],
    contentPacks: [],
    quizModes: [],
    packs: packs!.results as PartyAnalyticsPack[],
    trend: [],
  }
  for (const { game, ...sums } of games!.results as GameRow[]) {
    if (!PARTY_ANALYTICS_GAMES.includes(game)) continue
    response.games[game] = sums
    addTo(response.totals, sums)
  }
  const mix = mixes!.results as MixRow[]
  response.locales = sharesOf(mix, 'locale', ['hr', 'en'] as const)
  response.contentPacks = sharesOf(mix, 'contentPack', ['hr', 'en'] as const)
  response.quizModes = sharesOf(mix, 'quizMode', [
    'tactical',
    'classic',
  ] as const)
  const [oldest] = first!.results as { hour: string | null }[]
  response.trend = trendOf(
    trend!.results as TrendRow[],
    since ?? oldest?.hour ?? utcHour(now),
    now,
    digits,
  )
  return response
}

/** True for the one path this module answers; index.ts dispatches on it. */
export function isPartyGameAnalyticsPath(pathname: string): boolean {
  return pathname === ADMIN_GAME_ANALYTICS_PATH
}

export async function handlePartyGameAnalyticsRequest(
  request: Request,
  env: Env,
  url: URL,
  { respond, admin }: PartyGameAnalyticsContext,
): Promise<Response> {
  if (request.method !== 'GET') {
    return respond(
      { error: 'Method not allowed' },
      { status: 405, headers: { ...NO_STORE, Allow: 'GET' } },
    )
  }
  if (!(await admin()).authorized) {
    return respond(
      { error: 'Admin key required' },
      { status: 403, headers: NO_STORE },
    )
  }
  const range = url.searchParams.get('range') ?? DEFAULT_PARTY_ANALYTICS_RANGE
  if (!isPartyAnalyticsRange(range)) {
    return respond(
      { error: 'range must be 24h, 7d, 30d or all' },
      { status: 400, headers: NO_STORE },
    )
  }
  return respond(await readPartyAnalytics(env.DB, range, Date.now()), {
    headers: NO_STORE,
  })
}
