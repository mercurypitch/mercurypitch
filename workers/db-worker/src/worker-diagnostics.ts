// ============================================================
// Worker diagnostics — structured operational telemetry and admin request log
// ============================================================
//
// Leaf module: imports only from ./email so route handlers and entrypoints
// can emit structured operational logs and persist admin request records
// without introducing import cycles.

import { maskAddresses, maskEmail } from './email'

export const DEFAULT_AXIOM_EDGE_URL = 'https://eu-central-1.aws.edge.axiom.co'

const AXIOM_INGEST_TIMEOUT_MS = 5_000
const MAX_METHOD_LEN = 16
const MAX_PATH_LEN = 256
const MAX_DETAIL_LEN = 256
const MAX_ACTOR_ID_LEN = 256

/** Narrow structural subset of Worker bindings needed by diagnostics helpers. */
export interface DiagnosticsEnv {
  DB?: D1Database
  AXIOM_API_TOKEN?: string
  AXIOM_EDGE_URL?: string
  AXIOM_DATASET?: string
}

/** Narrow structural identity shape matching Cloudflare Access verification. */
export interface DiagnosticsIdentity {
  subject: string
  kind: 'user' | 'service'
}

export type DiagnosticLevel = 'info' | 'warn' | 'error'

export type RateLimitChecker = (
  db: D1Database,
  key: string,
  endpoint: string,
) => Promise<{ allowed: boolean }>

export interface DiagnosticEventInput {
  diagEvent: string
  level?: DiagnosticLevel
  actorType?: string
  actorId?: string | null
  method?: string
  path?: string
  status?: number
  ip?: string | null
  ipPrefix?: string | null
  detail?: string | null
  meta?: Record<string, string | number | boolean | null>
}

export interface DiagnosticEventRecord {
  ts: string
  level: DiagnosticLevel
  diagEvent: string
  actorType?: string
  actorId?: string | null
  method?: string
  path?: string
  status?: number
  ipPrefix?: string | null
  detail?: string | null
  meta?: Record<string, string | number | boolean | null>
}

export interface AxiomIngestResult {
  ok: boolean
  skipped?: boolean
  status?: number
}

export interface AdminRequestLogInput {
  request: Request
  authorized: boolean
  accessIdentity: DiagnosticsIdentity | null
  accessIsConfigured: boolean
  /** True when a matching static admin key was refused under ACCESS_STRICT=1. */
  strictKeyRejected?: boolean
  status?: number
  detail?: string | null
  nowMs?: number
  /** Optional D1 rate-limit checker that bounds refused admin log inserts. */
  checkRateLimit?: RateLimitChecker
}

function expandIpv6Hextets(addr: string): string[] | null {
  const lower = addr.toLowerCase()
  const halves = lower.split('::')
  if (halves.length > 2) return null

  const parseSide = (part: string): string[] | null => {
    if (part === '') return []
    const pieces = part.split(':')
    const out: string[] = []
    for (const piece of pieces) {
      if (piece.includes('.')) {
        const octets = piece.split('.').map(Number)
        if (
          octets.length !== 4 ||
          octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
        ) {
          return null
        }
        out.push(((octets[0] << 8) | octets[1]).toString(16))
        out.push(((octets[2] << 8) | octets[3]).toString(16))
      } else {
        out.push(piece)
      }
    }
    return out
  }

  const head = parseSide(halves[0] ?? '')
  const tail = halves.length === 2 ? parseSide(halves[1] ?? '') : []
  if (head === null || tail === null) return null

  const total = head.length + tail.length
  if (halves.length === 1 && total !== 8) return null
  if (halves.length === 2 && total > 8) return null

  const gap = halves.length === 2 ? 8 - total : 0
  const groups = [...head, ...Array<string>(gap).fill('0'), ...tail]
  if (groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) return null
  return groups.map((group) => group.padStart(4, '0'))
}

/**
 * Normalize a client IP for operational logs: IPv4 addresses are anonymized
 * to their `/24` prefix (`a.b.c.0/24`) and IPv6 addresses to their canonical
 * `/64` prefix (`xxxx:xxxx:xxxx:xxxx::/64`).
 */
export function diagnosticIpPrefix(
  rawIp: string | null | undefined,
): string | null {
  if (rawIp === null || rawIp === undefined) return null
  const trimmed = rawIp.trim()
  if (trimmed === '') return null
  const addr = trimmed.split('%')[0]?.trim() ?? ''
  if (addr === '') return null

  if (!addr.includes(':')) {
    const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(addr)
    if (match === null) return null
    const octets = match.slice(1).map(Number)
    if (octets.some((n) => n < 0 || n > 255)) return null
    return `${octets[0]}.${octets[1]}.${octets[2]}.0/24`
  }

  const groups = expandIpv6Hextets(addr)
  if (groups === null) return null
  return `${groups.slice(0, 4).join(':')}::/64`
}

function maskField(value: string): string {
  const masked = maskAddresses(value)
  if (value.includes('@') && masked === value) {
    return maskEmail(value)
  }
  return masked
}

