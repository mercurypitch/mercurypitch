// ============================================================
// Party worker bindings — what wrangler.jsonc hands the worker
// ============================================================

import type { AnalyticsDesk } from '../../party-shared/src/tell-analytics'
import type { IceServer } from './protocol'

/** The Jam worker's RelayAccess (workers/jam-worker/src/relay-access.ts). */
export interface RelayLender {
  /** The way over Cloudflare's relay for so many seconds, or null when there
   * is none to lend. */
  lend(user: string, ttlSeconds: number): Promise<IceServer[] | null>
}

export interface PartyEnv {
  PARTY_ROOM: DurableObjectNamespace
  ASSETS: Fetcher
  /** New parties from one address. */
  PARTY_CREATE_LIMIT: RateLimit
  /** Code lookups and sockets from one address. */
  PARTY_JOIN_LIMIT: RateLimit
  /** Tries over the relay, from all parties in one of Cloudflare's locations. */
  PARTY_RELAY_LIMIT: RateLimit
  /** For songs and voices that find no direct way. Absent on a home network. */
  RELAY?: RelayLender
  /** Keeps the anonymous counts of what is sung (party-tally.ts). Absent on a
   * home network, where nothing is counted. */
  PARTY_ANALYTICS?: AnalyticsDesk
  /** The app's server, where a signed-in guest's phone asks for the key to
   * their own Drive. Only of use on the app's own address. */
  APP_API: string
  /** The phone app's own origins, where the app may join a party here. */
  APP_ORIGINS: readonly string[]
}
