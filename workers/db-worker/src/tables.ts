// ── Cloud Table Registry ─────────────────────────────────────────────
// Allowlist of entities the generic CRUD API may touch, plus per-table
// access rules. Anything not listed here 404s — this is the guard
// against arbitrary table access. The `users` table is intentionally
// absent: it is only reachable through the /api/auth/* routes.
//
// Access levels:
//   'admin'       — seed/config data (challenge/badge/achievement
//                   definitions, feature flags): public reads, writes
//                   require the X-Admin-Key header.
//   'user'        — private per-user rows: auth required, reads and
//                   writes always scoped to the token's userId.
//   'public-user' — leaderboard: public reads, authed writes forced
//                   to the token's userId.
//   'shared'      — shared content: public reads of isPublic rows
//                   (owners also see their private rows), authed
//                   writes forced to the token's userId.
//   'owner'       — userProfiles: row id IS the user id. Public reads,
//                   writes only to your own row.

export type TableAccess = 'admin' | 'user' | 'public-user' | 'shared' | 'owner'

export interface TableDef {
  access: TableAccess
  /** Columns stored as 0/1 that must round-trip as JS booleans. */
  boolCols?: string[]
  /** Columns stored as JSON text that must round-trip as objects. */
  jsonCols?: string[]
  /**
   * Columns only the server may set. Silently stripped from client create
   * and update payloads (stripped, not rejected, so a client echoing back a
   * whole row it previously read never starts failing). The server writes
   * them through its own prepared statements, which bypass the CRUD layer.
   */
  serverCols?: string[]
  /**
   * Generic CRUD may read this table but never write it. Holds the route that
   * does own its writes, which POST/PATCH/DELETE on `/api/<entity>` name in
   * their 405 so the caller is told where to go instead.
   *
   * `serverCols` is the finer tool and the right one when most of a row is
   * the client's to fill in. This is for a table where the *shape* of a write
   * is the rule — `follows`, where a row must come in pairs, must name a real
   * account, and may only reach 'accepted' with the other person's consent.
   * None of that is a per-column question, so none of it can be enforced by
   * stripping columns.
   */
  writeRoute?: string
  /**
   * Writes require a REAL account (password/Google), not merely a token.
   *
   * An anonymous identity is a UUID in one browser's localStorage: clearing
   * site data mints a new one, so nothing published under it can be warned,
   * rate limited across sessions, or traced back to anybody. That is fine
   * for private rows and fine for reads; it is not fine for a listing
   * everyone sees. Nothing else about sharing changes — a share link
   * carries its content in the URL and touches no row here at all.
   */
  requiresAccount?: boolean
  /**
   * For publicly readable per-user tables ('owner'): the only columns a
   * requester other than the row's owner (or an admin) may see. Everything
   * else — friend codes, opt-in state, league placement, streak/practice
   * telemetry — is the owner's business. Absent means the whole row is
   * public, which is only acceptable for non-personal tables.
   */
  publicCols?: string[]
  /**
   * Columns no one but an admin may read, on a table that is otherwise
   * public. The inverse of `publicCols`: name the few things that must not
   * leave, rather than re-listing every harmless column.
   *
   * That direction matters here. `publicCols` fails closed — a column added
   * later is invisible until someone remembers the allowlist — which is right
   * for a profile, where the cost of forgetting is a hidden field. On a config
   * table read by the pricing page, failing closed would instead break the UI
   * for a column that was never secret. `privateCols` fails open on new
   * columns and keeps the named ones out, which matches how these tables grow.
   */
  privateCols?: string[]
  /**
   * Columns a read returns as something other than what is stored: a share's
   * `author` is shown as the poster's current name (share-authors.ts). A
   * filter or a sort on one would answer from the stored value instead, and
   * confirm a name nobody is shown any more, so no one but an admin may.
   */
  shownNotStoredCols?: string[]
  /**
   * The columns that, with `userId`, name one row: a UNIQUE index in the
   * schema says so, and a create that meets an existing row UPDATES it.
   *
   * Every client of these tables writes read-then-create: look for the row,
   * create it when the read found none. Two tabs, two devices, a retried POST
   * or a read that silently came back short all create a second row for the
   * same thing, and from then on the account disagrees with itself about its
   * own setting or progress. With the key in the schema the create is an
   * upsert, so the race and the short read both land on the one row, for
   * every client already installed as well as the next one.
   */
  naturalKey?: string[]
  /**
   * How that upsert merges a column into the row it meets: the SQL after
   * `"column" =`, where `"column"` is the stored value, `excluded."column"`
   * the incoming one, and every expression reads the row as it was before
   * the write. A column with no rule takes the incoming value, so the last
   * write wins, as it does for a PATCH.
   *
   * A table whose row accumulates needs rules, because a create is what a
   * client sends when its read found NO row: the body is a fresh start, and
   * taken whole it would talk the stored row down. Keep every rule
   * idempotent (MAX, MIN, never a sum): a create that upserted leaves no
   * receipt, so the same create can arrive twice.
   */
  upsertMerge?: Readonly<Record<string, string>>
}

