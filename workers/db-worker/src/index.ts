// ── MercuryPitch DB Worker ───────────────────────────────────────────
// Generic CRUD REST API over Cloudflare D1, matching the contract of
// the frontend ServerAdapter (src/db/adapters/server-adapter.ts):
//
//   GET    /api/:entity            — findAll (where[k], orderBy, orderDir, limit, offset)
//   GET    /api/:entity/count      — count (where[k])
//   GET    /api/:entity/:id        — findById
//   POST   /api/:entity            — create
//   PATCH  /api/:entity/:id        — update
//   DELETE /api/:entity/:id        — delete
//
// Plus auth routes (see auth.ts): /api/auth/{anonymous,register,login,google,me}
//
// Entities are validated against the TABLES allowlist; per-table access
// rules force userId scoping from the JWT, never from the request body.

import { APP_VERSION_HEADER } from '../../../src/lib/app-version'
import { isRestrictedCountry } from '../../../src/lib/consent-regions'
import { FUNNEL_EVENT_NAMES, LESSON_CLIENT_ID, } from '../../../src/lib/funnel-event-catalog'
import type { AdminResolution } from './access'
import { accessConfigured, resolveAdminWithIdentity } from './access'
import { handleAccountNoticeRoute } from './account-notices'
import { handleConfirmReminderRoute } from './confirm-reminders'
import type { AuthUser, Env } from './auth'
import { checkRateLimit, getAuth, handleAuth, ipRateLimitKey, rateLimitSubject, timingSafeEqual, TOKEN_TTL_SECONDS, } from './auth'
import { sweepExpiredSessions } from './auth-sessions'
import { appFloorAnswer } from './app-floor'
import { APPLE_NOTIFICATIONS_PATH, handleAppleRoute } from './apple-routes'
import { handleEmailPreview } from './email-preview'
import { handleNewsletterRoute } from './newsletter'
import { handlePracticeMailRoute, PRACTICE_MAIL_STOP_PATH, } from './practice-mails'
import { runPracticeMails } from './practice-mails-job'
import { handlePasskeyRoute } from './passkey-routes'
import { handleTwofaRoute } from './twofa-routes'
import { handleBilling, reconcileBilling, refreshPriceList } from './billing'
import { isPriceListPath, PRICE_LIST_ROBOTS_TXT } from './price-list'
import { handleBlocks, hiddenSingers, shareVisible, visibleShareSql, withoutHidden, } from './blocks'
import type { DemoSongRow } from './demo-song'
import { DEMO_SONG_FIELDS, demoSongValues, nextLyricsRevision, normalizeDemoSlug, publicDemoSong, } from './demo-song'
import { DIAGNOSTICS_SWEEP_CRON, handleDiagnosticsSweepAdmin, runDiagnosticsSweep, } from './diagnostics-sweep'
import { sweepFreeSongEmails } from './free-song-email'
import { retentionConfig, sweepFunnelRetention } from './funnel-retention'
import { handleFriendAccept, handleFriendCode, handleFriendRedeem, handleFriendRemove, handleFriendRequest, handleFriendRequests, } from './friends'
import { handleAchievementBulk, handleBadgeBulk, handleGrantContext, } from './grants'
import { handleGuidedExerciseRequest } from './guided-exercises'
import { handleExperimentalFeatureRequest, isExperimentalFeaturePath, } from './experimental-feature-routes'
import { handlePartyGameAnalyticsRequest, isPartyGameAnalyticsPath, } from './party-game-analytics'
import { handlePartyGamePacksRequest, isPartyGamePacksPath, } from './party-game-packs-routes'
import { handleLessonStateRequest, isLessonStatePath, } from './lesson-state-routes'
import { awardForSessionRecord, awardStreakBonuses, getLeagueMe, runWeeklyLeagueCut, } from './league'
import { cleanMirrorMetrics, lessonEventInBounds } from './mirror-metrics'
import { AccountSuspendedError, accountSuspendedResponse, handleUserSuspension, } from './moderation'
import { decodePathSegment, MalformedPathSegmentError } from './path-segment'
import { getPerksForUser } from './perks'
import { handleReportDigestAdmin, REPORT_DIGEST_CRON, runReportDigest, } from './report-digest'
import { reportUnheardPeriods } from './revenuecat-check'
import { handleModerationAdmin, handleReport } from './reports'
import { handlePremiumBackgroundAdminRequest } from './premium-background-admin'
import { handlePremiumBackgroundRequest } from './premium-backgrounds'
import { handleScoreVisibility } from './score-visibility'
import { AUTHORED_TABLES, authorFor, withProfileAuthors } from './share-authors'
import { resolveSupporterFeatureAccess } from './supporter-feature-access'
import type { TableDef } from './tables'
import { blockedForAnonymous, fromSql, maskPublicRow, TABLES } from './tables'
import { ManagedTestAccountInactiveError, managedTestAccountErrorResponse, } from './testing-account-state'
import { handleTestingAccountRequest } from './testing-accounts'
import { validateWrite } from './validation'
import type { StoredPodiumPlace } from './weekly-board'
import { boardTop, withholdNames } from './weekly-board'
import { sweepWithdrawals } from './withdrawal'
import { carriesAdminHeaderOrCookie, recordAdminRequest, } from './worker-diagnostics'

/** Bound by the games and party workers (`services` in their wrangler.jsonc). */
export { PartyAnalytics } from './party-analytics-access'

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods':
    'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
  // Spec quirk: a `*` wildcard does NOT cover the Authorization header
  // (Firefox already warns it will block it) — list everything we use.
  //
  // APP_VERSION_HEADER goes with every request a native build makes
  // (app-floor.ts). Once such a build is on a phone, the name can never leave
  // this list, and the prod worker can never be rolled back to a version from
  // before it: every request from that build would fail its preflight, and
  // the app would look offline. app-version-cors.test.ts pins it.
  'Access-Control-Allow-Headers': `Authorization, Content-Type, If-Match, If-None-Match, Range, X-Admin-Key, ${APP_VERSION_HEADER}, X-Jam-Background-Capability, X-Jam-Room-Id, X-Testing-Provision-Key`,
  'Access-Control-Expose-Headers':
    'Accept-Ranges, Content-Length, Content-Range, ETag, Retry-After',
}

/**
 * The preflight's answer: CORS, and how long a browser may keep it. Every
 * request from a native build carries APP_VERSION_HEADER, so every one is
 * preflighted, and without a max-age the Fetch standard keeps the answer
 * 5 s. The cache is per URL, so this spares repeats of one URL, not a first
 * request to another. 600 s is WebKit's own cap (the iOS WebView), and
 * inside Chromium's 7200 s and Firefox's 86400 s.
 */
const PREFLIGHT_HEADERS: Record<string, string> = {
  ...CORS,
  'Access-Control-Max-Age': '600',
}

/**
 * Browser-origin allowlist (see Env.ALLOWED_ORIGINS). Requests without an
 * Origin header always pass — that covers curl/scripts, service-to-service
 * calls (billing X-Service-Key), Stripe webhooks, and top-level navigations
 * (Google OAuth callback). Browsers always attach Origin to cross-origin
 * fetch/XHR/sendBeacon, so a locally served build can never reach a
 * deployed environment that doesn't list localhost.
 *
 * Rule syntax (comma-separated):
 *   - an exact origin       → matches that origin verbatim
 *   - `localhost`           → matches http(s)://localhost | 127.0.0.1 (any port)
 *   - a `*.suffix` wildcard → matches any origin whose HOSTNAME ends with
 *     `.suffix`. Used on DEV to allow per-PR versioned preview Workers
 *     (`<version>-mercurypitch-preview.<subdomain>.workers.dev`), whose
 *     hostnames aren't known ahead of time. Never used on prod.
 */
function originAllowed(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin')
  if (origin === null) return true
  // Apple's server-to-server notification endpoint is exempt, explicitly.
  // Apple's servers send no Origin today, so the line above already lets them
  // through — but "already passes for a reason nobody wrote down" is how a
  // later tightening of that rule silently breaks account deletion at Apple.
  // Nothing is granted here that the payload signature does not re-prove.
  const url = new URL(request.url)
  const { pathname } = url
  if (pathname === APPLE_NOTIFICATIONS_PATH) return true
  // The email confirmation page is served directly by this worker and posts
  // back to its own origin (or `Origin: null` under strict browser referrer
  // overrides) with a single-use token before redirecting to the app.
  if (
    pathname === '/api/auth/verify-email' &&
    (origin === url.origin || (request.method === 'POST' && origin === 'null'))
  ) {
    return true
  }
  // The page behind a practice mail's stop link asks, and its button posts back
  // to this worker, so a browser names the API's own origin. A mail program's
  // stop button may name any other, or none. The signed token in the address is
  // all that counts there, and all it can do is stop the mails.
  if (pathname === PRACTICE_MAIL_STOP_PATH) return true
  // The price list is a public file, for any site to read: no account, no
  // cookie, and nothing in it but the prices. Reading only.
  if (['GET', 'HEAD'].includes(request.method) && isPriceListPath(pathname)) {
    return true
  }
  const allowed = env.ALLOWED_ORIGINS
  if (allowed === undefined || allowed === '') return true

  let host: string | null = null
  try {
    host = new URL(origin).hostname
  } catch {
    host = null
  }

  return allowed.split(',').some((entry) => {
    const rule = entry.trim()
    if (rule === '') return false
    if (rule === origin) return true
    if (rule === 'localhost') {
      return host === 'localhost' || host === '127.0.0.1'
    }
    // `*.workers.dev` → suffix-match the hostname (e.g. per-PR preview URLs).
    if (rule.startsWith('*.')) {
      const suffix = rule.slice(1) // ".workers.dev"
      return host !== null && host.endsWith(suffix)
    }
    return false
  })
}

function respond(body: object | null, init?: ResponseInit): Response {
  const headers = {
    ...CORS,
    'Cache-Control': 'private, max-age=0, must-revalidate',
    ...(init?.headers as Record<string, string>),
  }
  const status = init?.status ?? 200
  if (body === null) return new Response(null, { ...init, headers, status })
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...headers },
    status,
  })
}

function respondNoStore(body: object | null, init?: ResponseInit): Response {
  return respond(body, {
    ...init,
    headers: {
      ...(init?.headers as Record<string, string>),
      'Cache-Control': 'private, no-store',
    },
  })
}

/** The 429 every rate-limited route returns, written once. */
function rateLimited(rl: { retryAfter?: number }): Response {
  const after = rl.retryAfter ?? 60
  return respond(
    { error: `Too many requests. Retry after ${after} seconds.` },
    { status: 429, headers: { 'Retry-After': String(after) } },
  )
}

/**
 * Ceiling on a generic CRUD write body.
 *
 * The request-count limiter bounds how OFTEN a caller writes but says nothing
 * about how BIG each write is, so 120 requests a minute could still be
 * hundreds of megabytes parsed into a Worker's memory and pushed at D1. The
 * largest legitimate payload here is a session's per-note `results` array —
 * tens of KB for a long song — so 256 KiB leaves an order of magnitude of
 * headroom while making the unbounded case impossible.
 */
const MAX_WRITE_BYTES = 256 * 1024

/**
 * Parse a CRUD write body with that ceiling enforced BEFORE the bytes are
 * buffered as JSON. Content-Length is checked first because it lets an
 * oversized request be refused without reading it at all; the actual byte
 * length is checked too, since chunked and HTTP/2 requests may omit the
 * header. Returns a Response to send on failure, or the parsed row.
 */
async function readWriteBody(
  request: Request,
): Promise<{ body: Row } | { error: Response }> {
  const declared = Number(request.headers.get('Content-Length') ?? '0')
  if (declared > MAX_WRITE_BYTES) {
    return { error: respond({ error: 'Payload too large' }, { status: 413 }) }
  }
  let raw: string
  try {
    raw = await request.text()
  } catch {
    return { error: respond({ error: 'Invalid JSON body' }, { status: 400 }) }
  }
  if (raw.length > MAX_WRITE_BYTES) {
    return { error: respond({ error: 'Payload too large' }, { status: 413 }) }
  }
  try {
    const body: unknown = JSON.parse(raw)
    // A row is an object. `null`, a string or an array reached the handlers
    // as a `Row` and threw a TypeError there, which answered 500.
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return {
        error: respond(
          { error: 'Body must be a JSON object' },
          { status: 400 },
        ),
      }
    }
    return { body: body as Row }
  } catch {
    return { error: respond({ error: 'Invalid JSON body' }, { status: 400 }) }
  }
}

// ── Value & identifier handling ──────────────────────────────────────

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/

type SqlValue = string | number | null

/** Coerce query-string values to SQLite-comparable types. */
function coerceQueryValue(v: string): SqlValue {
  if (v === 'true') return 1
  if (v === 'false') return 0
  if (v === 'null') return null
  if (/^-?\d+(\.\d+)?$/.test(v) && v.length < 16) return Number(v)
  return v
}

/** Convert a JSON body value to what D1 can bind. */
function toSql(v: unknown): SqlValue {
  if (v === undefined || v === null) return null
  if (typeof v === 'boolean') return v ? 1 : 0
  if (typeof v === 'number' || typeof v === 'string') return v
  return JSON.stringify(v)
}

type Row = Record<string, unknown>

// ── Query parsing ────────────────────────────────────────────────────

interface ListQuery {
  filters: Array<[string, SqlValue]>
  orderBy?: string
  orderDir: 'ASC' | 'DESC'
  limit: number
  offset?: number
}

/** Rows returned when no explicit limit is given — a missing `limit`
 *  must never mean "the whole table" (public tables, anonymous reads). */
const DEFAULT_LIST_LIMIT = 100
/** Hard ceiling for explicit limits, and the default for a read of the
 *  caller's own rows: see `listLimitDefault`. */
const MAX_LIST_LIMIT = 1000

/**
 * How many rows a read with no `limit` gets.
 *
 * A private table's rows are only ever the caller's own, so "the whole
 * table" is not on the table there, and a short page is the bug instead:
 * the client's sync code reads "all my rows" with no limit, and at 100 it
 * re-created a song it already had (the UNIQUE index refused, and the whole
 * library publish stopped) and applied only 100 settings. The client now
 * pages; this keeps every build already installed whole up to the ceiling.
 */
function listLimitDefault(def: TableDef): number {
  return def.access === 'user' ? MAX_LIST_LIMIT : DEFAULT_LIST_LIMIT
}

/**
 * A page offset: absent, or a whole number of rows. Anything else is null,
 * which refuses the query: bound as it was, `Number('abc')` put NaN into
 * `OFFSET ?` and the database answered 500, and a negative offset was read
 * as 0, so a client paging on a bad cursor read page one forever.
 */
function parseOffset(raw: string | null): number | undefined | null {
  if (raw === null || raw === '') return undefined
  const offset = Number(raw)
  return Number.isInteger(offset) && offset >= 0 ? offset : null
}

function parseListQuery(url: URL, defaultLimit: number): ListQuery | null {
  const filters: Array<[string, SqlValue]> = []
  for (const [k, v] of url.searchParams) {
    const m = k.match(/^where\[(\w+)\]$/)
    if (m) {
      if (!IDENT.test(m[1])) return null
      filters.push([m[1], coerceQueryValue(v)])
    }
  }
  const orderBy = url.searchParams.get('orderBy') ?? undefined
  if (orderBy !== undefined && !IDENT.test(orderBy)) return null
  const limitRaw = url.searchParams.get('limit')
  const offset = parseOffset(url.searchParams.get('offset'))
  if (offset === null) return null
  const requested = limitRaw ? Number(limitRaw) : NaN
  const limit =
    Number.isFinite(requested) && requested > 0
      ? Math.min(requested, MAX_LIST_LIMIT)
      : defaultLimit
  return {
    filters,
    orderBy,
    orderDir: url.searchParams.get('orderDir') === 'desc' ? 'DESC' : 'ASC',
    limit,
    offset,
  }
}

// ── Access control helpers ───────────────────────────────────────────

function hasAdminKey(request: Request, env: Env): boolean {
  const key = request.headers.get('X-Admin-Key')
  return !!key && !!env.ADMIN_KEY && timingSafeEqual(key, env.ADMIN_KEY)
}

