// ============================================================
// Env — everything the Jam Worker reads
// ============================================================
//
// wrangler.jsonc has the bindings. The rest are secrets. The deploy brings the
// two that belong to the count (.github/workflows/deploy-jam.yml).
// scripts/check-prod-secrets.mjs says which of them production lacks.

import type { JamRoom } from './jam-room'
import type { RelayDesk } from './relay-desk'

export interface Env {
  JAM_ROOM: DurableObjectNamespace<JamRoom>
  RELAY_DESK: DurableObjectNamespace<RelayDesk>
  /** How often one address may ask for the relay. */
  JAM_ICE_LIMIT: RateLimit
  /**
   * Optional comma-separated list of EXTRA origins allowed to connect, beyond
   * the worker's own first-party origin. Only needed if the app is ever served
   * from a different host than the jam worker; normally left unset.
   */
  ALLOWED_ORIGINS?: string
  // Cloudflare's relay (turn.ts).
  TURN_KEY_ID?: string
  TURN_KEY_API_TOKEN?: string
  TURN_ENABLED?: string
  // And how much it has sent (relay-meter.ts).
  RELAY_USAGE_TOKEN?: string
  RELAY_ACCOUNT_ID?: string
}