/**
 * Restore booleans and JSON columns on rows read from D1.
 *
 * Lives here rather than beside the CRUD handlers because the table registry
 * is what says which columns need it, and more than one route now reads rows
 * straight out of D1 (see grants.ts).
 */
export function fromSql(
  def: TableDef,
  row: Record<string, unknown>,
): Record<string, unknown> {
  for (const col of def.boolCols ?? []) {
    if (col in row) row[col] = !!row[col]
  }
  for (const col of def.jsonCols ?? []) {
    const v = row[col]
    if (typeof v === 'string') {
      try {
        row[col] = JSON.parse(v)
      } catch {
        /* leave as string */
      }
    }
  }
  return row
}

/**
 * Refuse a write that would publish something under no real identity.
 *
 * Anonymous identities are provisioned lazily and hold ordinary tokens, so
 * "authenticated" and "accountable" are different questions — see
 * `requiresAccount` above. Deletes deliberately do not consult this: taking
 * your own post down needs no more standing than putting it up did, and a
 * post made before the rule existed must stay removable.
 */
export function blockedForAnonymous(
  def: TableDef,
  auth: { provider: string } | null,
): boolean {
  return def.requiresAccount === true && auth?.provider === 'anonymous'
}

/**
 * Project a row down to what this reader may see. Tables that declare
 * neither publicCols nor privateCols pass through untouched.
 *
 * An admin sees whole rows — the studio edits these tables. Everyone else
 * gets publicCols applied (unless they own the row) and then privateCols
 * removed. Owning a row does not buy you a privateCol: those are the
 * server's own plumbing, never the subject's data.
 */
export function maskPublicRow<T extends Record<string, unknown>>(
  def: TableDef,
  row: T,
  requesterId: string | null,
  admin: boolean,
): Partial<T> {
  if (admin) return row
  const owner = requesterId !== null && row.id === requesterId
  let visible: Partial<T> = row
  if (def.publicCols !== undefined && !owner) {
    visible = {}
    for (const col of def.publicCols) {
      if (col in row) visible[col as keyof T] = row[col as keyof T]
    }
  }
  if (def.privateCols !== undefined) {
    // Copy before deleting: `visible` may still be the caller's own row,
    // and a mask that mutated its input would strip the column from
    // whatever else holds a reference to it.
    if (visible === (row as Partial<T>)) visible = { ...row }
    for (const col of def.privateCols) delete visible[col as keyof T]
  }
  return visible
}

