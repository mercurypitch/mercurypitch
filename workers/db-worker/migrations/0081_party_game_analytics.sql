-- 0081_party_game_analytics.sql: anonymous counts of what is played in Bez
-- Filtera, Kviz na Eks and Karaoke Party.
--
-- One row is one game session. The rooms send it over a service binding
-- (workers/db-worker/src/party-analytics-access.ts) and the Usage view of
-- #/admin/games reads the sums. The contract is src/lib/party-game-analytics.ts.
--
-- No row says who played or where: no name, room code, token, address, user
-- agent or account. `id` is random and made for the row alone, only so that a
-- report sent twice lands on the same row. `opened_hour` is the UTC hour and
-- the only time kept. `pack_slugs` is a JSON array that names official packs
-- from party_game_packs and nothing a host wrote. With no personal data in it the table has no
-- expiry, and the all-time figures need every row.
--
-- Purely additive: one new table and index.
CREATE TABLE IF NOT EXISTS party_game_sessions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  opened_hour TEXT NOT NULL,
  first_in_room INTEGER NOT NULL DEFAULT 0 CHECK (first_in_room IN (0, 1)),
  started INTEGER NOT NULL DEFAULT 0 CHECK (started IN (0, 1)),
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  active_seconds INTEGER NOT NULL DEFAULT 0 CHECK (active_seconds >= 0),
  peak_players INTEGER NOT NULL DEFAULT 0 CHECK (peak_players >= 0),
  rounds INTEGER NOT NULL DEFAULT 0 CHECK (rounds >= 0),
  matches INTEGER NOT NULL DEFAULT 0 CHECK (matches >= 0),
  questions INTEGER NOT NULL DEFAULT 0 CHECK (questions >= 0),
  songs INTEGER NOT NULL DEFAULT 0 CHECK (songs >= 0),
  locale TEXT NULL,
  content_pack TEXT NULL,
  pack_slugs TEXT NOT NULL DEFAULT '[]',
  quiz_mode TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_party_game_sessions_opened
  ON party_game_sessions(opened_hour, game_id);
