-- 0076_party_collections.sql: private per-user custom collections for Party Games
-- (Kviz na Eks & Bez Filtera). Synced via generic CRUD /api/partyCollections
-- (`access: 'user'`), strictly scoped to the owner's account, and erased on
-- account deletion (`USER_OWNED_TABLES` in auth.ts).
CREATE TABLE IF NOT EXISTS partyCollections (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  gameId TEXT NOT NULL CHECK (gameId IN ('quiz', 'debate')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT 'hr' CHECK (locale IN ('hr', 'en')),
  items TEXT NOT NULL DEFAULT '[]',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_party_collections_user
  ON partyCollections(userId, gameId, updatedAt);
