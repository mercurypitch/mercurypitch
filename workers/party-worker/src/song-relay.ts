// ============================================================
// Party relay — for a song or a voice whose phone and TV find no direct way
// ============================================================
//
// Cloudflare's relay passes on what the two have encrypted for each other, and
// can't read it. The Jam worker holds the key to it and lends it
// (workers/jam-worker/src/relay-access.ts). Where there is none, as on a home
// network, both keep to the direct way.

import type { PartyEnv } from './env'
import type { PartyState, QueueItem } from './party-core'
import type { IceServer } from './protocol'

/** How long a song may take to come: the largest at 1.3 Mbit/s. */
const SONG_SECONDS = 600
/** Tries over the relay in one party. Our account pays for them. */
const MAX_PER_PARTY = 200
/** And for one song, its voice included: a phone that can't use the relay
 * either would try until there is none left for the others. */
const MAX_PER_SONG = 10

/** The relay for one song, or null when there is none to be had. */
export async function borrowRelay(
  env: PartyEnv,
  party: PartyState,
  song: QueueItem,
  seconds = SONG_SECONDS,
): Promise<IceServer[] | null> {
  if (env.RELAY === undefined) return null
  if ((party.relayed ?? 0) >= MAX_PER_PARTY) return null
  if ((song.relayed ?? 0) >= MAX_PER_SONG) return null
  const count = (by: number): void => {
    party.relayed = (party.relayed ?? 0) + by
    song.relayed = (song.relayed ?? 0) + by
  }
  // From now on, as more may be asked for while this one waits.
  count(1)
  let servers: IceServer[] | null = null
  try {
    // One count for all parties, in each of Cloudflare's locations.
    const { success } = await env.PARTY_RELAY_LIMIT.limit({ key: 'song' })
    if (success) servers = await env.RELAY.lend('party', seconds)
  } catch (error) {
    console.error(`no relay for party ${party.code}: ${String(error)}`)
  }
  if (servers === null) count(-1)
  return servers
}