/**
 * Who may write admin-owned rows. The policy itself lives in
 * `resolveAdmin` (access.ts), which is where the two-stage Access
 * rollout is explained and tested.
 *
 * Async because verification fetches (and caches) the team's signing
 * keys. Every caller is already in an async handler.
 */
type AdminCheckMode = 'admin' | 'public' | 'session'

interface AdminCheckTrace {
  resolution: AdminResolution
  keyMatches: boolean
  mode: AdminCheckMode
}

const adminTraceMap = new WeakMap<Request, AdminCheckTrace>()

function upgradeAdminMode(
  current: AdminCheckMode,
  next: AdminCheckMode,
): AdminCheckMode {
  if (current === 'session' || next === 'session') return 'session'
  if (current === 'admin' || next === 'admin') return 'admin'
  return 'public'
}

/**
 * Resolve admin status once per request and record its trace so `fetch()`
 * can write `adminRequestLog` after the handler returns with the real HTTP
 * status code.
 */
async function resolveTrackedAdmin(
  request: Request,
  env: Env,
  mode: AdminCheckMode = 'admin',
): Promise<AdminResolution> {
  const cached = adminTraceMap.get(request)
  if (cached !== undefined) {
    cached.mode = upgradeAdminMode(cached.mode, mode)
    return cached.resolution
  }
  const keyMatches = hasAdminKey(request, env)
  const resolution = await resolveAdminWithIdentity(request, env, keyMatches)
  adminTraceMap.set(request, { resolution, keyMatches, mode })
  return resolution
}

function shouldRecordAdminTrace(
  request: Request,
  trace: AdminCheckTrace,
  configured: boolean,
  status: number,
): boolean {
  const hasCreds = carriesAdminHeaderOrCookie(request)
  if (!trace.resolution.authorized) {
    if (trace.mode === 'session') return hasCreds
    if (trace.mode === 'admin') {
      return hasCreds || status === 401 || status === 403
    }
    return hasCreds
  }
  if (trace.resolution.accessIdentity === null && configured) return true
  const method = request.method.toUpperCase()
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    return true
  }
  return trace.mode === 'session' || trace.mode === 'admin' || hasCreds
}

async function finalizeAdminDiagnostics(
  request: Request,
  env: Env,
  status: number,
): Promise<void> {
  const trace = adminTraceMap.get(request)
  if (trace === undefined) return
  adminTraceMap.delete(request)

  const configured = accessConfigured(env)
  if (!shouldRecordAdminTrace(request, trace, configured, status)) return

  const strict = configured && (env.ACCESS_STRICT ?? '') === '1'
  await recordAdminRequest(env, {
    request,
    authorized: trace.resolution.authorized,
    accessIdentity: trace.resolution.accessIdentity,
    accessIsConfigured: configured,
    strictKeyRejected:
      !trace.resolution.authorized && strict && trace.keyMatches,
    status,
    checkRateLimit,
  })
}

async function handleAdminSession(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'GET') {
    return respondNoStore({ error: 'Method not allowed' }, { status: 405 })
  }
  const resolution = await resolveTrackedAdmin(request, env, 'session')
  const configured = accessConfigured(env)
  const strict = configured && (env.ACCESS_STRICT ?? '') === '1'
  if (!resolution.authorized) {
    return respondNoStore(
      {
        authorized: false,
        error: 'Admin authentication required',
        accessConfigured: configured,
        accessStrict: strict,
      },
      { status: 403 },
    )
  }
  return respondNoStore({
    authorized: true,
    mode: resolution.accessIdentity !== null ? 'access' : 'key',
    identity: resolution.accessIdentity,
    accessConfigured: configured,
    accessStrict: strict,
  })
}

async function isAdmin(
  request: Request,
  env: Env,
  adminOnly = false,
): Promise<boolean> {
  return (
    await resolveTrackedAdmin(request, env, adminOnly ? 'admin' : 'public')
  ).authorized
}

/**
 * Apply read scoping for list/count. Returns extra SQL or an error
 * response. Mutates q.filters for 'user' tables.
 */
function scopeRead(
  entity: string,
  def: TableDef,
  q: ListQuery,
  auth: AuthUser | null,
  admin: boolean,
): { clause?: string; binds?: SqlValue[] } | Response {
  switch (def.access) {
    case 'user': {
      if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
      q.filters = q.filters.filter(([col]) => col !== 'userId')
      q.filters.push(['userId', auth.userId])
      return {}
    }
    case 'shared': {
      // Somebody else's share shows while it is public, its owner is not
      // suspended, and no block stands between the two of them (blocks.ts).
      // Your own always shows to you.
      const visible = visibleShareSql(entity, auth?.userId ?? null)
      if (auth)
        return {
          clause: `("userId" = ? OR ("isPublic" = 1 AND ${visible.clause}))`,
          binds: [auth.userId, ...visible.binds],
        }
      return {
        clause: `("isPublic" = 1 AND ${visible.clause})`,
        binds: visible.binds,
      }
    }
    case 'owner': {
      // A profile is public BY ID (handleGetById masks it to public columns),
      // which is how a community card is shown. A LIST is different: it is a
      // directory of every account, and federated sign-up seeds a person's
      // real name and photo into these columns — so a listful would hand an
      // unauthenticated caller every user's real identity, including people
      // who never joined any public surface. The studio (admin) lists freely;
      // everyone else may list only their own row, and an anonymous caller
      // not at all.
      if (admin) return {}
      if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
      q.filters = q.filters.filter(([col]) => col !== 'id')
      q.filters.push(['id', auth.userId])
      return {}
    }
    default:
      return {} // admin / public-user: public reads
  }
}

/** What a singer without an account is told when they try to publish. */
const ACCOUNT_REQUIRED =
  'Create an account to post to the Community — sharing a link works without one'

/** Check whether an existing row may be written by this requester. */
function canWriteRow(
  def: TableDef,
  row: Row,
  auth: AuthUser | null,
  admin: boolean,
): boolean {
  switch (def.access) {
    case 'admin':
      return admin
    case 'owner':
      return !!auth && row.id === auth.userId
    default:
      return !!auth && row.userId === auth.userId
  }
}

/**
 * The first column in `columns` this requester may not read, or null.
 *
 * Two policies, one question. `privateCols` names the few columns that must
 * not leave an otherwise-public table; `publicCols` names the only ones that
 * may, on a table where everything else is the subject's own business.
 * Filtering or ordering by any of them turns the mask into a query oracle:
 * `?where[id]=<victim>&where[leaderboardOptIn]=1` answers a consent question
 * the response was projected to hide, and `?where[friendCode]=<candidate>` is
 * a membership test against a linking credential.
 *
 * `access: 'user'` is exempt on purpose, and it has to be said out loud rather
 * than left to the fact that no such table declares publicCols today: those
 * reads are pinned to the caller's own rows by `scopeRead`, so a filter there
 * can only reveal something about the caller. Without this clause, the day one
 * of them gains a publicCols list is the day people stop being able to search
 * their own history.
 *
 * Admins see whole rows, so nothing is hidden from them to probe.
 */
function hiddenReadColumn(
  def: TableDef,
  admin: boolean,
  columns: readonly string[],
): string | null {
  if (admin || def.access === 'user') return null
  for (const col of columns) {
    if (def.privateCols?.includes(col) === true) return col
    if (def.shownNotStoredCols?.includes(col) === true) return col
    if (def.publicCols !== undefined && !def.publicCols.includes(col)) {
      return col
    }
  }
  return null
}

/** Columns per table, exactly as the schema spells them. Per isolate. */
const columnCache = new Map<string, ReadonlySet<string>>()

async function tableColumns(
  entity: string,
  env: Env,
  fresh = false,
): Promise<ReadonlySet<string>> {
  const cached = fresh ? undefined : columnCache.get(entity)
  if (cached !== undefined) return cached
  const { results } = await env.DB.prepare(
    `PRAGMA table_info("${entity}")`,
  ).all<{ name: string }>()
  const columns = new Set((results ?? []).map((r) => r.name))
  if (columns.size > 0) columnCache.set(entity, columns)
  return columns
}

/**
 * The first of `names` that is not EXACTLY a column of `entity`, or null.
 *
 * SQLite resolves identifiers without regard to case, so `"UserId"` in an
 * INSERT writes `userId` and `where[Code]` filters on `code`. Every per-column
 * rule in this file matches the exact spelling instead: `delete body.userId`,
 * the `serverCols` strip, `validateWrite`, `clampStreakHighWater` and
 * `hiddenReadColumn`. A key that differs only in case slipped past all of
 * them, which let any signed-in caller write rows into another user's account,
 * forge scores, pick their own league and friend code, and confirm guesses of
 * a promo code. Requiring the exact name is what makes those rules mean what
 * they say. It refuses nothing a real client sends: a key that names no
 * column at all already failed in SQL.
 *
 * Read from the schema, so a migration that adds a column needs no change
 * here; the cache is re-read once before a name is refused, for an isolate
 * that outlived such a migration.
 */
async function unknownColumn(
  entity: string,
  env: Env,
  names: readonly string[],
): Promise<string | null> {
  if (names.length === 0) return null
  let columns = await tableColumns(entity, env)
  if (names.every((name) => columns.has(name))) return null
  columns = await tableColumns(entity, env, true)
  return names.find((name) => !columns.has(name)) ?? null
}

/** Reject schema and privacy query oracles before building any read SQL. */
async function validateReadColumns(
  entity: string,
  def: TableDef,
  q: ListQuery,
  env: Env,
  admin: boolean,
): Promise<Response | null> {
  // Before the hidden-column check, which matches exact names: `where[Code]`
  // would otherwise reach SQL as a filter on `code`. A column that does not
  // exist at all used to reach SQL too, and answered 500.
  const unknown = await unknownColumn(entity, env, [
    ...q.filters.map(([col]) => col),
    ...(q.orderBy === undefined ? [] : [q.orderBy]),
  ])
  if (unknown !== null) {
    return respond({ error: `Unknown column "${unknown}"` }, { status: 400 })
  }

  // A filter is a read, and so is a sort. `maskPublicRow` keeps hidden columns
  // out of the response, but nothing stopped a caller filtering or ordering ON
  // one — and a filter that changes whether a row comes back answers the same
  // question the mask refused, one bit at a time. An `orderBy` is the same
  // oracle with a binary search attached: paginate a sort on a hidden column
  // and you recover its value without ever reading it.
  //
  // Rejecting rather than ignoring. Silently dropping a filter would widen the
  // result set and still look like the query succeeded, which is worse than an
  // error — the caller acts on rows it did not ask for.
  //
  // Asked twice so the refusal names what the caller actually did: a client
  // debugging `Cannot filter on "currentStreak"` against a request carrying no
  // filter at all has been sent looking in the wrong place.
  const hiddenFilter = hiddenReadColumn(
    def,
    admin,
    q.filters.map(([col]) => col),
  )
  if (hiddenFilter !== null) {
    return respond(
      { error: `Cannot filter on "${hiddenFilter}"` },
      { status: 400 },
    )
  }
  const hiddenSort =
    q.orderBy === undefined ? null : hiddenReadColumn(def, admin, [q.orderBy])
  if (hiddenSort !== null) {
    return respond({ error: `Cannot sort by "${hiddenSort}"` }, { status: 400 })
  }

  return null
}

// ── CRUD handlers ────────────────────────────────────────────────────

