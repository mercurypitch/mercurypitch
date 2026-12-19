// ============================================================
// Party worker bindings — what wrangler.jsonc hands the worker
// ============================================================

export interface PartyEnv {
  PARTY_ROOM: DurableObjectNamespace
  ASSETS: Fetcher
}
