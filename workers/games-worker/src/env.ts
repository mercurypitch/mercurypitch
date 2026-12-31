// ============================================================
// Games worker bindings — Cloudflare Worker environment contract
// ============================================================

import type { AnalyticsDesk } from '../../party-shared/src/tell-analytics'

export interface GamesEnv {
  ASSETS: Fetcher
  GAME_ROOM: DurableObjectNamespace
  GAMES_CREATE_LIMIT: RateLimit
  GAMES_JOIN_LIMIT: RateLimit
  APP_API: string
  GAMES_DEV_FEATURES: string
  /** Keeps the anonymous counts of what is played (room-tally.ts). Absent on a
   * home network, where nothing is counted. */
  PARTY_ANALYTICS?: AnalyticsDesk
}
