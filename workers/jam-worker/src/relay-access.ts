// ============================================================
// Relay access — private RPC entrypoint
// ============================================================
//
// Lends the relay (turn.ts) to another Worker of ours, so its key stays in one
// place. Only a service binding that names this entrypoint reaches it; it is
// on none of the Jam Worker's public HTTP routes. Who gets access, and how
// often, is for the caller to decide.

import { WorkerEntrypoint } from 'cloudflare:workers'
import type { RTCIceServerLike, TurnEnv } from './turn'
import { mintIceServers, TURN_TTL_SECONDS } from './turn'

export class RelayAccess extends WorkerEntrypoint<TurnEnv> {
  /**
   * The ICE servers with the relay among them, or null when there is none to
   * lend. `user` names the product in Cloudflare's usage figures.
   */
  async lend(
    user: string,
    ttlSeconds: number,
  ): Promise<RTCIceServerLike[] | null> {
    const ttl = Math.min(ttlSeconds || TURN_TTL_SECONDS, TURN_TTL_SECONDS)
    const { iceServers, source } = await mintIceServers(this.env, fetch, {
      ttl,
      customIdentifier: user,
    })
    return source === 'turn' ? iceServers : null
  }
}