function maskMeta(
  meta: Record<string, string | number | boolean | null>,
): Record<string, string | number | boolean | null> {
  const out: Record<string, string | number | boolean | null> = {}
  for (const [key, value] of Object.entries(meta)) {
    out[key] = typeof value === 'string' ? maskField(value) : value
  }
  return out
}

/**
 * Mask any email addresses appearing in URL path segments (whether literal or
 * percent-encoded) and clamp the result to `MAX_PATH_LEN`.
 */
export function sanitizeDiagnosticPath(rawPath: string): string {
  const sanitized = rawPath
    .split('/')
    .map((segment) => {
      if (segment === '') return ''
      let decoded = segment
      try {
        decoded = decodeURIComponent(segment)
      } catch {
        // Keep malformed percent-escapes verbatim so masking still runs.
      }
      return maskField(decoded)
    })
    .join('/')
  return sanitized.slice(0, MAX_PATH_LEN)
}

/** Format epoch milliseconds as canonical SQLite UTC `YYYY-MM-DD HH:MM:SS`. */
export function formatSqliteTimestamp(nowMs: number): string {
  return new Date(nowMs).toISOString().slice(0, 19).replace('T', ' ')
}

function resolveDiagnosticIpPrefix(
  input: DiagnosticEventInput,
): string | null | undefined {
  if (input.ipPrefix !== undefined) return input.ipPrefix
  if (input.ip !== undefined) return diagnosticIpPrefix(input.ip)
  return undefined
}

function maskOptionalField(
  value: string | null | undefined,
  maxLen: number,
): string | null {
  if (value === undefined || value === null) return null
  return maskField(value).slice(0, maxLen)
}

function emitDiagnosticLine(level: DiagnosticLevel, line: string): void {
  if (level === 'error') {
    console.error(line)
  } else if (level === 'warn') {
    console.warn(line)
  } else {
    console.log(line)
  }
}

/**
 * Emit a single structured `[diagnostics] {...}` log line. Any email addresses
 * appearing in `actorId`, `detail`, or `meta` are masked before emission.
 */
export function logDiagnosticEvent(
  input: DiagnosticEventInput,
  nowMs: number = Date.now(),
): DiagnosticEventRecord {
  const level: DiagnosticLevel = input.level ?? 'info'
  const ipPrefix = resolveDiagnosticIpPrefix(input)

  const record: DiagnosticEventRecord = {
    ts: new Date(nowMs).toISOString(),
    level,
    diagEvent: input.diagEvent,
  }
  if (input.actorType !== undefined) record.actorType = input.actorType
  if (input.actorId !== undefined) {
    record.actorId = maskOptionalField(input.actorId, MAX_ACTOR_ID_LEN)
  }
  if (input.method !== undefined) {
    record.method = input.method.slice(0, MAX_METHOD_LEN)
  }
  if (input.path !== undefined) {
    record.path = sanitizeDiagnosticPath(input.path)
  }
  if (input.status !== undefined) record.status = input.status
  if (ipPrefix !== undefined) record.ipPrefix = ipPrefix
  if (input.detail !== undefined) {
    record.detail = maskOptionalField(input.detail, MAX_DETAIL_LEN)
  }
  if (input.meta !== undefined) record.meta = maskMeta(input.meta)

  emitDiagnosticLine(level, `[diagnostics] ${JSON.stringify(record)}`)
  return record
}

/**
 * Best-effort batch ingest to Axiom over HTTPS. Skips quietly unless both
 * `AXIOM_API_TOKEN` and `AXIOM_DATASET` are configured, and never throws on
 * network or API failures.
 */
export async function ingestAxiomEvents(
  env: DiagnosticsEnv,
  events: readonly Record<string, unknown>[],
): Promise<AxiomIngestResult> {
  const token = env.AXIOM_API_TOKEN?.trim() ?? ''
  const dataset = env.AXIOM_DATASET?.trim() ?? ''
  if (token === '' || dataset === '' || events.length === 0) {
    return { ok: false, skipped: true }
  }
  const edgeBase = (
    env.AXIOM_EDGE_URL?.trim() || DEFAULT_AXIOM_EDGE_URL
  ).replace(/\/+$/, '')
  const endpoint = `${edgeBase}/v1/ingest/${encodeURIComponent(dataset)}`

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(events),
      signal: AbortSignal.timeout(AXIOM_INGEST_TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error(`[diagnostics] Axiom ingest rejected (${response.status})`)
      return { ok: false, status: response.status }
    }
    return { ok: true, status: response.status }
  } catch (err) {
    console.error(
      `[diagnostics] Axiom ingest failed: ${maskAddresses(String(err))}`,
    )
    return { ok: false }
  }
}

/**
 * True only when the request carries a non-empty `X-Admin-Key` header,
 * `Cf-Access-Jwt-Assertion` header, or `CF_Authorization` cookie.
 */
export function carriesAdminHeaderOrCookie(request: Request): boolean {
  const adminKey = request.headers.get('X-Admin-Key')
  if (adminKey !== null && adminKey.trim() !== '') return true

  const accessHeader = request.headers.get('Cf-Access-Jwt-Assertion')
  if (accessHeader !== null && accessHeader.trim() !== '') return true

  const cookie = request.headers.get('Cookie') ?? ''
  const match = /(?:^|;\s*)CF_Authorization=([^;]+)/.exec(cookie)
  return match !== null && match[1].trim() !== ''
}

