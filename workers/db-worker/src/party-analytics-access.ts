// ============================================================
// Party analytics access — private RPC entrypoint for the game rooms
// ============================================================
//
// The one way a session's counts get in. Only a service binding that names
// this entrypoint reaches it (env.dev and env.prod of the games and party
// workers); no HTTP route does, so there is no secret to hold and nothing for
// a stranger to post to.

import { WorkerEntrypoint } from 'cloudflare:workers'
import type { Env } from './auth'
import { recordPartySession } from './party-game-analytics'

export class PartyAnalytics extends WorkerEntrypoint<Env> {
  /** Keeps one session's report. False when it isn't one. */
  async record(report: unknown): Promise<boolean> {
    return recordPartySession(this.env.DB, report, Date.now())
  }
}
