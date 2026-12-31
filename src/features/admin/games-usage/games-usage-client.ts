// ============================================================
// Party games usage client — reads the sums the Usage view shows
// ============================================================
//
// GET /api/admin/game-analytics, asked through the packs' client, so both views
// of the Party Games section sign in, and fail, in the same way.

import { adminAuthHeaders } from '@/lib/admin-api'
import type { PartyAnalyticsRange, PartyAnalyticsResponse, } from '@/lib/party-game-analytics'
import { ADMIN_GAME_ANALYTICS_PATH, isPartyAnalyticsRange, PARTY_ANALYTICS_COUNTERS, PARTY_ANALYTICS_GAMES, } from '@/lib/party-game-analytics'
import type { Fetcher, GamePacksApiResult, } from '../games-packs/games-packs-client'
import { callAdmin, isRecord } from '../games-packs/games-packs-client'

const SUMS = [
  'rooms',
  'roomsPlayed',
  'sessions',
  'completed',
  'activeSeconds',
  'players',
  ...PARTY_ANALYTICS_COUNTERS,
]
const LISTS = ['locales', 'contentPacks', 'quizModes', 'packs', 'trend']

function hasSums(raw: unknown): boolean {
  return isRecord(raw) && SUMS.every((key) => Number.isFinite(raw[key]))
}

/** The answer, or null when it isn't one the view could draw. */
function readUsage(body: unknown): PartyAnalyticsResponse | null {
  if (!isRecord(body) || !isPartyAnalyticsRange(body.range)) return null
  const { games } = body
  if (!isRecord(games) || !hasSums(body.totals)) return null
  if (!PARTY_ANALYTICS_GAMES.every((game) => hasSums(games[game]))) return null
  if (!LISTS.every((key) => Array.isArray(body[key]))) return null
  return body as unknown as PartyAnalyticsResponse
}

export async function fetchGamesUsage(
  adminKey: string,
  range: PartyAnalyticsRange,
  fetcher?: Fetcher,
): Promise<GamePacksApiResult<PartyAnalyticsResponse>> {
  return callAdmin(
    adminKey,
    `${ADMIN_GAME_ANALYTICS_PATH}?range=${range}`,
    { method: 'GET', headers: adminAuthHeaders(adminKey) },
    readUsage,
    fetcher,
  )
}