async function handleList(
  entity: string,
  def: TableDef,
  url: URL,
  auth: AuthUser | null,
  env: Env,
  countOnly: boolean,
  admin = false,
): Promise<Response> {
  const q = parseListQuery(url, listLimitDefault(def))
  if (!q) return respond({ error: 'Invalid query' }, { status: 400 })

  const scope = scopeRead(entity, def, q, auth, admin)
  if (scope instanceof Response) return scope

  const columnError = await validateReadColumns(entity, def, q, env, admin)
  if (columnError !== null) return columnError

  const clauses: string[] = []
  const binds: SqlValue[] = []
  if (scope.clause) {
    clauses.push(scope.clause)
    binds.push(...(scope.binds ?? []))
  }
  for (const [col, val] of q.filters) {
    if (val === null) {
      clauses.push(`"${col}" IS NULL`)
    } else {
      clauses.push(`"${col}" = ?`)
      binds.push(val)
    }
  }
  const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : ''

  if (countOnly) {
    const result = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM "${entity}"${where}`,
    )
      .bind(...binds)
      .first<{ count: number }>()
    return respond({ count: result?.count ?? 0 })
  }

  // `rowid` last, always. Paging by offset needs an order that is total, or
  // a row can repeat on one page and vanish from the next; rowid is the
  // order an unsorted read already came back in, so nothing reorders.
  let sql = `SELECT * FROM "${entity}"${where} ORDER BY `
  sql += q.orderBy ? `"${q.orderBy}" ${q.orderDir}, rowid` : 'rowid'
  sql += ' LIMIT ?'
  binds.push(q.limit)
  if (q.offset !== undefined) {
    sql += ' OFFSET ?'
    binds.push(q.offset)
  }

  const { results } = await env.DB.prepare(sql)
    .bind(...binds)
    .all<Row>()
  if (AUTHORED_TABLES.has(entity)) await withProfileAuthors(env.DB, results)
  return respond(
    results.map((r) =>
      maskPublicRow(def, fromSql(def, r), auth?.userId ?? null, admin),
    ) as unknown as object,
  )
}

async function fetchRow(
  entity: string,
  id: string,
  env: Env,
): Promise<Row | null> {
  return env.DB.prepare(`SELECT * FROM "${entity}" WHERE id = ?`)
    .bind(id)
    .first<Row>()
}

async function handleGetById(
  entity: string,
  def: TableDef,
  id: string,
  auth: AuthUser | null,
  env: Env,
  admin = false,
): Promise<Response> {
  const row = await fetchRow(entity, id, env)
  if (!row) return respond({ error: 'Not found' }, { status: 404 })

  if (def.access === 'user' && (!auth || row.userId !== auth.userId)) {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  if (
    def.access === 'shared' &&
    !row.isPublic &&
    (!auth || row.userId !== auth.userId)
  ) {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  if (
    def.access === 'shared' &&
    !(await shareVisible(env.DB, String(row.userId), auth?.userId ?? null))
  ) {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  if (AUTHORED_TABLES.has(entity)) await withProfileAuthors(env.DB, [row])
  return respond(
    maskPublicRow(def, fromSql(def, row), auth?.userId ?? null, admin),
  )
}

/**
 * `longestStreak` is a high-water mark. Make that true here, because here is
 * the one place every client write to a profile passes through.
 *
 * It was never true before. The streak columns are not `serverCols` — the
 * streak rules (freezes, repairs, local midnights) belong to the client and
 * the server stores the result — so a profile PATCH could raise
 * `currentStreak` and leave `longestStreak` behind. That is precisely what
 * the client did before f2a5ccc, and 0030_streak_high_water.sql repairs the
 * 60 production rows it left. Repairing them is pointless while the door
 * that let them through is still open, so: this closes the door, and it
 * ships BEFORE the migration runs.
 *
 * Only ever raises, and never from a stored value that is already higher —
 * a client sending a smaller record cannot talk one down.
 *
 * No admin exemption, and the reason is worth writing down because the
 * obvious one does not survive contact with `canWriteRow`: profiles are
 * `access: 'owner'`, which grants writes to the row's own user and to
 * nobody else, admin key or not. So an exemption here could only ever fire
 * for somebody editing their own profile while also holding the admin key —
 * a combination nothing does. Correcting a wrong-high record is an operator
 * job, and the operator path is direct SQL through `wrangler d1 execute`,
 * which does not come through this function at all. That keeps the rule
 * absolute for every route that exists.
 */
function clampStreakHighWater(body: Row, stored: Row | null): void {
  if (body.currentStreak === undefined && body.longestStreak === undefined) {
    return
  }
  // `validateWrite` has already refused anything that is not a whole
  // non-negative number, so anything unusable here is an absent column.
  const days = (v: unknown): number => (typeof v === 'number' ? v : 0)
  body.longestStreak = Math.max(
    body.currentStreak === undefined
      ? days(stored?.currentStreak)
      : days(body.currentStreak),
    days(body.longestStreak),
    days(stored?.longestStreak),
  )
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * The row id a client chose for its own create, or null to mint one.
 *
 * What makes a retried POST safe. The client retries a create on a 5xx, a
 * 429 or a network error, and a create whose response was lost after it
 * committed came back as a SECOND row: a duplicated practice session, and
 * league points awarded twice, because the award is keyed to a row id the
 * server minted afresh each time. A client-minted id is the same on every
 * retry, so the second attempt meets the first one's row instead.
 *
 * Only for rows that are the caller's own. Admin rows are minted here, and
 * a profile's id is its user's.
 */
function clientRowId(
  def: TableDef,
  auth: AuthUser | null,
  value: unknown,
): string | null {
  if (auth === null || def.access === 'admin' || def.access === 'owner') {
    return null
  }
  return typeof value === 'string' && UUID.test(value) ? value : null
}

/** The natural key a create must upsert on, with its values, or null. */
function naturalKeyOf(
  def: TableDef,
  body: Row,
): { columns: string[]; values: SqlValue[] } | null {
  if (def.naturalKey === undefined || def.access !== 'user') return null
  const columns = ['userId', ...def.naturalKey]
  const values = columns.map((c) => body[c])
  if (values.some((v) => v === undefined || v === null)) return null
  return { columns, values: values.map(toSql) }
}

/**
 * What a natural-key upsert sets `col` to on the row it meets: the table's
 * merge rule (`TableDef.upsertMerge`), or else the incoming value.
 */
function upsertValue(def: TableDef, col: string): string {
  const merge = def.upsertMerge
  return merge !== undefined && Object.hasOwn(merge, col)
    ? merge[col]
    : `excluded."${col}"`
}

async function handleCreate(
  entity: string,
  def: TableDef,
  request: Request,
  auth: AuthUser | null,
  env: Env,
): Promise<Response> {
  if (def.access === 'admin') {
    if (!(await isAdmin(request, env, true)))
      return respond({ error: 'Admin key required' }, { status: 403 })
  } else if (!auth) {
    return respond({ error: 'Unauthorized' }, { status: 401 })
  }
  if (blockedForAnonymous(def, auth)) {
    return respond({ error: ACCOUNT_REQUIRED }, { status: 403 })
  }

  const parsed = await readWriteBody(request)
  if ('error' in parsed) return parsed.error
  const body = parsed.body

  // First, so every rule below sees the spelling it checks for.
  const unknownCreate = await unknownColumn(entity, env, Object.keys(body))
  if (unknownCreate !== null) {
    return respond(
      { error: `Invalid column: ${unknownCreate}` },
      { status: 400 },
    )
  }

  const createErr = validateWrite(entity, body)
  if (createErr) return respond({ error: createErr }, { status: 400 })

  const now = new Date().toISOString()
  const clientId = clientRowId(def, auth, body.id)
  delete body.id
  delete body.createdAt
  delete body.updatedAt
  for (const col of def.serverCols ?? []) delete body[col]
  // No stored row yet, so this is only "a profile may not be born violating
  // the invariant" — but a create carrying a streak is a real write, and
  // leaving it out would be a hole the size of one POST.
  if (entity === 'userProfiles') clampStreakHighWater(body, null)
  if (auth && def.access !== 'admin' && def.access !== 'owner') {
    body.userId = auth.userId
  }
  // The poster's own name, never one the client chose (share-authors.ts).
  if (auth && AUTHORED_TABLES.has(entity)) {
    body.author = await authorFor(env.DB, auth.userId)
  }

  // userProfiles: the row id IS the user id
  const id =
    def.access === 'owner'
      ? (auth as AuthUser).userId
      : (clientId ?? crypto.randomUUID())
  if (def.access === 'owner' && (await fetchRow(entity, id, env))) {
    return respond({ error: 'Profile already exists' }, { status: 409 })
  }

  const cols: string[] = ['id', 'createdAt', 'updatedAt']
  const binds: SqlValue[] = [id, now, now]
  for (const [col, val] of Object.entries(body)) {
    if (val === undefined) continue
    if (!IDENT.test(col))
      return respond({ error: `Invalid column: ${col}` }, { status: 400 })
    cols.push(col)
    binds.push(toSql(val))
  }

  const placeholders = cols.map(() => '?').join(', ')
  const quoted = cols.map((c) => `"${c}"`).join(', ')
  const key = naturalKeyOf(def, body)
  const upsert =
    key === null
      ? ''
      : ` ON CONFLICT(${key.columns.map((c) => `"${c}"`).join(', ')})` +
        ` DO UPDATE SET ${cols
          .filter((c) => c !== 'id' && c !== 'createdAt')
          .filter((c) => !key.columns.includes(c))
          .map((c) => `"${c}" = ${upsertValue(def, c)}`)
          .join(', ')}`
  // Check the caller's UUID in the write itself. A read before the INSERT
  // races another create; letting the natural-key UPSERT win first instead
  // replays old values over a later PATCH, even for the same UUID.
  const values =
    clientId === null
      ? `VALUES (${placeholders})`
      : `SELECT ${placeholders} WHERE NOT EXISTS (SELECT 1 FROM "${entity}" WHERE id = ?)`
  try {
    const result = await env.DB.prepare(
      `INSERT INTO "${entity}" (${quoted}) ${values}${upsert}`,
    )
      .bind(...binds, ...(clientId === null ? [] : [id]))
      .run()
    if (clientId !== null && result.meta.changes === 0) {
      const landed = await fetchRow(entity, id, env)
      if (landed !== null && landed.userId === auth?.userId) {
        return respond(fromSql(def, landed), { status: 200 })
      }
      return respond({ error: 'Already exists' }, { status: 409 })
    }
  } catch (err) {
    if (!String(err).includes('UNIQUE constraint failed')) {
      console.error('[create] insert failed', entity, err)
      return respond({ error: 'Could not create record' }, { status: 400 })
    }
    // A retry of a create that already landed: the client named the row,
    // and it is the caller's. Answer with it, and award nothing twice.
    const landed = clientId === null ? null : await fetchRow(entity, id, env)
    if (landed !== null && auth !== null && landed.userId === auth.userId) {
      return respond(fromSql(def, landed), { status: 200 })
    }
    return respond({ error: 'Already exists' }, { status: 409 })
  }

  // An upsert may have landed on a row that was already there.
  const row =
    key === null
      ? await fetchRow(entity, id, env)
      : await env.DB.prepare(
          `SELECT * FROM "${entity}" WHERE ${key.columns
            .map((c) => `"${c}" = ?`)
            .join(' AND ')}`,
        )
          .bind(...key.values)
          .first<Row>()
  if (
    row === null ||
    (def.access !== 'admin' &&
      def.access !== 'owner' &&
      row.userId !== auth?.userId)
  ) {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  const created = row.id === id

  // A saved practice attempt is the league's points source (server-side, so
  // the award can't be called directly by a client). Never blocks the save.
  if (entity === 'sessionRecords' && auth && created) {
    await awardForSessionRecord(env, auth.userId, {
      id,
      source: row.source as string | null,
      score: row.score as number | null,
      melodyName: row.melodyName as string | null,
    })
  }

  return respond(fromSql(def, row), { status: created ? 201 : 200 })
}

/**
 * The version a write was made from, its `updatedAt` in `If-Match`, or null for
 * a write that doesn't care. Anything that can't be a version is refused, never
 * taken for none.
 */
function writtenFrom(request: Request): string | null {
  return request.headers.get('If-Match')?.replace(/^"|"$/g, '') ?? null
}

function isVersion(stamp: string): boolean {
  const isStamp = /^\d{4}-[\d:.TZ-]{6,30}$/.test(stamp)
  return isStamp && Number.isFinite(Date.parse(stamp))
}

/**
 * Now, or just after the row's own stamp when the clock stands still or runs
 * behind it: every write is a version of its own. Takes the time twice.
 */
const NEXT_STAMP = `COALESCE(CASE WHEN "updatedAt" >= ? THEN strftime('%Y-%m-%dT%H:%M:%fZ', "updatedAt", '+0.001 seconds') END, ?)`

/** Nothing was written: the row is gone, or it has moved on and is sent along. */
async function notWritten(
  entity: string,
  def: TableDef,
  id: string,
  from: string | null,
  auth: AuthUser | null,
  env: Env,
): Promise<Response> {
  const current = from === null ? null : await fetchRow(entity, id, env)
  const shown =
    def.access === 'owner' || (auth !== null && current?.userId === auth.userId)
  if (current === null || !shown) {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  return respond(
    { error: 'Changed meanwhile', current: fromSql(def, current) },
    { status: 412 },
  )
}

async function handleUpdate(
  entity: string,
  def: TableDef,
  id: string,
  request: Request,
  auth: AuthUser | null,
  env: Env,
): Promise<Response> {
  const row = await fetchRow(entity, id, env)
  if (!row) return respond({ error: 'Not found' }, { status: 404 })
  const adminAllowed =
    def.access === 'admin' ? await isAdmin(request, env, true) : false
  if (!canWriteRow(def, row, auth, adminAllowed)) {
    return respond({ error: 'Forbidden' }, { status: 403 })
  }
  // Rows that predate the rule stay editable by their owner in every way
  // except this one: an anonymous singer can delete an old post, not
  // re-word one that is still listed.
  if (blockedForAnonymous(def, auth)) {
    return respond({ error: ACCOUNT_REQUIRED }, { status: 403 })
  }

  const from = writtenFrom(request)
  if (from !== null && !isVersion(from)) {
    return respond({ error: 'Invalid If-Match' }, { status: 400 })
  }

  const parsed = await readWriteBody(request)
  if ('error' in parsed) return parsed.error
  const body = parsed.body

  // First, so every rule below sees the spelling it checks for: a `UserId`
  // key would otherwise survive `delete body.userId` and move the row.
  const unknownUpdate = await unknownColumn(entity, env, Object.keys(body))
  if (unknownUpdate !== null) {
    return respond(
      { error: `Invalid column: ${unknownUpdate}` },
      { status: 400 },
    )
  }

  const updateErr = validateWrite(entity, body)
  if (updateErr) return respond({ error: updateErr }, { status: 400 })

  delete body.id
  delete body.createdAt
  delete body.updatedAt
  delete body.userId // ownership is immutable
  for (const col of def.serverCols ?? []) delete body[col]
  if (entity === 'userProfiles') clampStreakHighWater(body, row)

  const now = new Date().toISOString()
  const sets: string[] = [`"updatedAt" = ${NEXT_STAMP}`]
  const binds: SqlValue[] = [now, now]
  for (const [col, val] of Object.entries(body)) {
    if (val === undefined) continue
    if (!IDENT.test(col))
      return respond({ error: `Invalid column: ${col}` }, { status: 400 })
    // The high-water mark is held in SQL as well. clampStreakHighWater works
    // from the row read above, and a second device's write landing between
    // that read and this UPDATE could otherwise talk the mark back down.
    sets.push(
      entity === 'userProfiles' && col === 'longestStreak'
        ? `"longestStreak" = MAX(COALESCE("longestStreak", 0), ?)`
        : `"${col}" = ?`,
    )
    binds.push(toSql(val))
  }
  binds.push(id)
  // A client can now recreate a deleted UUID. Keep ownership in the write
  // predicate as well as the earlier authorization read.
  const ownerScope = def.access !== 'admin' && def.access !== 'owner'
  if (ownerScope) binds.push((auth as AuthUser).userId)
  // In the write itself: another one can land after the read above.
  if (from !== null) binds.push(from)

  let updated: Row | null
  try {
    // RETURNING, so that the answer is this write. Read on its own, the row
    // could be somebody's next one, and pass for the version just written.
    updated = await env.DB.prepare(
      `UPDATE "${entity}" SET ${sets.join(', ')} WHERE id = ?${ownerScope ? ' AND userId = ?' : ''}${from === null ? '' : ' AND updatedAt = ?'} RETURNING *`,
    )
      .bind(...binds)
      .first<Row>()
  } catch (err) {
    if (String(err).includes('UNIQUE constraint failed')) {
      return respond({ error: 'Already exists' }, { status: 409 })
    }
    console.error('[update] update failed', entity, err)
    return respond({ error: 'Could not update record' }, { status: 400 })
  }

  if (updated === null) return notWritten(entity, def, id, from, auth, env)

  // The streak lives on the profile; a raise is the league's "showed up
  // today" signal. Both bonuses are deduped server-side to once per UTC day
  // (see awardStreakBonuses), which bounds a scripted client.
  if (entity === 'userProfiles' && auth) {
    const prev = Number(row.currentStreak ?? 0)
    const next = Number(updated.currentStreak ?? 0)
    if (next > prev) await awardStreakBonuses(env, auth.userId, prev, next)
  }

  return respond(fromSql(def, updated))
}

async function handleDelete(
  entity: string,
  def: TableDef,
  id: string,
  request: Request,
  auth: AuthUser | null,
  env: Env,
): Promise<Response> {
  const row = await fetchRow(entity, id, env)
  if (!row) return respond({ error: 'Not found' }, { status: 404 })
  const adminAllowed =
    def.access === 'admin' ? await isAdmin(request, env, true) : false
  if (!canWriteRow(def, row, auth, adminAllowed)) {
    return respond({ error: 'Forbidden' }, { status: 403 })
  }
  const from = writtenFrom(request)
  if (from !== null && !isVersion(from)) {
    return respond({ error: 'Invalid If-Match' }, { status: 400 })
  }
  const ownerScope = def.access !== 'admin' && def.access !== 'owner'
  const result = await env.DB.prepare(
    `DELETE FROM "${entity}" WHERE id = ?${ownerScope ? ' AND userId = ?' : ''}${from === null ? '' : ' AND updatedAt = ?'}`,
  )
    .bind(
      id,
      ...(ownerScope ? [(auth as AuthUser).userId] : []),
      ...(from === null ? [] : [from]),
    )
    .run()
  if (result.meta.changes === 0) {
    return await notWritten(entity, def, id, from, auth, env)
  }
  return respond(null, { status: 204 })
}

// ── Leaderboard view (server-DERIVED ranking) ────────────────────────
//
// GET /api/leaderboard?category=&period=&view=&limit=&offset=
//   category: overall | best-score | accuracy | streak | sessions
//   period:   all-time | weekly   (weekly = sessions ended this ISO week)
//   view:     global | friends    (friends needs auth: follows + self)
//
// The leaderboard is DERIVED from sessionRecords (singing practice) and is no
// longer a client-writable table, so scores/streaks cannot be forged: the
// worker aggregates per user (avg/max/count) and computes the consecutive-day
// streak in JS from distinct practice days. Returns { entries, total }.

const LEADERBOARD_CATEGORIES = new Set([
  'overall',
  'best-score',
  'accuracy',
  'streak',
  'sessions',
])

/** ISO-week start (Monday 00:00 UTC) for "weekly" filtering. */
function weekStartIso(): string {
  const now = new Date()
  const day = now.getUTCDay() // 0 = Sunday
  const monday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  )
  monday.setUTCDate(monday.getUTCDate() - ((day + 6) % 7))
  return monday.toISOString()
}

// The streak shown here is userProfiles.currentStreak — the same number the
// app shows its owner. It used to be re-derived from distinct sessionRecords
// days, which already disagreed with the profile (the real streak counts days
// that met the ~5-minute practice goal, and forgives gaps via freezes), and
// restricting the board to eligible sources would have widened the gap: a
// friend's board entry could read "3 day streak" while their own app said 11.

interface AggRow {
  userId: string
  displayName: string
  avatarUrl: string | null
  score: number
  bestScore: number
  accuracy: number
  totalSessions: number
  /** Profile's live streak — the same number its owner sees on Home. */
  streak: number
  /** Profile's best-ever streak — the sticky half of the publication gate. */
  longestStreak: number
}

// ── Leaderboard configuration ────────────────────────────────────────
//
// Read from the DB so sources and thresholds are tunable against real numbers
// without a deploy (same reasoning as pricingPlans). The defaults below are
// what a fresh/absent row means, and they are the conservative choice: fixed
// tasks only, opt-in required.

interface LeaderboardConfig {
  eligibleSources: string[]
  minStreakDays: number
  minSessions: number
  requireOptIn: boolean
}

const DEFAULT_LEADERBOARD_CONFIG: LeaderboardConfig = {
  eligibleSources: ['challenge', 'weekly', 'exercise'],
  minStreakDays: 3,
  minSessions: 1,
  requireOptIn: true,
}

async function loadLeaderboardConfig(env: Env): Promise<LeaderboardConfig> {
  try {
    const row = await env.DB.prepare(
      'SELECT eligibleSources, minStreakDays, minSessions, requireOptIn FROM leaderboardConfig WHERE id = ?',
    )
      .bind('default')
      .first<{
        eligibleSources: string
        minStreakDays: number
        minSessions: number
        requireOptIn: number
      }>()
    if (!row) return DEFAULT_LEADERBOARD_CONFIG

    // A malformed or empty source list would silently rank everything or
    // nothing; fall back rather than let bad config change who is published.
    let sources: unknown = null
    try {
      sources = JSON.parse(row.eligibleSources)
    } catch {
      sources = null
    }
    const eligibleSources =
      Array.isArray(sources) &&
      sources.every((s) => typeof s === 'string') &&
      sources.length > 0
        ? (sources as string[])
        : DEFAULT_LEADERBOARD_CONFIG.eligibleSources

    return {
      eligibleSources,
      minStreakDays: Number(row.minStreakDays) || 0,
      minSessions: Number(row.minSessions) || 0,
      requireOptIn: !!row.requireOptIn,
    }
  } catch {
    // Table missing (pre-migration) — the defaults are the intended policy.
    return DEFAULT_LEADERBOARD_CONFIG
  }
}

async function handleLeaderboard(
  url: URL,
  auth: AuthUser | null,
  env: Env,
): Promise<Response> {
  const category = url.searchParams.get('category') ?? 'overall'
  if (!LEADERBOARD_CATEGORIES.has(category)) {
    return respond({ error: 'Unknown category' }, { status: 400 })
  }
  const period = url.searchParams.get('period') ?? 'all-time'
  if (period !== 'all-time' && period !== 'weekly') {
    return respond({ error: 'Unknown period' }, { status: 400 })
  }
  const view = url.searchParams.get('view') ?? 'global'
  if (view !== 'global' && view !== 'friends') {
    return respond({ error: 'Unknown view' }, { status: 400 })
  }
  if (view === 'friends' && !auth) {
    return respond({ error: 'Unauthorized' }, { status: 401 })
  }
  // Streak measures showing up, not skill, and it is derived from every
  // practice day. Among friends that's a fine thing to compare; on a public
  // board it publishes a behavioural record nobody asked to share.
  if (category === 'streak' && view !== 'friends') {
    return respond(
      { error: 'Streaks rank among friends only' },
      { status: 400 },
    )
  }

  const config = await loadLeaderboardConfig(env)
  const limitRaw = Number(url.searchParams.get('limit'))
  const limit =
    Number.isFinite(limitRaw) && limitRaw > 0
      ? Math.min(limitRaw, MAX_LIST_LIMIT)
      : 25
  const offsetRaw = Number(url.searchParams.get('offset'))
  const offset = Number.isFinite(offsetRaw) && offsetRaw > 0 ? offsetRaw : 0

  // Shared filters on sessionRecords.
  const clauses: string[] = []
  const binds: SqlValue[] = []
  // Only fixed tasks rank. Averaging scores over self-chosen melodies of
  // self-chosen difficulty compares nothing — someone repeating one easy
  // melody would outrank someone working through hard material.
  clauses.push(
    `s."source" IN (${config.eligibleSources.map(() => '?').join(', ')})`,
  )
  binds.push(...config.eligibleSources)
  if (period === 'weekly') {
    clauses.push('s."endedAt" >= ?')
    binds.push(weekStartIso())
  }
  if (view === 'friends') {
    // `status = 'accepted'` is the consent check. Without it a lone follow row
    // — which anyone could once create for anyone — was enough to read a
    // singer's streak and score aggregates, including a singer who had never
    // opted in to the public board. See friends.ts.
    clauses.push(
      `(s."userId" = ? OR s."userId" IN (
         SELECT "followedUserId" FROM "follows"
         WHERE "userId" = ? AND "status" = 'accepted'))`,
    )
    binds.push((auth as AuthUser).userId, (auth as AuthUser).userId)
  } else if (config.requireOptIn) {
    // The public board carries only people who qualified AND said yes. Your
    // own row is exempt so you can always see where you'd stand.
    clauses.push(
      '(s."userId" = ? OR s."userId" IN (SELECT "id" FROM "userProfiles" WHERE "leaderboardOptIn" = 1))',
    )
    binds.push(auth?.userId ?? '')
  }
  clauses.push(
    's."userId" IN (SELECT "id" FROM "users" WHERE "suspendedAt" IS NULL AND "leaderboardExcludedAt" IS NULL)',
  )
  const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : ''

  // Per-user aggregates; displayName/avatar from the public profile.
  const { results: aggRows } = await env.DB.prepare(
    `SELECT s."userId" AS userId,
            COALESCE(p."displayName", 'Singer-' || substr(s."userId", 1, 6)) AS displayName,
            p."avatarUrl" AS avatarUrl,
            AVG(s."score") AS score,
            MAX(s."score") AS bestScore,
            AVG(s."accuracy") AS accuracy,
            COUNT(*) AS totalSessions,
            COALESCE(p."currentStreak", 0) AS streak,
            COALESCE(p."longestStreak", 0) AS longestStreak
     FROM "sessionRecords" s
     LEFT JOIN "userProfiles" p ON p."id" = s."userId"${where}
     GROUP BY s."userId"`,
  )
    .bind(...binds)
    .all<AggRow>()

  // The 'streak' category is labelled "Longest Streak" in the app, and it
  // ranks on longestStreak to match — ranking on the CURRENT streak made the
  // board look mis-sorted the moment anyone's record outlived their run.
  // Safe for privacy: this handler already 400s on streak + global view, and
  // the projection below zeroes strangers' streaks on the global board.
  const rankValue = (row: {
    score: number
    bestScore: number
    accuracy: number
    totalSessions: number
    longestStreak: number
  }): number => {
    switch (category) {
      case 'best-score':
        return row.bestScore
      case 'accuracy':
        return row.accuracy
      case 'streak':
        return row.longestStreak
      case 'sessions':
        return row.totalSessions
      default:
        return row.score
    }
  }

  // Load all users' aggregates, then rank + paginate in memory. Fine at the
  // current scale; revisit with a materialized table if the user base grows.
  const selfId = auth?.userId ?? ''
  const ranked = aggRows
    // Thresholds apply to the public board only: among friends you asked to
    // see each other, and a brand-new friend showing 0 is the point. Your own
    // row always survives so you can see your standing before you qualify.
    //
    // The streak gate reads longestStreak, not the current one: qualifying is
    // something you earn once. Gating on the current streak would drop a
    // strong player off the board the week they take a break, and re-publish
    // them without asking when they came back. It runs on the raw aggregate,
    // before the payload projection below hides streaks from strangers.
    .filter(
      (r) =>
        view === 'friends' ||
        r.userId === selfId ||
        (r.totalSessions >= config.minSessions &&
          r.longestStreak >= config.minStreakDays),
    )
    .map((r) => ({
      userId: r.userId,
      displayName: r.displayName,
      avatarUrl: r.avatarUrl,
      score: Math.round(r.score),
      bestScore: Math.round(r.bestScore),
      accuracy: Math.round(r.accuracy),
      totalSessions: r.totalSessions,
      // Streaks are a behavioural record. The handler already refuses to
      // RANK on them outside the friends view; the payload must follow the
      // same rule, or the public board publishes what the sort key hides.
      // Your own row keeps them so your standing card can show your streak.
      ...(view === 'friends' || r.userId === selfId
        ? { streak: r.streak, longestStreak: r.longestStreak }
        : { streak: 0, longestStreak: 0 }),
    }))
    .sort((a, b) => rankValue(b) - rankValue(a))

  // Placed over everyone, and then the singers hidden from the viewer are
  // dropped (blocks.ts): a block hides a name and never moves a place.
  const shown = await withoutHidden(
    env.DB,
    auth,
    ranked.map((row, i) => ({ ...row, rank: i + 1 })),
  )
  const page = shown.slice(offset, offset + limit)

  return respond({ total: shown.length, entries: page })
}

// ── Funnel events (Voice Mirror + app) ───────────────────────────────
// Anonymous, rate-limited event sink shared by the Voice Mirror funnel
// and the app's product funnel. The mirrorEvents table is deliberately
// NOT in the TABLES allowlist — this endpoint is its only writer, and
// there is no public reader.
//
// The names come from src/lib/funnel-event-catalog.ts, which every client
// surface also derives its event union from. It used to be a Set here and a
// TypeScript union there, "kept in sync" by a comment — they drifted, and five
// events the client emitted were answered 400 and dropped in silence.
export const FUNNEL_EVENTS: ReadonlySet<string> = new Set(FUNNEL_EVENT_NAMES)

// ── First-touch acquisition (src/lib/acquisition.ts) ─────────────────
// One row per clientId in funnelAcquisition, so the funnel can finally be
// read per campaign — "do Campaign E's visitors finish an upload more often
// than organic ones?" had no answer before this, because the events carried
// no source and GA4 carries none of the events.
//
// Anonymous like the rest of the funnel: a click id and campaign labels,
// no account, no profile, and referrers arrive already stripped of their
// query string by the client.

const ACQUISITION_FIELDS = [
  'gclid',
  'utmSource',
  'utmMedium',
  'utmCampaign',
  'utmContent',
  'utmTerm',
  'referrer',
] as const

export type FunnelAcquisitionInput = Partial<
  Record<(typeof ACQUISITION_FIELDS)[number], string>
>

/**
 * Keep the known string fields, bounded; drop everything else, including a
 * client that invents a field. Returns null when there is nothing worth a
 * row. Exported for the ingest contract tests.
 */
export function sanitizeAcquisition(
  input: unknown,
): FunnelAcquisitionInput | null {
  if (typeof input !== 'object' || input === null) return null
  const source = input as Record<string, unknown>
  const clean: FunnelAcquisitionInput = {}
  for (const field of ACQUISITION_FIELDS) {
    const value = source[field]
    if (typeof value !== 'string') continue
    const trimmed = value.trim()
    if (trimmed === '') continue
    clean[field] = trimmed.slice(0, field === 'referrer' ? 256 : 128)
  }
  return Object.keys(clean).length > 0 ? clean : null
}

/** A funnel body's most bytes: an id, a name and a few numbers fit with room to spare. */
const MIRROR_EVENT_MAX_BYTES = 4096

/**
 * The client ids many visitors share, for which no first-touch row is kept.
 * 'no-storage' is the literal id every storage-disabled browser sends, and
 * LESSON_CLIENT_ID the one every lesson page sends. With first-wins
 * semantics, one such visitor's source would become the recorded acquisition
 * for all of them: a row that looks precise and means nothing.
 */
const SHARED_CLIENT_IDS: ReadonlySet<string> = new Set([
  'no-storage',
  LESSON_CLIENT_ID,
])

/**
 * The body as text, or null once it passes `max` bytes. It reads the stream
 * a chunk at a time and stops at the first chunk past the cap, so a chunked
 * body with no Content-Length is never buffered whole. Throws when the
 * stream does.
 */
async function readBodyCapped(
  request: Request,
  max: number,
): Promise<string | null> {
  const reader = request.body?.getReader()
  if (reader === undefined) return ''
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  for (;;) {
    const chunk = await reader.read()
    if (chunk.done) return text + decoder.decode()
    size += chunk.value.byteLength
    if (size > max) {
      await reader.cancel().catch(() => undefined)
      return null
    }
    text += decoder.decode(chunk.value, { stream: true })
  }
}

/** The 429 a refused event gets, from either limiter. */
function mirrorEventRefused(retryAfter = 60): Response {
  return respond(
    { error: `Too many requests. Retry after ${retryAfter} seconds.` },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } },
  )
}

/**
 * The refusal for a lesson event over its budget, or null to take it.
 *
 * Cloudflare's limiter (LESSON_EVENT_LIMIT), never the D1 one: checkRateLimit
 * would keep the address in auth_ratelimit, beside the event's own row. The
 * key goes to `limit()` and is written nowhere. With no binding (a config
 * without it), or one that fails, the event is refused like one over its
 * budget, so a lesson event can never leave an address behind.
 */
async function lessonEventRefusal(
  request: Request,
  env: Env,
): Promise<Response | null> {
  const limiter = env.LESSON_EVENT_LIMIT
  if (limiter === undefined) return mirrorEventRefused()
  const key = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
  try {
    const { success } = await limiter.limit({ key })
    return success ? null : mirrorEventRefused()
  } catch {
    return mirrorEventRefused()
  }
}

/** The refusal for any other event over the funnel's bucket, or null. */
async function mirrorEventRefusal(
  request: Request,
  env: Env,
): Promise<Response | null> {
  const ip = ipRateLimitKey(request.headers.get('CF-Connecting-IP'))
  const rl = await checkRateLimit(env.DB, ip, 'mirror-event')
  return rl.allowed ? null : mirrorEventRefused(rl.retryAfter)
}

/** What a stored event is answered with, and an unwanted lesson event too. */
function mirrorEventStored(): Response {
  return respond({ ok: true }, { status: 201 })
}

/**
 * Whether a valid lesson event comes from the consent regions without a
 * yes, the owner's rule of 23 October 2026 (the app's own). The page decides
 * by its clock (telemetry.ts), which can be wrong: a reader in Germany whose
 * phone says America/New_York passes it. The address decides here, by
 * Cloudflare's country for it; a request with none counts as in the regions.
 */
function lessonEventUnwanted(request: Request, metrics: unknown): boolean {
  const { consent } = metrics as { consent: number }
  const country = request.cf?.country
  return (
    consent !== 1 &&
    isRestrictedCountry(typeof country === 'string' ? country : undefined)
  )
}

/**
 * What answers a mirror event before its remaining checks, or null to go on.
 * A lesson event from the consent regions without a yes is answered as a
 * stored answer is, so the page cannot tell, and nothing is kept: no row,
 * and the limiter is not spent. Any other event meets its limiter.
 */
async function mirrorEventGate(
  request: Request,
  env: Env,
  lessonEvent: boolean,
  metrics: unknown,
): Promise<Response | null> {
  if (!lessonEvent) return mirrorEventRefusal(request, env)
  if (lessonEventUnwanted(request, metrics)) return mirrorEventStored()
  return lessonEventRefusal(request, env)
}

/**
 * When an event row says it happened. A lesson event keeps only its UTC day
 * (the day's midnight, in the same ISO form), not its time of day; its place
 * in the table says nothing of the time either (mirrorEventInsert).
 */
function mirrorEventCreatedAt(lessonEvent: boolean): string {
  const now = new Date().toISOString()
  return lessonEvent ? `${now.slice(0, 10)}T00:00:00.000Z` : now
}

/**
 * The statement that saves an event row. SQLite numbers a new row one past
 * the largest rowid in its table, so a lesson event numbered that way would
 * sit between the app's own events, which keep their time to the millisecond
 * and their device's client id, and its place would tell when it came. A
 * lesson event takes a random negative rowid instead, drawn by SQLite: the
 * lesson rows sort in no order of their coming, and the app's rows, numbered
 * from the largest rowid, go on counting from their own. The draw stays
 * within JavaScript's safe integers, -1 to -(2^53 - 1). One that lands on a
 * rowid already taken (one chance in 9 x 10^15 for each lesson row kept)
 * fails the insert, as any D1 error does.
 */
function mirrorEventInsert(lessonEvent: boolean): string {
  return lessonEvent
    ? 'INSERT INTO mirrorEvents (rowid, id, createdAt, clientId, event, metricsJson) VALUES (-1 - abs(random() % 9007199254740991), ?, ?, ?, ?, ?)'
    : 'INSERT INTO mirrorEvents (id, createdAt, clientId, event, metricsJson) VALUES (?, ?, ?, ?, ?)'
}

/** The 400 for a lesson event that is not whole (its shared id and its
 *  numbers in range), by event. One lookup keeps handleMirrorEvent under the
 *  cognitive-complexity ratchet as lesson events are added. */
const LESSON_EVENT_REFUSALS: ReadonlyMap<string, string> = new Map([
  ['lesson_answer', 'Invalid lesson answer'],
  ['lesson_view', 'Invalid lesson view'],
])

async function handleMirrorEvent(
  request: Request,
  env: Env,
): Promise<Response> {
  // Funnel payloads are tiny (a UUID + an event name + 7 numbers) — reject
  // anything bigger before reading it into memory.
  const contentLength = Number(request.headers.get('Content-Length') ?? '0')
  if (contentLength > MIRROR_EVENT_MAX_BYTES) {
    return respond({ error: 'Payload too large' }, { status: 413 })
  }

  // Chunked/HTTP2 requests may omit Content-Length — the read stops at the
  // first chunk past the cap, before JSON.parse sees anything huge.
  let rawBody: string | null
  try {
    rawBody = await readBodyCapped(request, MIRROR_EVENT_MAX_BYTES)
  } catch {
    return respond({ error: 'Invalid body' }, { status: 400 })
  }
  if (rawBody === null) {
    return respond({ error: 'Payload too large' }, { status: 413 })
  }
  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return respond({ error: 'Invalid JSON' }, { status: 400 })
  }
  const { clientId, event, metrics, acq } = (body ?? {}) as {
    clientId?: unknown
    event?: unknown
    metrics?: unknown
    acq?: unknown
  }

  // The lesson pages' events (answers and views) have a limiter of their
  // own, so a class behind one address neither loses them nor starves the
  // app's own events. Only a body that is a whole lesson event takes it (its
  // shared id and its numbers in range); anything else, a broken lesson event
  // included, takes the funnel's bucket, so naming one buys no extra write
  // rate.
  const lessonEvent =
    clientId === LESSON_CLIENT_ID && lessonEventInBounds(event, metrics)
  const gated = await mirrorEventGate(request, env, lessonEvent, metrics)
  if (gated !== null) return gated

  // The client always sends a UUID (or the literal 'no-storage', or the
  // lesson pages' 'lesson-anonymous') — enforce the shape so the clientId
  // index stays clean for grouping/dedup.
  if (typeof clientId !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(clientId)) {
    return respond({ error: 'Invalid clientId' }, { status: 400 })
  }
  if (typeof event !== 'string' || !FUNNEL_EVENTS.has(event)) {
    return respond({ error: 'Invalid event' }, { status: 400 })
  }
  const lessonRefusal = LESSON_EVENT_REFUSALS.get(event)
  if (lessonRefusal !== undefined && !lessonEvent) {
    return respond({ error: lessonRefusal }, { status: 400 })
  }

  const metricsJson = cleanMirrorMetrics(event, metrics)

  await env.DB.prepare(mirrorEventInsert(lessonEvent))
    .bind(
      crypto.randomUUID(),
      mirrorEventCreatedAt(lessonEvent),
      clientId,
      event,
      metricsJson,
    )
    .run()

  // Acquisition rides along on every event, so this runs constantly and must
  // stay cheap and harmless. ON CONFLICT keeps the first row per client, and
  // the whole thing is non-fatal on purpose: the Worker can deploy ahead of
  // the migration that creates the table, and a funnel that 500s over a
  // reporting nicety would cost more than the reporting is worth. A shared
  // id gets no row at all (SHARED_CLIENT_IDS).
  const acquisition = SHARED_CLIENT_IDS.has(clientId)
    ? null
    : sanitizeAcquisition(acq)
  if (acquisition !== null) {
    try {
      await env.DB.prepare(
        `INSERT INTO funnelAcquisition
           (clientId, createdAt, gclid, utmSource, utmMedium, utmCampaign, utmContent, utmTerm, referrer)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(clientId) DO NOTHING`,
      )
        .bind(
          clientId,
          new Date().toISOString(),
          acquisition.gclid ?? null,
          acquisition.utmSource ?? null,
          acquisition.utmMedium ?? null,
          acquisition.utmCampaign ?? null,
          acquisition.utmContent ?? null,
          acquisition.utmTerm ?? null,
          acquisition.referrer ?? null,
        )
        .run()
    } catch {
      // Reporting must never break ingest.
    }
  }

  return mirrorEventStored()
}

// ── Weekly "Sing the Legend" challenges ──────────────────────────────
// The weeklyChallenges table is NOT in the generic TABLES allowlist: these
// custom handlers are its only reader, so queued/future rows never leak.
// active/board/archive are public reads; create/update/delete are X-Admin-Key
// gated. The board derives from sessionRecords tagged with weeklyChallengeId.

const WEEKLY_GRACE_MS = 48 * 60 * 60 * 1000 // late attempts still count 48h
/** Ended active rows one request closes; only an old race left more than one. */
const MAX_ENDED_WEEKLY_CLOSES = 4

interface WeeklyRow {
  id: string
  createdAt: string
  updatedAt: string
  slug: string
  title: string
  description: string
  featType: string
  voiceTypeSplit: string | null
  difficulty: string
  targetItems: string
  targetScore: number
  hearItUrl: string | null
  startsAt: string
  endsAt: string
  rewardBadgeId: string | null
  founderScore: number | null
  founderTrace: string | null
  evergreen: number
  status: string
  resultsJson: string | null
}

/** Public view of a weekly row (drops internal bookkeeping). */
function publicWeekly(row: WeeklyRow): Record<string, unknown> {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    featType: row.featType,
    voiceTypeSplit: row.voiceTypeSplit ? safeJson(row.voiceTypeSplit) : null,
    difficulty: row.difficulty,
    targetItems: safeJson(row.targetItems) ?? [],
    targetScore: row.targetScore,
    hearItUrl: row.hearItUrl,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    rewardBadgeId: row.rewardBadgeId,
    founderScore: row.founderScore,
    founderTrace: row.founderTrace ? safeJson(row.founderTrace) : null,
    status: row.status,
  }
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}

/** Monday 00:00 UTC of the week containing `nowMs` (ISO). */
function startOfWeekUtcIso(nowMs: number): string {
  const d = new Date(nowMs)
  const day = d.getUTCDay() // 0=Sun..6=Sat
  const diff = (day + 6) % 7 // days since Monday
  const monday = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() - diff,
  )
  return new Date(monday).toISOString()
}

interface BoardUser {
  userId: string
  displayName: string
  best: number
  /** 1 when this singer consented to appear on public boards by name. */
  optedIn: number
}

/**
 * Everyone who sang, with their best take and whether they may be named.
 *
 * Consent is carried, not filtered, because the two things the board reports
 * want different populations. "17 sang this" is a participation count and
 * excluding the singers who did not consent would make it a lie; the ranked
 * *list* is an identity and must carry only people who agreed to be on it.
 * Callers split them — see `rankableSingers` below.
 *
 * `users.leaderboardExcludedAt` is deliberately NOT consulted. It is the
 * global leaderboard's exclusion and is scoped to it — weekly challenges have
 * their own admin tool in `weeklyChallengeScoreRetractions`, per challenge, so
 * one week can be withdrawn without touching another. Folding the two together
 * would make `scope: 'leaderboard'` silently do more than it says; see
 * migration 0022 and the score-visibility integration test that pins it.
 */
async function computeWeeklyBoard(
  row: WeeklyRow,
  env: Env,
): Promise<{
  perUser: BoardUser[]
  attemptedCount: number
  completedCount: number
}> {
  const { results } = await env.DB.prepare(
    `SELECT s."userId" AS userId,
            COALESCE(NULLIF(p."displayName", ''), 'Singer-' || substr(s."userId", 1, 6)) AS displayName,
            MAX(s."score") AS best,
            CASE WHEN COALESCE(p."leaderboardOptIn", 0) = 1 THEN 1 ELSE 0 END AS optedIn
     FROM "sessionRecords" s
     LEFT JOIN "userProfiles" p ON p."id" = s."userId"
     WHERE s."weeklyChallengeId" = ?
       AND s."userId" IN (
         SELECT "id" FROM "users" WHERE "suspendedAt" IS NULL
       )
       AND NOT EXISTS (
         SELECT 1 FROM weeklyChallengeScoreRetractions r
          WHERE r.weeklyChallengeId = s."weeklyChallengeId"
            AND r.userId = s."userId"
       )
     GROUP BY s."userId"
     ORDER BY best DESC`,
  )
    .bind(row.id)
    .all<BoardUser>()
  const perUser = results ?? []
  const completedCount = perUser.filter((u) => u.best >= row.targetScore).length
  return { perUser, attemptedCount: perUser.length, completedCount }
}

/**
 * The singers who may be ranked by name, best first.
 *
 * Ranks come from this list rather than from `perUser`, so the podium reads
 * 1-2-3 with no gaps. Ranking over everyone and then hiding the
 * non-consenting rows would publish their existence anyway — a missing #2 in
 * a list of three says someone was there and outscored the person below.
 */
function rankableSingers(perUser: readonly BoardUser[]): BoardUser[] {
  return perUser.filter((u) => u.optedIn === 1)
}

/** Top-N (founder merged in), participation counts, and the caller's standing. */
async function handleWeeklyBoard(
  url: URL,
  request: Request,
  env: Env,
): Promise<Response> {
  const id = url.searchParams.get('id')
  if (id === null || id === '') {
    return respond({ error: 'id required' }, { status: 400 })
  }
  const row = await env.DB.prepare(
    `SELECT * FROM weeklyChallenges WHERE id = ?`,
  )
    .bind(id)
    .first<WeeklyRow>()
  if (!row) return respond({ error: 'Not found' }, { status: 404 })

  const { perUser, attemptedCount, completedCount } = await computeWeeklyBoard(
    row,
    env,
  )

  // Merge the founder's seed score in as a labelled entry.
  const ranked = rankableSingers(perUser)
  type Entry = {
    userId: string | null
    displayName: string
    best: number
    isFounder: boolean
  }
  const entries: Entry[] = ranked.map((u) => ({
    userId: u.userId,
    displayName: u.displayName,
    best: Math.round(u.best),
    isFounder: false,
  }))
  if (row.founderScore !== null) {
    entries.push({
      userId: null,
      displayName: 'The Founder',
      best: Math.round(row.founderScore),
      isFounder: true,
    })
  }
  entries.sort((a, b) => b.best - a.best)
  const auth = await getAuth(request, env)
  // Placed over everyone, then whoever is hidden from the viewer dropped
  // (blocks.ts), as the leaderboard does. Each singer's entry carries their
  // id, as the leaderboard's does: all of them opted in to be named, and the
  // phone reports or blocks a singer by it (weekly-board.ts). The Founder's
  // carries none.
  const shown = await withoutHidden(
    env.DB,
    auth,
    entries.map((e, i) => ({ rank: i + 1, ...e })),
  )
  const top = boardTop(shown)

  // Caller's standing (ranked among real singers only).
  //
  // Ranked against the singers who can be ranked, so your number means the
  // same thing as the numbers beside the names above it. Somebody who has not
  // consented still gets their score and `ranked: false` — they can see how
  // they did, and the client can offer them the board rather than pretending
  // they hold a place on it.
  let you: {
    best: number
    /** 0 when `ranked` is false — an unranked singer holds no place. */
    rank: number
    percentile: number
    beatFounder: boolean
    completed: boolean
    ranked: boolean
  } | null = null
  if (auth) {
    const mine = perUser.find((u) => u.userId === auth.userId)
    if (mine) {
      const isRanked = mine.optedIn === 1
      const better = ranked.filter((u) => u.best > mine.best).length
      you = {
        best: Math.round(mine.best),
        // Zero rather than 1 when unranked. `better + 1` would say "first
        // place" to somebody who is on no list at all, and a consumer that
        // reads `rank` without checking `ranked` would print it.
        rank: isRanked ? better + 1 : 0,
        percentile:
          isRanked && ranked.length > 0
            ? Math.round((100 * (better + 1)) / ranked.length)
            : 0,
        beatFounder: row.founderScore !== null && mine.best > row.founderScore,
        completed: mine.best >= row.targetScore,
        ranked: isRanked,
      }
    }
  }

  return respond({
    top,
    attemptedCount,
    // The population `you.rank` and `you.percentile` are measured against.
    // Distinct from attemptedCount, which counts everyone who sang: showing
    // "top 40% of 17" beside a rank computed over 10 would be two different
    // populations in one sentence.
    rankedCount: ranked.length,
    completedCount,
    targetScore: row.targetScore,
    founderScore: row.founderScore,
    frozen: row.status === 'closed',
    you,
  })
}

// ── The result, once it stops moving ─────────────────────────────────
//
// A closed challenge's board is a historical record, so it is written down
// rather than recomputed. Two properties come from that, and both were asked
// for:
//
// The **name is fixed at close time**. Whatever a singer is called when the
// window shuts is what the podium says forever, so renaming an account after
// winning cannot rewrite a published result. Eligibility — suspended, score
// retracted, consented — is checked once, here, at the same instant.
//
// The **consent is not**. `userId` is stored beside the frozen name so a
// later opt-out can redact the entry on the way out (see `redactPodiums`).
// Freezing the name and re-checking the permission is the combination that
// lets both of those be true at once.
//
// `version` marks the shape. Rows closed before this carry `version`
// undefined and a `top3` without `userId` or `rank`; every reader has to keep
// working on those, because they are the only record of those weeks.
const WEEKLY_RESULTS_VERSION = 2

/** How many places the podium keeps, and how many win a badge. */
const PODIUM_PLACES = 3

interface PodiumEntry {
  userId: string
  displayName: string
  best: number
  rank: number
}

/** Close a past-window active challenge: snapshot the board, mark closed. */
async function closeWeekly(row: WeeklyRow, env: Env): Promise<void> {
  const { perUser, attemptedCount, completedCount } = await computeWeeklyBoard(
    row,
    env,
  )
  const podium: PodiumEntry[] = rankableSingers(perUser)
    .slice(0, PODIUM_PLACES)
    .map((u, i) => ({
      userId: u.userId,
      displayName: u.displayName,
      best: Math.round(u.best),
      rank: i + 1,
    }))
  const results = {
    version: WEEKLY_RESULTS_VERSION,
    // Same key as version 1, so a reader that only knows the old shape still
    // finds the names and scores where it expects them.
    top3: podium,
    attemptedCount,
    completedCount,
    closedAt: new Date().toISOString(),
  }
  await env.DB.prepare(
    `UPDATE weeklyChallenges SET status = 'closed', resultsJson = ?, updatedAt = ? WHERE id = ?`,
  )
    .bind(JSON.stringify(results), new Date().toISOString(), row.id)
    .run()

  reportMissingPodiumDefinitions(row.id, await grantPodiumBadges(podium, env))
}

/**
 * A close never fails on a missing badge row -- the next challenge cannot
 * start until the close lands -- but a podium that granted nothing must not
 * pass in silence either: the winners are owed a badge, and `reaward` can
 * pay it once the definitions exist (migration 0042 seeds them). Error
 * level, so it stands out in the worker's tail.
 */
function reportMissingPodiumDefinitions(
  challengeId: string,
  grants: readonly PodiumGrant[],
): void {
  for (const grant of grants) {
    if (grant.outcome !== 'no-definition' || grant.badge === null) continue
    console.error(
      `[weekly] challenge ${challengeId}: no badgeDefinitions row named "${grant.badge}" -- rank ${grant.rank} was not granted; seed the definitions and run reaward`,
    )
  }
}

// ── Redaction on the way out ─────────────────────────────────────────
//
// The snapshot is frozen, so the only place a later change of mind can be
// honoured is at read time. A singer who opts out of public boards — or who
// is suspended, or has retracted their score for that challenge — keeps their
// rank and their score on the podium and loses their name to `<redacted>`.
//
// Losing the name rather than the row is deliberate. Deleting an entry would
// silently promote everybody below it and rewrite what happened; the record
// stays true, and only the identity goes.
//
// Version 1 rows have no `userId` to check against, so they pass through
// exactly as stored. Those weeks predate consent being asked for at all, and
// the alternative to showing them as written is showing nothing.

/** The podium out of a parsed `resultsJson`, or `[]` when it has none. */
function storedPodium(parsed: unknown): StoredPodiumPlace[] {
  if (parsed === null || typeof parsed !== 'object') return []
  const top3 = (parsed as { top3?: unknown }).top3
  if (!Array.isArray(top3)) return []
  return top3.filter(
    (e): e is StoredPodiumPlace => e !== null && typeof e === 'object',
  )
}

/**
 * The `<challengeId>:<userId>` pairs that may still be shown by name.
 *
 * One query for the whole archive page rather than one per entry: twenty
 * challenges times three places is sixty lookups done as two.
 */
async function namesStillShowable(
  pairs: ReadonlyArray<{ challengeId: string; userId: string }>,
  env: Env,
): Promise<Set<string>> {
  const showable = new Set<string>()
  if (pairs.length === 0) return showable

  const userIds = [...new Set(pairs.map((p) => p.userId))]
  const holes = userIds.map(() => '?').join(',')
  const { results: eligible } = await env.DB.prepare(
    `SELECT u."id" AS id
       FROM "users" u
       LEFT JOIN "userProfiles" p ON p."id" = u."id"
      WHERE u."id" IN (${holes})
        AND u."suspendedAt" IS NULL
        AND COALESCE(p."leaderboardOptIn", 0) = 1`,
  )
    .bind(...userIds)
    .all<{ id: string }>()
  const consenting = new Set((eligible ?? []).map((r) => r.id))

  // Retractions are per challenge, so they cannot be folded into the query
  // above — a singer may have withdrawn one week's score and kept another's.
  const challengeIds = [...new Set(pairs.map((p) => p.challengeId))]
  const { results: retracted } = await env.DB.prepare(
    `SELECT weeklyChallengeId, userId FROM weeklyChallengeScoreRetractions
      WHERE weeklyChallengeId IN (${challengeIds.map(() => '?').join(',')})`,
  )
    .bind(...challengeIds)
    .all<{ weeklyChallengeId: string; userId: string }>()
  const withdrawn = new Set(
    (retracted ?? []).map((r) => `${r.weeklyChallengeId}:${r.userId}`),
  )

  for (const pair of pairs) {
    const key = `${pair.challengeId}:${pair.userId}`
    if (consenting.has(pair.userId) && !withdrawn.has(key)) showable.add(key)
  }
  return showable
}

/**
 * Each row's `resultsJson`, parsed, with no-longer-showable names removed,
 * and the names of `hidden` too: the singers in a block with the reader.
 */
async function redactPodiums(
  rows: readonly WeeklyRow[],
  env: Env,
  hidden: ReadonlySet<string>,
): Promise<unknown[]> {
  const parsed = rows.map((r) =>
    r.resultsJson ? safeJson(r.resultsJson) : null,
  )
  const pairs: Array<{ challengeId: string; userId: string }> = []
  parsed.forEach((results, i) => {
    for (const entry of storedPodium(results)) {
      if (typeof entry.userId === 'string' && entry.userId !== '') {
        pairs.push({ challengeId: rows[i].id, userId: entry.userId })
      }
    }
  })
  const showable = await namesStillShowable(pairs, env)

  return parsed.map((results, i) => {
    const podium = storedPodium(results)
    if (podium.length === 0) return results
    const { podium: next, changed } = withholdNames(
      podium,
      (userId) =>
        showable.has(`${rows[i].id}:${userId}`) && !hidden.has(userId),
    )
    if (!changed) return results
    return { ...(results as object), top3: next }
  })
}

const NO_ONE: ReadonlySet<string> = new Set()

/**
 * The closed Legends, each with its frozen podium. Read with a session, the
 * names of the singers in a block with the reader are withheld as well,
 * either way, places kept (REQ-RB-014, blocks.ts): a block says the two
 * will not see each other's names. That answer is the reader's alone, so it
 * is never stored, and the anonymous one says what it varies on.
 */
async function handleWeeklyArchive(
  request: Request,
  env: Env,
): Promise<Response> {
  const { results } = await env.DB.prepare(
    `SELECT * FROM weeklyChallenges WHERE status = 'closed' ORDER BY endsAt DESC LIMIT 20`,
  ).all<WeeklyRow>()
  const rows = results ?? []
  const auth = await getAuth(request, env)
  const hidden =
    auth === null ? NO_ONE : await hiddenSingers(env.DB, auth.userId)
  const redacted = await redactPodiums(rows, env, hidden)
  const archive = rows.map((r, i) => ({
    ...publicWeekly(r),
    results: redacted[i],
  }))
  const vary = { headers: { Vary: 'Authorization' } }
  return auth === null
    ? respond({ archive }, vary)
    : respondNoStore({ archive }, vary)
}

// ── The badge for placing ────────────────────────────────────────────
//
// Granted here rather than through the client's `grantBadgeByRef`, because
// nobody knows who won until the window shuts and the winner is by definition
// not in the app at that moment. `userBadges` is a cloud entity in the hybrid
// adapter, so a row written here is what the winner's next read returns.
//
// Resolved by `name`, never by id: badge ids are UUIDs minted per database, so
// dev and prod disagree about the same badge (see badge-art.ts, which keys its
// art off `icon` for the same reason). `name` is authored in seed-data.json and
// is identical everywhere.
const PODIUM_BADGE_NAMES: Record<number, string> = {
  1: 'First Voice',
  2: 'Second Voice',
  3: 'Third Voice',
}

/**
 * Give each podium finisher the badge for their place.
 *
 * Swallows its own errors. A challenge closing is the load-bearing act here —
 * the board freezing and the next challenge starting depend on it — and a
 * missing badge definition (a dev database that was never seeded) must not be
 * able to stop it.
 *
 * Idempotent per singer: a second win re-grants nothing, which is how badges
 * work everywhere else in the app (`grantBadgeByRef` dedupes on badgeId too).
 */
type GrantOutcome = 'granted' | 'already-held' | 'no-definition' | 'failed'

export interface PodiumGrant {
  rank: number
  userId: string
  displayName: string
  badge: string | null
  outcome: GrantOutcome
}

async function grantPodiumBadges(
  podium: readonly PodiumEntry[],
  env: Env,
): Promise<PodiumGrant[]> {
  const report: PodiumGrant[] = []
  for (const entry of podium) {
    const name = PODIUM_BADGE_NAMES[entry.rank]
    const line = {
      rank: entry.rank,
      userId: entry.userId,
      displayName: entry.displayName,
      badge: name ?? null,
    }
    if (name === undefined) {
      report.push({ ...line, outcome: 'no-definition' })
      continue
    }
    try {
      const badge = await env.DB.prepare(
        `SELECT id FROM badgeDefinitions WHERE name = ? LIMIT 1`,
      )
        .bind(name)
        .first<{ id: string }>()
      if (!badge) {
        report.push({ ...line, outcome: 'no-definition' })
        continue
      }
      const now = new Date().toISOString()
      // INSERT ... WHERE NOT EXISTS rather than a read-then-write: two closes
      // racing on the same row would both see "not held" and both insert.
      const result = await env.DB.prepare(
        `INSERT INTO userBadges (id, createdAt, updatedAt, userId, badgeId, earnedAt)
         SELECT ?, ?, ?, ?, ?, ?
          WHERE NOT EXISTS (
            SELECT 1 FROM userBadges WHERE userId = ? AND badgeId = ?
          )`,
      )
        .bind(
          crypto.randomUUID(),
          now,
          now,
          entry.userId,
          badge.id,
          now,
          entry.userId,
          badge.id,
        )
        .run()
      report.push({
        ...line,
        outcome: (result.meta?.changes ?? 0) > 0 ? 'granted' : 'already-held',
      })
    } catch (error) {
      console.error('[weekly] podium badge grant failed', name, error)
      report.push({ ...line, outcome: 'failed' })
    }
  }
  return report
}

// ── Awarding a podium that closed before there was one ───────────────
//
// Challenges that closed before podium badges existed have a snapshot but no
// winners' badges, and `closeWeekly` will never run on them again — they are
// already `closed`, so neither the rotation nor the admin PATCH selects them.
// Without a way to reach back, every challenge that ran before this shipped is
// permanently unawarded.
//
// It recomputes from `sessionRecords` rather than reading the stored podium,
// because a version 1 snapshot holds display names and no ids — there is no
// singer in it to give a badge to. That means today's consent rules apply:
// somebody who has since opted out of public boards is not awarded, which is
// the same answer they would get if the challenge closed now.
//
// It deliberately does NOT rewrite `resultsJson`. The stored podium is what
// was published, and recomputing it now would quietly drop anyone who has
// since withdrawn — rewriting a record rather than redacting it. Badges are
// additive; the record is left alone.
async function reawardWeekly(
  id: string,
  url: URL,
  env: Env,
): Promise<Response> {
  const row = await env.DB.prepare(
    `SELECT * FROM weeklyChallenges WHERE id = ?`,
  )
    .bind(id)
    .first<WeeklyRow>()
  if (!row) return respond({ error: 'Not found' }, { status: 404 })
  if (row.status !== 'closed') {
    return respond(
      { error: 'Only a closed challenge has winners to award' },
      { status: 400 },
    )
  }

  const { perUser, attemptedCount } = await computeWeeklyBoard(row, env)
  const podium: PodiumEntry[] = rankableSingers(perUser)
    .slice(0, PODIUM_PLACES)
    .map((u, i) => ({
      userId: u.userId,
      displayName: u.displayName,
      best: Math.round(u.best),
      rank: i + 1,
    }))

  // `dryRun` so an operator can see who would be awarded before awarding
  // them — the grant is idempotent but it is still a write to other people's
  // accounts, and one that shows up in their app.
  const dryRun = url.searchParams.get('dryRun') === '1'
  const grants = dryRun
    ? podium.map((entry) => ({
        rank: entry.rank,
        userId: entry.userId,
        displayName: entry.displayName,
        badge: PODIUM_BADGE_NAMES[entry.rank] ?? null,
        outcome: 'granted' as const,
      }))
    : await grantPodiumBadges(podium, env)

  return respondNoStore({
    challenge: { id: row.id, title: row.title },
    dryRun,
    attemptedCount,
    rankedCount: rankableSingers(perUser).length,
    grants,
  })
}

/** Encore: clone a random evergreen closed row as this week's active challenge. */
async function encoreWeekly(
  env: Env,
  nowMs: number,
): Promise<WeeklyRow | null> {
  const ev = await env.DB.prepare(
    `SELECT * FROM weeklyChallenges WHERE evergreen = 1 AND status = 'closed' ORDER BY RANDOM() LIMIT 1`,
  ).first<WeeklyRow>()
  if (!ev) return null
  const startsAt = startOfWeekUtcIso(nowMs)
  const endsAt = new Date(Date.parse(startsAt) + 7 * 86_400_000).toISOString()
  const now = new Date(nowMs).toISOString()
  const id = crypto.randomUUID()
  const slug = `${ev.slug}-encore-${Math.floor(nowMs / 86_400_000)}`
  // One statement: the "nothing active" check and the insert commit together,
  // so two first loads after a rollover cannot both create an Encore.
  const inserted = await env.DB.prepare(
    `INSERT INTO weeklyChallenges
      (id, createdAt, updatedAt, slug, title, description, featType, voiceTypeSplit,
       difficulty, targetItems, targetScore, hearItUrl, startsAt, endsAt,
       rewardBadgeId, founderScore, founderTrace, evergreen, status, resultsJson)
     SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'active',NULL
     WHERE NOT EXISTS (SELECT 1 FROM weeklyChallenges WHERE status = 'active')
     ON CONFLICT(slug) DO NOTHING`,
  )
    .bind(
      id,
      now,
      now,
      slug,
      ev.title,
      ev.description,
      ev.featType,
      ev.voiceTypeSplit,
      ev.difficulty,
      ev.targetItems,
      ev.targetScore,
      ev.hearItUrl,
      startsAt,
      endsAt,
      ev.rewardBadgeId,
      ev.founderScore,
      ev.founderTrace,
      ev.evergreen,
    )
    .run()
  if ((inserted.meta?.changes ?? 0) === 0) {
    // Another request won the race: serve the row it created.
    return env.DB.prepare(
      `SELECT * FROM weeklyChallenges WHERE status = 'active' ORDER BY startsAt DESC LIMIT 1`,
    ).first<WeeklyRow>()
  }
  return {
    ...ev,
    id,
    slug,
    startsAt,
    endsAt,
    status: 'active',
    resultsJson: null,
  }
}

/** Resolve the current challenge; lazily activate/close/encore (no cron). */
async function resolveActiveWeekly(env: Env): Promise<WeeklyRow | null> {
  const nowMs = Date.now()
  const nowIso = new Date(nowMs).toISOString()

  let active = await env.DB.prepare(
    `SELECT * FROM weeklyChallenges WHERE status = 'active' ORDER BY startsAt DESC LIMIT 1`,
  ).first<WeeklyRow>()

  // Past its window (+grace)? Close it and look for the next. Builds without
  // the guards below let two first loads leave one week with two active rows.
  // Those guards refuse while any row is active, so close every ended one
  // here, or this request serves the older duplicate as the current week.
  // Bounded, because each close also computes a board and grants a podium.
  for (
    let closed = 0;
    active && Date.parse(active.endsAt) + WEEKLY_GRACE_MS < nowMs;
    closed++
  ) {
    await closeWeekly(active, env)
    active =
      closed + 1 < MAX_ENDED_WEEKLY_CLOSES
        ? await env.DB.prepare(
            `SELECT * FROM weeklyChallenges WHERE status = 'active' ORDER BY startsAt DESC LIMIT 1`,
          ).first<WeeklyRow>()
        : null
  }

  // Promote a queued row whose window contains now.
  if (!active) {
    const queued = await env.DB.prepare(
      `SELECT * FROM weeklyChallenges WHERE status = 'queued' AND startsAt <= ? AND endsAt > ? ORDER BY startsAt ASC LIMIT 1`,
    )
      .bind(nowIso, nowIso)
      .first<WeeklyRow>()
    if (queued) {
      // An Encore may have landed after the active read, or an admin may
      // have withdrawn/rescheduled this row. Recheck both claims in the
      // activation itself, then serve whichever challenge actually won.
      await env.DB.prepare(
        `UPDATE weeklyChallenges SET status = 'active', updatedAt = ?
         WHERE id = ? AND status = 'queued' AND startsAt <= ? AND endsAt > ?
           AND NOT EXISTS (SELECT 1 FROM weeklyChallenges WHERE status = 'active')`,
      )
        .bind(nowIso, queued.id, nowIso, nowIso)
        .run()
      active = await env.DB.prepare(
        `SELECT * FROM weeklyChallenges WHERE status = 'active' ORDER BY startsAt DESC LIMIT 1`,
      ).first<WeeklyRow>()
    }
  }

  // Nothing scheduled — re-run an evergreen as an Encore week.
  if (!active) {
    active = await encoreWeekly(env, nowMs)
  }

  return active
}

async function handleWeeklyActive(env: Env): Promise<Response> {
  const active = await resolveActiveWeekly(env)
  return respond({ challenge: active ? publicWeekly(active) : null })
}

const WEEKLY_WRITE_COLS = new Set([
  'slug',
  'title',
  'description',
  'featType',
  'voiceTypeSplit',
  'difficulty',
  'targetItems',
  'targetScore',
  'hearItUrl',
  'startsAt',
  'endsAt',
  'rewardBadgeId',
  'founderScore',
  'founderTrace',
  'evergreen',
  'status',
])

/** Admin: create a queued challenge. */
async function createWeekly(request: Request, env: Env): Promise<Response> {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return respond({ error: 'Invalid JSON' }, { status: 400 })
  }
  // description is optional (the hero renders fine without a blurb).
  const required = [
    'slug',
    'title',
    'featType',
    'difficulty',
    'targetItems',
    'startsAt',
    'endsAt',
  ]
  for (const key of required) {
    if (body[key] === undefined || body[key] === null || body[key] === '') {
      return respond({ error: `Missing field: ${key}` }, { status: 400 })
    }
  }
  const now = new Date().toISOString()
  const id = crypto.randomUUID()
  const j = (v: unknown): string =>
    typeof v === 'string' ? v : JSON.stringify(v)
  try {
    await env.DB.prepare(
      `INSERT INTO weeklyChallenges
        (id, createdAt, updatedAt, slug, title, description, featType, voiceTypeSplit,
         difficulty, targetItems, targetScore, hearItUrl, startsAt, endsAt,
         rewardBadgeId, founderScore, founderTrace, evergreen, status, resultsJson)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL)`,
    )
      .bind(
        id,
        now,
        now,
        String(body.slug),
        String(body.title),
        body.description != null ? String(body.description) : '',
        String(body.featType),
        body.voiceTypeSplit != null ? j(body.voiceTypeSplit) : null,
        String(body.difficulty),
        j(body.targetItems),
        typeof body.targetScore === 'number' ? body.targetScore : 70,
        body.hearItUrl != null ? String(body.hearItUrl) : null,
        String(body.startsAt),
        String(body.endsAt),
        body.rewardBadgeId != null ? String(body.rewardBadgeId) : null,
        typeof body.founderScore === 'number' ? body.founderScore : null,
        body.founderTrace != null ? j(body.founderTrace) : null,
        body.evergreen === true || body.evergreen === 1 ? 1 : 0,
        typeof body.status === 'string' ? body.status : 'queued',
      )
      .run()
  } catch (err) {
    console.error('[weekly] create failed', err)
    return respond({ error: 'Could not create (slug taken?)' }, { status: 400 })
  }
  return respond({ id }, { status: 201 })
}

/** Admin: patch a challenge (incl. seeding founderScore/Trace). */
async function updateWeekly(
  id: string,
  request: Request,
  env: Env,
): Promise<Response> {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return respond({ error: 'Invalid JSON' }, { status: 400 })
  }
  const sets: string[] = []
  const binds: SqlValue[] = []
  for (const [key, value] of Object.entries(body)) {
    if (!WEEKLY_WRITE_COLS.has(key)) continue
    sets.push(`"${key}" = ?`)
    if (key === 'evergreen') binds.push(value === true || value === 1 ? 1 : 0)
    else if (
      key === 'voiceTypeSplit' ||
      key === 'targetItems' ||
      key === 'founderTrace'
    )
      binds.push(typeof value === 'string' ? value : JSON.stringify(value))
    else binds.push(value as SqlValue)
  }
  if (sets.length === 0) return respond({ error: 'No fields' }, { status: 400 })
  // A closed challenge is a record: its podium was snapshotted and its
  // badges granted. Set active again it would run a second time on top of
  // that record — the first run's scores on the new board, and at the next
  // close either the podium overwritten (by rotation) or the snapshot
  // skipped (by hand). Encore clones a challenge to run it again.
  if (body.status === 'active') {
    const current = await env.DB.prepare(
      `SELECT resultsJson FROM weeklyChallenges WHERE id = ?`,
    )
      .bind(id)
      .first<{ resultsJson: string | null }>()
    if (current && current.resultsJson !== null) {
      return respond(
        {
          error:
            'A closed challenge keeps its record; run it again as an Encore',
        },
        { status: 409 },
      )
    }
  }
  sets.push(`"updatedAt" = ?`)
  binds.push(new Date().toISOString())
  binds.push(id)
  await env.DB.prepare(
    `UPDATE weeklyChallenges SET ${sets.join(', ')} WHERE id = ?`,
  )
    .bind(...binds)
    .run()

  // Closing by hand has to snapshot the board too.
  //
  // `closeWeekly` is the only thing that ever writes `resultsJson`, and until
  // now only the lazy rotation in `handleWeeklyActive` called it. A row closed
  // through this endpoint therefore reached the archive with its top three
  // missing, and nothing would ever fill them in later.
  if (body.status === 'closed') {
    const row = await env.DB.prepare(
      `SELECT * FROM weeklyChallenges WHERE id = ?`,
    )
      .bind(id)
      .first<WeeklyRow>()
    // Only the first close counts. Re-closing an already-closed row would
    // recompute the board from whatever the scores table holds today, which
    // is not what was true when the challenge ended.
    if (row && row.resultsJson === null) await closeWeekly(row, env)
  }

  return respond({ ok: true })
}

// ── Demo song (Karaoke Night) ────────────────────────────────────────
//
// Not a generic CRUD entity: reads are public and unauthenticated (the
// Karaoke page fetches this before anyone signs in) while writes are
// admin-only, which the TABLES allowlist has no way to express. The
// shipped `public/karaoke-demo-song.json` stays the fallback, so an
// absent row, a parked row or an unreachable API all degrade to the demo
// that ships with the build rather than to a broken page.

/**
 * Every demo the Karaoke page should offer.
 *
 * Public reads see live rows only, so parking one takes it off the page
 * without deleting anything. The studio sees all of them, because a list
 * that hides what you parked is a list you cannot un-park from.
 *
 * `createdAt` order, not alphabetical: the original demo stays first, so
 * adding a song never moves the one a first-time visitor is meant to sing.
 */
async function handleDemoSongList(
  request: Request,
  env: Env,
): Promise<Response> {
  if (request.method !== 'GET') {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  const admin = await isAdmin(request, env)
  const { results } = await env.DB.prepare(
    admin
      ? `SELECT * FROM demoSongs ORDER BY createdAt ASC`
      : `SELECT * FROM demoSongs WHERE active = 1 ORDER BY createdAt ASC`,
  ).all<DemoSongRow>()
  return respond({ songs: (results ?? []).map(publicDemoSong) })
}

async function handleDemoSong(
  url: URL,
  request: Request,
  env: Env,
): Promise<Response> {
  const slug = normalizeDemoSlug(url.searchParams.get('slug'))
  if (slug === null) {
    return respond({ error: 'Invalid slug' }, { status: 400 })
  }

  if (request.method === 'GET') {
    // `active = 1` only for the public read: a parked row must look exactly
    // like no row, so the client falls through to the shipped manifest.
    const admin = await isAdmin(request, env)
    const row = await env.DB.prepare(
      admin
        ? `SELECT * FROM demoSongs WHERE slug = ?`
        : `SELECT * FROM demoSongs WHERE slug = ? AND active = 1`,
    )
      .bind(slug)
      .first<DemoSongRow>()
    return respond({ song: row ? publicDemoSong(row) : null })
  }

  if (request.method !== 'PUT') {
    return respond({ error: 'Not found' }, { status: 404 })
  }
  if (!(await isAdmin(request, env, true))) {
    return respond({ error: 'Admin key required' }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return respond({ error: 'Invalid JSON' }, { status: 400 })
  }
  if (typeof body.title !== 'string' || body.title.trim() === '') {
    return respond({ error: 'Missing field: title' }, { status: 400 })
  }
  if (typeof body.artist !== 'string' || body.artist.trim() === '') {
    return respond({ error: 'Missing field: artist' }, { status: 400 })
  }

  const existing = await env.DB.prepare(
    `SELECT * FROM demoSongs WHERE slug = ?`,
  )
    .bind(slug)
    .first<DemoSongRow>()

  const now = new Date().toISOString()
  const values = demoSongValues(body)
  const revision = nextLyricsRevision(
    existing,
    values.lyricsUrl as string | null,
    values.lyricsText as string | null,
  )

  if (existing === null) {
    await env.DB.prepare(
      `INSERT INTO demoSongs
        (id, createdAt, updatedAt, slug, ${DEMO_SONG_FIELDS.join(', ')}, lyricsRevision)
       VALUES (?,?,?,?,${DEMO_SONG_FIELDS.map(() => '?').join(',')},?)`,
    )
      .bind(
        crypto.randomUUID(),
        now,
        now,
        slug,
        ...DEMO_SONG_FIELDS.map((f) => values[f]),
        revision,
      )
      .run()
  } else {
    await env.DB.prepare(
      `UPDATE demoSongs SET ${DEMO_SONG_FIELDS.map((f) => `"${f}" = ?`).join(', ')},
        lyricsRevision = ?, updatedAt = ? WHERE slug = ?`,
    )
      .bind(...DEMO_SONG_FIELDS.map((f) => values[f]), revision, now, slug)
      .run()
  }

  const saved = await env.DB.prepare(`SELECT * FROM demoSongs WHERE slug = ?`)
    .bind(slug)
    .first<DemoSongRow>()
  return respond({ song: saved ? publicDemoSong(saved) : null })
}

async function handleWeekly(
  url: URL,
  request: Request,
  env: Env,
): Promise<Response> {
  const segments = url.pathname.replace(/^\/api\/weekly\/?/, '').split('/')
  const sub = segments[0]
  const action = segments[1] ?? ''
  const method = request.method

  // ── Admin writes ──
  if (method === 'POST' && sub === '') {
    if (!(await isAdmin(request, env, true)))
      return respond({ error: 'Admin key required' }, { status: 403 })
    return createWeekly(request, env)
  }
  // Award the podium of a challenge that closed before badges existed. Add
  // `?dryRun=1` to see who would be awarded without writing anything.
  if (method === 'POST' && sub !== '' && action === 'reaward') {
    if (!(await isAdmin(request, env, true)))
      return respond({ error: 'Admin key required' }, { status: 403 })
    return reawardWeekly(sub, url, env)
  }
  if (
    method === 'PATCH' &&
    sub !== '' &&
    sub !== 'board' &&
    sub !== 'archive'
  ) {
    if (!(await isAdmin(request, env, true)))
      return respond({ error: 'Admin key required' }, { status: 403 })
    return updateWeekly(sub, request, env)
  }
  if (method === 'DELETE' && sub !== '') {
    if (!(await isAdmin(request, env, true)))
      return respond({ error: 'Admin key required' }, { status: 403 })
    await env.DB.prepare(`DELETE FROM weeklyChallenges WHERE id = ?`)
      .bind(sub)
      .run()
    return respond({ ok: true })
  }

  // ── Admin: list ALL rows (incl. queued) for the authoring page ──
  if (method === 'GET' && sub === 'all') {
    if (!(await isAdmin(request, env, true)))
      return respond({ error: 'Admin key required' }, { status: 403 })
    const { results } = await env.DB.prepare(
      `SELECT * FROM weeklyChallenges ORDER BY startsAt DESC LIMIT 200`,
    ).all<WeeklyRow>()
    return respond({ challenges: results ?? [] })
  }

  // ── Public reads ──
  if (method === 'GET' && (sub === '' || sub === 'active')) {
    return handleWeeklyActive(env)
  }
  if (method === 'GET' && sub === 'board') {
    return handleWeeklyBoard(url, request, env)
  }
  if (method === 'GET' && sub === 'archive') {
    return handleWeeklyArchive(request, env)
  }

  return respond({ error: 'Not found' }, { status: 404 })
}

// ── Router ───────────────────────────────────────────────────────────

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    if (!originAllowed(request, env)) {
      return respond({ error: 'Origin not allowed' }, { status: 403 })
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: PREFLIGHT_HEADERS })
    }
    // An app below the version floor is refused here, before any route, and
    // the floor's check route answers here too (app-floor.ts).
    const floorAnswer = appFloorAnswer(request, env, respondNoStore)
    if (floorAnswer !== null) return floorAnswer
    let response: Response
    try {
      response = await handleRequest(request, env, ctx)
    } catch (err) {
      if (err instanceof AccountSuspendedError) {
        response = accountSuspendedResponse(respond)
      } else if (err instanceof ManagedTestAccountInactiveError) {
        response = managedTestAccountErrorResponse(respond, err)
      } else if (err instanceof MalformedPathSegmentError) {
        // A broken percent-escape in an id the URL carried (path-segment.ts):
        // the request is wrong, and no retry makes it right.
        response = respond({ error: 'Malformed path' }, { status: 400 })
      } else {
        // Without this boundary an unhandled throw returns Cloudflare's error
        // page with no CORS headers, which the browser surfaces to the app as
        // an opaque "Failed to fetch". Log it (visible via `wrangler tail`) and
        // return a CORS-bearing 500 so the client sees a real error instead.
        console.error('[db-worker] unhandled error:', err)
        response = respond({ error: 'Internal server error' }, { status: 500 })
      }
    }
    await finalizeAdminDiagnostics(request, env, response.status)
    return response
  },

  // Cron (wrangler.jsonc "triggers"), every 6 hours:
  //  - billing reconciliation — the safety net for lost Stripe webhook
  //    deliveries (see reconcileBilling); a no-op wherever Stripe isn't
  //    configured.
  //  - the weekly league cut — applies promotions/relegations exactly once
  //    per ISO week (leagueMeta.lastCutWeekStart is the idempotency marker;
  //    the other ~27 ticks a week no-op). Each swallows its own errors so
  //    one can never starve the other.
  // A second cron, once a day, runs only the mail of every open report
  // (report-digest.ts), which never throws.
  async scheduled(
    controller: ScheduledController,
    env: Env,
    _ctx: ExecutionContext,
  ): Promise<void> {
    if (controller.cron === DIAGNOSTICS_SWEEP_CRON) {
      try {
        await runDiagnosticsSweep(env)
      } catch (error) {
        console.error('[cron] diagnostics sweep failed:', error)
      }
      return
    }
    if (controller.cron === REPORT_DIGEST_CRON) {
      await runReportDigest(env)
      try {
        // The week's challenge moves on when somebody asks for it, so the
        // mail asks the way the app does.
        await runPracticeMails(env, {
          challenge: () => resolveActiveWeekly(env),
        })
      } catch (error) {
        console.error('[cron] practice mails failed:', error)
      }
      return
    }
    await runWeeklyLeagueCut(env)
    // Nothing removes an authSessions row except an explicit sign-out, so
    // without this the table grows by a row per sign-in forever and the
    // account's device list fills with dead entries that "sign out this
    // device" cannot remove — there is nothing left to revoke. Swallows its
    // own errors, like the league cut above and every sweep below, so one
    // sweep can never starve another.
    try {
      await sweepExpiredSessions(env.DB, TOKEN_TTL_SECONDS)
    } catch (error) {
      console.error('[cron] session sweep failed:', error)
    }
    // An email's record of the month's free song is for that month only, so
    // its code is kept a month at most (free-song-email.ts).
    try {
      await sweepFreeSongEmails(env.DB, Date.now())
    } catch (error) {
      console.error('[cron] free song email sweep failed:', error)
    }
    // Funnel rows, click ids, rate-limit counters and closed promo codes'
    // email records, each kept only as long as the privacy notice says
    // (funnel-retention.ts). Bounded per tick; a backlog drains over several.
    try {
      const { config, problems } = retentionConfig(env)
      for (const problem of problems) {
        console.warn(`[cron] retention config: ${problem}`)
      }
      const swept = await sweepFunnelRetention(env.DB, config, Date.now())
      console.log('[cron] retention sweep:', JSON.stringify(swept))
    } catch (error) {
      console.error('[cron] retention sweep failed:', error)
    }
    // What a request left unfinished of a purchase's confirmation mail or a
    // withdrawal: the refund, Stripe's later word on it, the acknowledgement
    // (withdrawal.ts). Safe to run while a request is at work.
    try {
      await sweepWithdrawals(env, Date.now())
    } catch (error) {
      console.error('[cron] withdrawal sweep failed:', error)
    }
    // The Stripe events the webhook missed in the last 30 days: purchases,
    // refunds and disputes, applied through the webhook's own handler
    // (billing.ts, reconcileBilling; stripe-sweep.ts). It alerts the owner
    // itself when it cannot finish.
    try {
      await reconcileBilling(env)
    } catch (error) {
      console.error('[cron] billing reconcile failed:', error)
    }
    // The published price list, should a price have changed since anybody last
    // read it (price-list.ts).
    try {
      await refreshPriceList(env)
    } catch (error) {
      console.error('[cron] price list failed:', error)
    }
    // The subscription periods the server had to ask RevenueCat about, since
    // no webhook told it (revenuecat-check.ts): the owner hears of each once.
    try {
      await reportUnheardPeriods(env, Date.now())
    } catch (error) {
      console.error('[cron] unheard purchases report failed:', error)
    }
  },
}

async function handleRequest(
  request: Request,
  env: Env,
  ctx?: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url)

  if (
    url.pathname === '/robots.txt' &&
    (request.method === 'GET' || request.method === 'HEAD')
  ) {
    return new Response(
      request.method === 'HEAD' ? null : PRICE_LIST_ROBOTS_TXT,
      {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      },
    )
  }

  const testingAccountResponse = await handleTestingAccountRequest(
    request,
    env,
    url,
    respondNoStore,
  )
  if (testingAccountResponse !== null) return testingAccountResponse

  if (url.pathname === '/api/admin/user-suspension') {
    return handleUserSuspension(
      request,
      env,
      respond,
      await isAdmin(request, env, true),
    )
  }

  if (url.pathname === '/api/admin/score-visibility') {
    return handleScoreVisibility(
      request,
      env,
      respondNoStore,
      await isAdmin(request, env, true),
    )
  }

  // The daily mail of open reports, sent now (report-digest.ts).
  const digestResponse = await handleReportDigestAdmin(
    request,
    url,
    env,
    respondNoStore,
    () => resolveTrackedAdmin(request, env, 'admin'),
  )
  if (digestResponse !== null) return digestResponse

  // Operational diagnostics sweep, run on demand (diagnostics-sweep.ts).
  const diagnosticsSweepResponse = await handleDiagnosticsSweepAdmin(
    request,
    url,
    env,
    respondNoStore,
    () => resolveTrackedAdmin(request, env, 'admin'),
  )
  if (diagnosticsSweepResponse !== null) return diagnosticsSweepResponse

  // Reports, takedowns and the name audit (reports.ts).
  const moderationResponse = await handleModerationAdmin(
    request,
    url,
    env,
    respondNoStore,
    () => resolveTrackedAdmin(request, env, 'admin'),
  )
  if (moderationResponse !== null) return moderationResponse

  // Product-update consent and the unsubscribe link from an email. Ahead of
  // handleAuth for the same reason as the routes below it: newsletter.ts
  // imports auth.ts, never the reverse.
  const newsletterResponse = await handleNewsletterRoute(
    request,
    env,
    url.pathname,
    respondNoStore,
    // Lazy: only the two admin routes ask, and the public unsubscribe link
    // should not pay for an Access JWT verification.
    () => isAdmin(request, env, true),
  )
  if (newsletterResponse) return newsletterResponse

  const practiceMailResponse = await handlePracticeMailRoute(
    request,
    env,
    url.pathname,
    respondNoStore,
  )
  if (practiceMailResponse) return practiceMailResponse

  // Mail owed to every account holder, whatever they said about the
  // newsletter. Both routes are admin-only; see account-notices.ts.
  const noticeResponse = await handleAccountNoticeRoute(
    request,
    env,
    url.pathname,
    respondNoStore,
    () => isAdmin(request, env, true),
  )
  if (noticeResponse) return noticeResponse

  // One more confirm link for accounts that never confirmed their address.
  // Both routes are admin-only; see confirm-reminders.ts.
  const reminderResponse = await handleConfirmReminderRoute(
    request,
    env,
    url.pathname,
    respondNoStore,
    () => isAdmin(request, env, true),
  )
  if (reminderResponse) return reminderResponse

  // Sample renders of the sign-up mails, on the dev worker only. Ahead of
  // handleAuth for the same reason as the routes around it: email-preview
  // imports auth.ts, never the reverse.
  const previewResponse = handleEmailPreview(request, env, url.pathname)
  if (previewResponse) return previewResponse

  // Ahead of handleAuth so the import runs one way: twofa-routes imports
  // auth.ts for getAuth and the session issuer, and auth.ts never imports it.
  const twofaResponse = await handleTwofaRoute(
    request,
    env,
    url.pathname,
    respond,
  )
  if (twofaResponse) return twofaResponse

  const passkeyResponse = await handlePasskeyRoute(
    request,
    env,
    url.pathname,
    respond,
  )
  if (passkeyResponse) return passkeyResponse

  // Ahead of handleAuth for the same reason as the two above: apple-routes
  // imports auth.ts for the session issuer and the identity resolver, and
  // auth.ts imports only apple-auth.ts, which sits below both.
  const appleResponse = await handleAppleRoute(
    request,
    env,
    url.pathname,
    respond,
  )
  if (appleResponse) return appleResponse

  const authResponse = await handleAuth(
    request,
    env,
    url.pathname,
    respond,
    ctx,
  )
  if (authResponse) return authResponse

  const billingResponse = await handleBilling(
    request,
    env,
    url.pathname,
    respond,
  )
  if (billingResponse) return billingResponse

  // Resolved once for the whole request: several routes below want the
  // identity twice over, for the rate-limit bucket and again for the query
  // scope. getAuth returns null without touching D1 when there is no Bearer
  // header, so the anonymous paths (the Mirror funnel beacon especially) pay
  // nothing for it.
  const auth = await getAuth(request, env)

  const isPremiumAdminRoute =
    url.pathname.startsWith('/api/admin/premium-backgrounds') ||
    url.pathname.startsWith('/api/admin/supporter-groups') ||
    url.pathname.startsWith('/api/admin/premium-background-capabilities')
  if (isPremiumAdminRoute) {
    const adminResolution = await resolveTrackedAdmin(request, env, 'admin')
    if (
      adminResolution.authorized &&
      request.method !== 'GET' &&
      request.method !== 'HEAD' &&
      request.method !== 'OPTIONS'
    ) {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    const premiumAdminResponse = await handlePremiumBackgroundAdminRequest(
      request,
      env,
      url,
      {
        admin: adminResolution.authorized,
        auditActor:
          adminResolution.accessIdentity === null
            ? { actorId: null, actorType: 'admin-key' }
            : {
                actorId: adminResolution.accessIdentity.subject,
                actorType: 'access',
              },
        corsHeaders: CORS,
        respond: respondNoStore,
      },
    )
    if (premiumAdminResponse !== null) return premiumAdminResponse
  }

  const premiumBackgroundResponse = await handlePremiumBackgroundRequest(
    request,
    env,
    url,
    auth,
    CORS,
  )
  if (premiumBackgroundResponse !== null) return premiumBackgroundResponse

  const isGuidedRoute =
    url.pathname.startsWith('/api/guided-exercises') ||
    url.pathname.startsWith('/api/guided-media') ||
    url.pathname.startsWith('/api/guided-paths') ||
    url.pathname.startsWith('/api/admin/guided-')
  if (isGuidedRoute) {
    const isGuidedAdminOnly =
      url.pathname.startsWith('/api/admin/guided-') ||
      (request.method !== 'GET' && request.method !== 'HEAD')
    if (
      request.method !== 'GET' &&
      request.method !== 'HEAD' &&
      request.method !== 'OPTIONS'
    ) {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    const guidedResponse = await handleGuidedExerciseRequest(
      request,
      env,
      url,
      {
        admin: await isAdmin(request, env, isGuidedAdminOnly),
        corsHeaders: CORS,
        respond,
      },
    )
    if (guidedResponse !== null) return guidedResponse
  }

  if (url.pathname === '/api/admin/session') {
    return handleAdminSession(request, env)
  }

  // Find Your Pitch's runtime publish state: the public read the site and
  // the lesson pages make, and the Content Studio's writes and history
  // behind it (lesson-state-routes.ts). Writes are rate-limited like the
  // generic CRUD path.
  if (isLessonStatePath(url.pathname)) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    return handleLessonStateRequest(request, env, url, {
      respond,
      admin: () => resolveTrackedAdmin(request, env, 'admin'),
    })
  }

  // The owner's switches for experimental features: the public read every
  // page makes at startup, and the console's admin read and write behind it
  // (experimental-feature-routes.ts). Writes are rate-limited like the
  // generic CRUD path.
  if (isExperimentalFeaturePath(url.pathname)) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    return handleExperimentalFeatureRequest(request, env, url, {
      respond,
      admin: () => resolveTrackedAdmin(request, env, 'admin'),
    })
  }

  // Admin-authored Party Games content packs (Kviz na Eks & Bez Filtera):
  // public version-filtered published feed + admin draft/publish CMS routes.
  if (isPartyGamePacksPath(url.pathname)) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    return handlePartyGamePacksRequest(request, env, url, {
      respond,
      admin: () => resolveTrackedAdmin(request, env, 'admin'),
    })
  }

  // What the public plays, in sums for the admin. The rooms write the rows
  // through the PartyAnalytics entrypoint, never over HTTP.
  if (isPartyGameAnalyticsPath(url.pathname)) {
    return handlePartyGameAnalyticsRequest(request, env, url, {
      respond,
      admin: () => resolveTrackedAdmin(request, env, 'admin'),
    })
  }

  if (url.pathname === '/api/leaderboard' && request.method === 'GET') {
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'leaderboard',
    )
    if (!rl.allowed) return rateLimited(rl)
    return handleLeaderboard(url, auth, env)
  }

  if (url.pathname === '/api/mirror/event' && request.method === 'POST') {
    return handleMirrorEvent(request, env)
  }

  if (url.pathname === '/api/league/me' && request.method === 'GET') {
    if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
    return respond(await getLeagueMe(env, auth.userId))
  }

  // Supporter perks. Legacy cosmetic grants remain shared/email-keyed; app
  // feature access is environment-local and resolved from supporter groups.
  if (url.pathname === '/api/perks/me' && request.method === 'GET') {
    if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
    const [perks, features] = await Promise.all([
      getPerksForUser(env, auth.userId),
      resolveSupporterFeatureAccess(env, auth.userId),
    ])
    return respond({ features, perks })
  }

  // Everything one grant pass reads, in one request. See handleGrantContext.
  if (url.pathname === '/api/me/grant-context' && request.method === 'GET') {
    if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
    return handleGrantContext(auth, env, respond)
  }

  // Every changed achievement row in one request. Must be matched before the
  // generic /api/<entity>/<id> route below, which would read "bulk" as an id.
  if (
    url.pathname === '/api/userAchievements/bulk' &&
    request.method === 'POST'
  ) {
    if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'achievement-write',
    )
    if (!rl.allowed) return rateLimited(rl)
    return handleAchievementBulk(request, auth, env, respond)
  }

  // Same shape, same reason, same ordering constraint: "bulk" must not reach
  // the generic /api/<entity>/<id> route below.
  if (url.pathname === '/api/userBadges/bulk' && request.method === 'POST') {
    if (!auth) return respond({ error: 'Unauthorized' }, { status: 401 })
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'achievement-write',
    )
    if (!rl.allowed) return rateLimited(rl)
    return handleBadgeBulk(request, auth, env, respond)
  }

  // Both friend routes require a token, so bucket them by the user like every
  // other authenticated write (rateLimitSubject). Keying by IP made a choir
  // rehearsal or a school music lab share one budget: ten code fetches for the
  // whole building, and the 429 lands on whoever swaps codes last.
  if (url.pathname === '/api/friends/code' && request.method === 'GET') {
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'friend-code',
    )
    if (!rl.allowed) return rateLimited(rl)
    return handleFriendCode(auth, env, respond)
  }

  if (url.pathname === '/api/friends/redeem' && request.method === 'POST') {
    // Codes are 8 chars from a 32-symbol alphabet, so guessing is hopeless —
    // but a cap stops anyone trying, and stops a redeem loop spamming follows.
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'friend-redeem',
    )
    if (!rl.allowed) return rateLimited(rl)
    return handleFriendRedeem(auth, request, env, respond)
  }

  // The rest of the friend graph. Reading your own pending requests is a
  // plain read; the three writes share the redeem bucket, since they are the
  // same kind of action against the same table and a caller who is being
  // told to slow down should not be able to switch verbs and continue.
  if (url.pathname === '/api/friends/requests' && request.method === 'GET') {
    return handleFriendRequests(auth, env, respond)
  }

  if (
    url.pathname === '/api/friends/request' ||
    url.pathname === '/api/friends/accept' ||
    url.pathname === '/api/friends/remove'
  ) {
    if (request.method !== 'POST') {
      return respond({ error: 'Method not allowed' }, { status: 405 })
    }
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'friend-redeem',
    )
    if (!rl.allowed) return rateLimited(rl)
    if (url.pathname === '/api/friends/request') {
      return handleFriendRequest(auth, request, env, respond)
    }
    if (url.pathname === '/api/friends/accept') {
      return handleFriendAccept(auth, request, env, respond)
    }
    return handleFriendRemove(auth, request, env, respond)
  }

  // Reporting and blocking (reports.ts, blocks.ts). Each write has a bucket
  // of its own, so a singer slowed down on one is not slowed on the other.
  if (url.pathname === '/api/reports') {
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'content-report',
    )
    if (!rl.allowed) return rateLimited(rl)
    const waitUntil = ctx?.waitUntil
    return handleReport(
      request,
      auth,
      env,
      respondNoStore,
      typeof waitUntil === 'function'
        ? (work) => waitUntil.call(ctx, work)
        : undefined,
    )
  }

  if (
    url.pathname === '/api/blocks' ||
    url.pathname.startsWith('/api/blocks/')
  ) {
    if (request.method !== 'GET') {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'user-block',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    return handleBlocks(request, url, auth, env, respondNoStore)
  }

  if (url.pathname === '/api/demo-songs') {
    return handleDemoSongList(request, env)
  }

  if (url.pathname === '/api/demo-song') {
    if (request.method !== 'GET' && request.method !== 'OPTIONS') {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    return handleDemoSong(url, request, env)
  }

  if (
    url.pathname === '/api/weekly' ||
    url.pathname.startsWith('/api/weekly/')
  ) {
    // /api/weekly writes are rate-limited like the generic CRUD path.
    if (request.method !== 'GET' && request.method !== 'OPTIONS') {
      const rl = await checkRateLimit(
        env.DB,
        rateLimitSubject(request, auth),
        'crud-write',
      )
      if (!rl.allowed) return rateLimited(rl)
    }
    return handleWeekly(url, request, env)
  }

  const match = url.pathname.match(/^\/api\/([A-Za-z]+)(?:\/([^/]+))?$/)
  if (!match) return respond({ error: 'Not found' }, { status: 404 })

  const entity = match[1]
  const def = TABLES[entity]
  if (!def)
    return respond({ error: `Unknown entity: ${entity}` }, { status: 404 })

  const sub = match[2] ? decodePathSegment(match[2]) : undefined

  // A table whose rows only make sense in sets the generic handlers cannot
  // see. Answer before the rate limiter so the refusal is cheap and constant.
  if (def.writeRoute !== undefined && request.method !== 'GET') {
    return respond(
      { error: `Use ${def.writeRoute} to change ${entity}` },
      { status: 405 },
    )
  }

  // Per-user (per-IP when anonymous) write rate limit on mutations — bounds
  // scripted spam / unbounded row creation. (Volumetric DDoS is absorbed at
  // the Cloudflare edge.)
  if (
    request.method === 'POST' ||
    request.method === 'PATCH' ||
    request.method === 'DELETE'
  ) {
    const rl = await checkRateLimit(
      env.DB,
      rateLimitSubject(request, auth),
      'crud-write',
    )
    if (!rl.allowed) return rateLimited(rl)
  }

  if (sub === 'count' && request.method === 'GET') {
    return handleList(
      entity,
      def,
      url,
      auth,
      env,
      true,
      await isAdmin(request, env),
    )
  }

  if (sub === undefined) {
    if (request.method === 'GET')
      return handleList(
        entity,
        def,
        url,
        auth,
        env,
        false,
        await isAdmin(request, env),
      )
    if (request.method === 'POST')
      return handleCreate(entity, def, request, auth, env)
    return respond({ error: 'Method not allowed' }, { status: 405 })
  }

  if (request.method === 'GET')
    return handleGetById(
      entity,
      def,
      sub,
      auth,
      env,
      await isAdmin(request, env),
    )
  if (request.method === 'PATCH')
    return handleUpdate(entity, def, sub, request, auth, env)
  if (request.method === 'DELETE')
    return handleDelete(entity, def, sub, request, auth, env)
  return respond({ error: 'Method not allowed' }, { status: 405 })
}
