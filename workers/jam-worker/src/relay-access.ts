// ============================================================
// Relay access — private RPC entrypoint
// ============================================================
//
// Lends the relay (turn.ts) to another Worker of ours, so its key stays in one
// place. Only a service binding that names this entrypoint reaches it; it is
// on none of the Jam Worker's public HTTP routes. Who gets access is for the
// caller to decide. How much there is for all of us is the desk's
// (relay-desk.ts).

import { WorkerEntrypoint } from 'cloudflare:workers'
import type { Env } from './env'
import { borrowRelay } from './relay-desk'
import type { RTCIceServerLike } from './turn'
import { TURN_TTL_SECONDS } from './turn'

export class RelayAccess extends WorkerEntrypoint<Env> {
  /**
   * The ICE servers with the relay among them, or null when there is none to
   * lend. `user` names the product: in Cloudflare's usage figures, and for
   * its share (relay-rules.ts).
   */
  async lend(
    user: string,
    ttlSeconds: number,
  ): Promise<RTCIceServerLike[] | null> {
    const ttl = Math.min(ttlSeconds || TURN_TTL_SECONDS, TURN_TTL_SECONDS)
    return borrowRelay(this.env, user, { seconds: ttl })
  }
}
