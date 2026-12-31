-- 0077_party_game_packs.sql: admin-authored, versioned Party Games content packs
-- for Kviz na Eks and Bez Filtera.
--
-- Packs are authored in MercuryPitch Content Studio (#/admin/games), saved as
-- drafts, and published live without an app redeploy. Every client/worker asks
-- GET /api/games/packs?schemaVersion=N and receives only published packs with
-- schema_version <= N.
--
-- Purely additive: one new table and index; no user PII stored (updated_by holds
-- only the Cloudflare Access admin identity, matching lesson_state).
CREATE TABLE IF NOT EXISTS party_game_packs (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  game_id TEXT NOT NULL CHECK (game_id IN ('quiz', 'debate')),
  locale TEXT NOT NULL DEFAULT 'hr' CHECK (locale IN ('hr', 'en')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  schema_version INTEGER NOT NULL DEFAULT 1 CHECK (schema_version >= 1 AND schema_version <= 99),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
  items_json TEXT NOT NULL DEFAULT '[]',
  published_at TEXT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_party_game_packs_pub
  ON party_game_packs(status, schema_version, game_id, locale, updated_at);
