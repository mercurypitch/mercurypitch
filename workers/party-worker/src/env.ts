// ============================================================
// Party worker bindings — what wrangler.jsonc hands the worker
// ============================================================

export interface PartyEnv {
  PARTY_ROOM: DurableObjectNamespace
  ASSETS: Fetcher
  /** New parties from one address. */
  PARTY_CREATE_LIMIT: RateLimit
  /** Code lookups and sockets from one address. */
  PARTY_JOIN_LIMIT: RateLimit
  /** The app's server, where a signed-in guest's phone asks for the key to
   * their own Drive. Only of use on the app's own address. */
  APP_API: string
}