export const TABLES: Record<string, TableDef> = {
  // currentLeagueId is placement — only the weekly cut moves players between
  // rungs. friendCode is minted by GET /api/friends/code (registered accounts
  // only); accepting it here would let anyone forge or vanity-pick codes.
  userProfiles: {
    access: 'owner',
    boolCols: ['leaderboardOptIn'],
    serverCols: ['currentLeagueId', 'friendCode'],
    // Public identity only. friendCode is a linking credential, opt-in and
    // league placement are consent/derived state, and the streak/practice
    // columns are activity telemetry — none of it belongs in an
    // unauthenticated profile read. Leaderboards expose streaks only for
    // opted-in users through their own aggregated endpoint.
    publicCols: [
      'id',
      'createdAt',
      'updatedAt',
      'displayName',
      'avatarUrl',
      'bio',
      'joinDate',
    ],
  },
  sessionRecords: { access: 'user', jsonCols: ['results'] },
  challengeDefinitions: { access: 'admin', boolCols: ['isActive'] },
  // One row per challenge (0070_natural_keys.sql). A create that meets it
  // merges the way 0070 merged duplicates: a completion never goes back and
  // keeps its first date, and the best score, progress and attempt count
  // never drop. The run's own score and status come from the create, except
  // that a completed row stays 'completed'.
  challengeProgress: {
    access: 'user',
    boolCols: ['completed'],
    naturalKey: ['challengeId'],
    upsertMerge: {
      completed: 'MAX("completed", excluded."completed")',
      completedAt:
        'COALESCE(MIN("completedAt", excluded."completedAt"), "completedAt", excluded."completedAt")',
      bestScore: 'MAX("bestScore", excluded."bestScore")',
      progress: 'MAX("progress", excluded."progress")',
      attempts: 'MAX("attempts", excluded."attempts")',
      status: `CASE WHEN MAX("completed", excluded."completed") = 1 THEN 'completed' ELSE excluded."status" END`,
    },
  },
  badgeDefinitions: { access: 'admin' },
  userBadges: { access: 'user' },
  achievements: { access: 'admin' },
  userAchievements: { access: 'user', boolCols: ['unlocked'] },
  // leaderboardEntries is intentionally NOT exposed: the leaderboard is now
  // server-derived from sessionRecords (see handleLeaderboard), so the table
  // is no longer client-readable or client-writable.
  // `author` is the poster's display name, written and read from the
  // profile by the worker (share-authors.ts), never taken from a client.
  sharedMelodies: {
    access: 'shared',
    boolCols: ['isPublic'],
    jsonCols: ['tags'],
    serverCols: ['author'],
    shownNotStoredCols: ['author'],
    requiresAccount: true,
  },
  sharedSessions: {
    access: 'shared',
    boolCols: ['isPublic'],
    serverCols: ['author'],
    shownNotStoredCols: ['author'],
    requiresAccount: true,
  },
  featureFlags: { access: 'admin', boolCols: ['value'] },
  // One row per key (0070_natural_keys.sql).
  userSettings: { access: 'user', naturalKey: ['key'] },
  // Reads stay generic — your own follow list is an ordinary private list.
  // Writes belong to /api/friends/* (see friends.ts): a follow is half of a
  // mutual agreement, and the generic create could only ever write the half.
  follows: { access: 'user', writeRoute: '/api/friends/*' },
  userSurveyResponses: { access: 'user', jsonCols: ['answersJson'] },
  // A singer's measured voice over time. Private per-user: the twin and the
  // numbers are yours, and nothing here is a leaderboard.
  voiceprints: { access: 'user', jsonCols: ['summary'] },
  // Private per-user history: reads and writes always scoped to the token.
  userActivity: { access: 'user' },
  // The library WITHOUT the audio — see migrations/0025_song_manifests.sql.
  // Titles and sizes so a second device can list what its owner has; the
  // stems themselves never come near this worker.
  // One row per song: the UNIQUE (userId, fileHash) index is 0025's own.
  songManifests: {
    access: 'user',
    boolCols: ['hasLyrics'],
    naturalKey: ['fileHash'],
  },
  // Private per-user custom Party Games collections (Kviz na Eks & Bez Filtera).
  // Strictly scoped to the owning account; items hold validated question/prompt
  // JSON arrays (0076_party_collections.sql).
  partyCollections: { access: 'user', jsonCols: ['items'] },
  // Pricing config: public reads (the pricing page), writes require the
  // X-Admin-Key — so prices/tiers are editable without a deploy. The credit
  // ledger, entitlements, and billing events are deliberately NOT here: only
  // the server (billing webhook) may write them. See src/billing.ts.
  //
  // stripePriceId stays behind the admin key. Amounts are meant to be seen —
  // they are the pricing page — but the price id is our live Stripe
  // configuration, and `mapPricingPlans` already withholds it from
  // /api/billing/pricing in favour of a `purchasable` flag. Serving it here
  // undid that. Nothing client-side wants it: checkout posts a planId and the
  // worker looks the price up itself, so this is invisible to the app.
  pricingPlans: {
    access: 'admin',
    boolCols: ['active'],
    privateCols: ['stripePriceId'],
  },
  // Leaderboard rules: public reads so the client can show the same
  // thresholds it will be judged by; writes require the X-Admin-Key, so
  // sources and thresholds are tunable without a deploy.
  leaderboardConfig: { access: 'admin', boolCols: ['requireOptIn'] },
  // League rung config + tunable point weights: public reads (client renders
  // the ladder + trophies), writes require the X-Admin-Key — so names,
  // promote/relegate counts, trophy art, and point weights are editable
  // without a deploy. leagueCohorts / leagueMembership / leaguePointEvents are
  // deliberately NOT here: only the server (points award + weekly cut) writes
  // them, exactly like leaderboardEntries. See migrations/0005_leagues.sql.
  leagues: { access: 'admin', boolCols: ['isMystery'] },
  leaguePointsConfig: { access: 'admin' },
  // Campaign config: public reads, writes require the X-Admin-Key. `code` is
  // the whole credential (POST /api/billing/promo/redeem asks a verified
  // account for nothing else), so serving it would hand out every campaign,
  // advertised or not. Like every private column it cannot be filtered or
  // sorted on either, so the generic reader will not confirm a guess. `id` is
  // still listed to everyone, so it must never spell the code out.
  //
  // Windows, switches and caps are edited here without a deploy, and
  // `featured` picks the code the app offers (0054_promo_launch_featured.sql).
  // `redemptionCount` is the counter the cap is enforced against; only a
  // redemption moves it, so no write here may reset it.
  promoCodes: {
    access: 'admin',
    boolCols: ['active', 'featured'],
    serverCols: ['redemptionCount'],
    privateCols: ['code'],
  },
}
