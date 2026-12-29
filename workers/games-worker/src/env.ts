// ============================================================
// Games worker bindings — Cloudflare Worker environment contract
// ============================================================

export interface GamesEnv {
  ASSETS: Fetcher
  GAME_ROOM: DurableObjectNamespace
  GAMES_CREATE_LIMIT: RateLimit
  GAMES_JOIN_LIMIT: RateLimit
  APP_API: string
  GAMES_DEV_FEATURES: string
}
