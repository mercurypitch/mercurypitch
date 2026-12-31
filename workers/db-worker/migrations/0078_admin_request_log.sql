-- 0078_admin_request_log.sql: append-only log of admin endpoint requests,
-- per-check operator alert cooldown state, and purchase ledger lookup index
-- for periodic operational diagnostics.
CREATE TABLE IF NOT EXISTS adminRequestLog (
  id TEXT PRIMARY KEY,
  createdAt TEXT NOT NULL DEFAULT (datetime('now')),
  actorType TEXT NOT NULL,
  actorId TEXT,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  status INTEGER NOT NULL,
  ipPrefix TEXT,
  detail TEXT
);

CREATE INDEX IF NOT EXISTS idx_adminRequestLog_createdAt
  ON adminRequestLog(createdAt DESC);

CREATE INDEX IF NOT EXISTS idx_adminRequestLog_actorType_createdAt
  ON adminRequestLog(actorType, createdAt DESC);

CREATE TABLE IF NOT EXISTS diagnosticsAlertState (
  checkName TEXT PRIMARY KEY,
  lastAlertedAt TEXT NOT NULL,
  lastDetail TEXT
);

CREATE INDEX IF NOT EXISTS idx_creditLedger_reason_createdAt
  ON creditLedger(reason, createdAt);