async function allowRejectedLogInsert(
  db: D1Database,
  ipPrefix: string | null,
  strictKeyRejected: boolean,
  checkLimit: RateLimitChecker,
): Promise<boolean> {
  try {
    if (strictKeyRejected) {
      const strictCap = await checkLimit(
        db,
        ipPrefix ?? 'unknown',
        'admin-log-strict',
      )
      return strictCap.allowed
    }
    const perPrefix = await checkLimit(
      db,
      ipPrefix ?? 'unknown',
      'admin-log-ip',
    )
    if (!perPrefix.allowed) return false
    const globalCap = await checkLimit(db, 'global', 'admin-log-global')
    return globalCap.allowed
  } catch {
    // Partial test schemas may omit auth_ratelimit; allow best-effort insert.
    return true
  }
}

function resolveAdminActorType(input: AdminRequestLogInput): string {
  if (!input.authorized) {
    return input.strictKeyRejected ? 'rejected_strict_key' : 'rejected'
  }
  return input.accessIdentity !== null ? 'access' : 'admin_key'
}

interface AdminLogRowFields {
  actorType: string
  rawActorId: string | null
  maskedActorId: string | null
  method: string
  path: string
  status: number
  ipPrefix: string | null
  maskedDetail: string | null
}

async function persistAdminLogRow(
  db: D1Database,
  fields: AdminLogRowFields,
  nowMs: number,
): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO adminRequestLog
           (id, createdAt, actorType, actorId, method, path, status, ipPrefix, detail)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        crypto.randomUUID(),
        formatSqliteTimestamp(nowMs),
        fields.actorType,
        fields.maskedActorId,
        fields.method,
        fields.path,
        fields.status,
        fields.ipPrefix,
        fields.maskedDetail,
      )
      .run()
  } catch {
    // Best-effort: partial schemas in unit tests may omit adminRequestLog.
  }
}

function emitAdminOutcomeLog(
  input: AdminRequestLogInput,
  fields: AdminLogRowFields,
  nowMs: number,
): void {
  const base = {
    actorType: fields.actorType,
    method: fields.method,
    path: fields.path,
    status: fields.status,
    ipPrefix: fields.ipPrefix,
    detail: fields.maskedDetail,
  }
  if (!input.authorized) {
    logDiagnosticEvent(
      {
        ...base,
        diagEvent: 'admin_request_refused',
        level: 'warn',
        actorId: null,
      },
      nowMs,
    )
    return
  }
  if (input.accessIdentity === null && input.accessIsConfigured) {
    logDiagnosticEvent(
      {
        ...base,
        diagEvent: 'admin_key_fallback',
        level: 'warn',
        actorId: null,
      },
      nowMs,
    )
    return
  }
  if (
    fields.method !== 'GET' &&
    fields.method !== 'HEAD' &&
    fields.method !== 'OPTIONS'
  ) {
    logDiagnosticEvent(
      {
        ...base,
        diagEvent: 'admin_mutation',
        level: 'info',
        actorId: fields.rawActorId,
      },
      nowMs,
    )
  }
}

/**
 * Record an admin request outcome in `adminRequestLog` (best-effort, bounded
 * by column clamps and per-prefix/global rate limits for refused writes) and
 * emit a structured diagnostic event for refused requests, static key fallback
 * while Access is configured, or non-GET admin mutations.
 */
export async function recordAdminRequest(
  env: DiagnosticsEnv,
  input: AdminRequestLogInput,
): Promise<void> {
  const nowMs = input.nowMs ?? Date.now()
  const rawActorId =
    input.authorized && input.accessIdentity !== null
      ? input.accessIdentity.subject
      : null
  const fields: AdminLogRowFields = {
    actorType: resolveAdminActorType(input),
    rawActorId,
    maskedActorId: maskOptionalField(rawActorId, MAX_ACTOR_ID_LEN),
    method: input.request.method.toUpperCase().slice(0, MAX_METHOD_LEN),
    path: sanitizeDiagnosticPath(new URL(input.request.url).pathname),
    status: input.status ?? (input.authorized ? 200 : 403),
    ipPrefix: diagnosticIpPrefix(input.request.headers.get('CF-Connecting-IP')),
    maskedDetail: maskOptionalField(input.detail, MAX_DETAIL_LEN),
  }

  let shouldPersist = env.DB !== undefined
  if (
    env.DB !== undefined &&
    !input.authorized &&
    input.checkRateLimit !== undefined
  ) {
    shouldPersist = await allowRejectedLogInsert(
      env.DB,
      fields.ipPrefix,
      input.strictKeyRejected === true,
      input.checkRateLimit,
    )
  }
  if (shouldPersist && env.DB !== undefined) {
    await persistAdminLogRow(env.DB, fields, nowMs)
  }

  emitAdminOutcomeLog(input, fields, nowMs)
}
