// ============================================================
// Party song relay — for a song whose phone and TV find no direct way
// ============================================================
//
// Cloudflare's relay passes on what the two have encrypted for each other, and
// can't read it. The Jam worker holds the key to it and lends it
// (workers/jam-worker/src/relay-access.ts). Where there is none, as on a home
// network, songs keep to the direct way.

import type { PartyEnv } from './env'
import type { PartyState } from './party-core'
import type { IceServer } from './protocol'

/** How long one song may take: the largest at 1.3 Mbit/s. */
const LEND_SECONDS = 600
/** Songs over the relay in one party. Our account pays for them. */
const MAX_PER_PARTY = 200

/** The relay for one song, or null when there is none to be had. */
export async function borrowRelay(
  env: PartyEnv,
  party: PartyState,
): Promise<IceServer[] | null> {
  if (env.RELAY === undefined) return null
  if ((party.relayed ?? 0) >= MAX_PER_PARTY) return null
  try {
    // One count for all parties together.
    const { success } = await env.PARTY_RELAY_LIMIT.limit({ key: 'song' })
    const servers = success ? await env.RELAY.lend('party', LEND_SECONDS) : null
    if (servers !== null) party.relayed = (party.relayed ?? 0) + 1
    return servers
  } catch (error) {
    console.error(`no relay for party ${party.code}: ${String(error)}`)
    return null
  }
}
