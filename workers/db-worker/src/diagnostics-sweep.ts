// ============================================================
// Diagnostics sweep — periodic operational and data-integrity checks
// ============================================================
//
// Runs every 15 minutes via Cloudflare Cron Triggers (DIAGNOSTICS_SWEEP_CRON)
// and on demand via POST /api/admin/diagnostics-sweep. Evaluates read-only
// D1 consistency and throttle checks plus optional Cloudflare account audit
// log and D1 volume telemetry, publishes aggregate check summaries to Axiom,
// and sends per-condition cooldown-limited operator alerts when high-signal
// conditions or check errors occur.

import type { AdminResolution } from './access'
import type { Env } from './auth'
import type { AlertCandidate, DiagnosticCheckResult, DiagnosticCheckStatus, } from './diagnostics-cloudflare'
import { checkCloudflareAuditLogs, checkCloudflareD1Volume, } from './diagnostics-cloudflare'
import { mailSender, maskAddresses, sendOwnerAlert } from './email'
import { formatSqliteTimestamp, ingestAxiomEvents, logDiagnosticEvent, } from './worker-diagnostics'

export type { DiagnosticCheckResult, DiagnosticCheckStatus }

type Respond = (body: object | null, init?: ResponseInit) => Response

/** Cron expression for the 15-minute operational diagnostics sweep. */
export const DIAGNOSTICS_SWEEP_CRON = '*/15 * * * *'

/** Minimum time between repeated operator emails for the same check key. */
export const ALERT_COOLDOWN_MS = 24 * 60 * 60 * 1000

const TWENTY_MINUTES_MS = 20 * 60_000
const FIFTEEN_MINUTES_MS = 15 * 60_000
const PURCHASE_LOOKBACK_MS = 22 * 60_000
const PURCHASE_SETTLE_GRACE_MS = 2 * 60_000
const MFA_LOOKBACK_MS = 24 * 60 * 60 * 1000

const ADMIN_REFUSED_BURST_THRESHOLD = 5
const TWOFA_BUCKET_THRESHOLD = 2
const AUTH_BUCKET_THRESHOLD = 15
const RATELIMIT_CEILING_COUNT = 10
const EMAIL_CODE_VERIFY_CEILING_COUNT = 30

/** Exported so integration tests can pin EXPLAIN QUERY PLAN against the exact SQL. */
export const PURCHASE_WITHOUT_BILLING_EVENT_SQL = `SELECT COUNT(*) AS n
   FROM creditLedger l
  WHERE l.reason = 'purchase'
    AND l.createdAt >= ?
    AND l.createdAt <= ?
    AND l.delta > 0
    AND NOT EXISTS (
      SELECT 1 FROM billingEvents b
       WHERE b.id = CASE
         WHEN l.idempotencyKey LIKE 'evt:%' THEN substr(l.idempotencyKey, 5)
         ELSE l.idempotencyKey
       END
    )`

/** Exported so integration tests can pin EXPLAIN QUERY PLAN against the exact SQL. */
export const UNVERIFIED_MFA_ACCOUNTS_SQL = `SELECT COUNT(*) AS n
   FROM (
     SELECT userId FROM webauthnCredentials WHERE createdAt >= ?
     UNION
     SELECT userId FROM totpCredentials
      WHERE confirmedAt IS NOT NULL AND confirmedAt >= ?
   ) m
   CROSS JOIN users u ON u.id = m.userId
  WHERE u.emailVerified = 0`

/** Exported so integration tests can pin EXPLAIN QUERY PLAN against the exact SQL. */
export const ADMIN_KEY_UNDER_STRICT_SQL = `SELECT COUNT(*) AS n
   FROM adminRequestLog
  WHERE actorType IN ('admin_key', 'admin-key', 'rejected_strict_key')
    AND createdAt >= ?`

/** Exported so integration tests can pin EXPLAIN QUERY PLAN against the exact SQL. */
export const ADMIN_REFUSED_BURST_SQL = `SELECT COUNT(*) AS n
   FROM adminRequestLog
  WHERE actorType IN ('rejected', 'rejected_strict_key')
    AND createdAt >= ?`

export interface DiagnosticsSweepReport {
  ts: string
  issueCount: number
  errorCount: number
  checks: DiagnosticCheckResult[]
  axiomDelivered: boolean
  alertSent: boolean
}

function isMissingTableError(error: unknown): boolean {
  return /no such table/i.test(String(error))
}

function diagnosticsEnvLabel(env: Env): string {
  const origin = env.PUBLIC_API_ORIGIN?.trim() ?? ''
  if (origin === 'https://api.mercurypitch.com') return 'prod'
  if (origin.includes('api-dev')) return 'dev'
  return origin || 'local'
}

async function runDbCheck(
  name: string,
  notifyOwner: boolean,
  fn: () => Promise<Omit<DiagnosticCheckResult, 'name' | 'notifyOwner'>>,
): Promise<DiagnosticCheckResult> {
  try {
    return { name, notifyOwner, ...(await fn()) }
  } catch (error) {
    if (isMissingTableError(error)) {
      return {
        name,
        notifyOwner,
        status: 'skipped',
        count: 0,
        detail: 'table absent',
      }
    }
    return {
      name,
      notifyOwner,
      status: 'error',
      count: 0,
      detail: maskAddresses(String(error)),
    }
  }
}

async function checkPurchaseWithoutBillingEvent(
  db: D1Database,
  sinceIso: string,
  untilIso: string,
): Promise<DiagnosticCheckResult> {
  return runDbCheck('purchase_without_billing_event', true, async () => {
    const row = await db
      .prepare(PURCHASE_WITHOUT_BILLING_EVENT_SQL)
      .bind(sinceIso, untilIso)
      .first<{ n: number }>()
    const count = Number(row?.n ?? 0)
    return {
      status: count > 0 ? 'issue' : 'ok',
      count,
      ...(count > 0
        ? {
            detail: `${count} recent purchase ledger ${count === 1 ? 'row lacks' : 'rows lack'} a matching billingEvents record`,
          }
        : {}),
    }
  })
}

async function checkUnverifiedMfaAccounts(
  db: D1Database,
  sinceSqliteTs: string,
): Promise<DiagnosticCheckResult> {
  return runDbCheck('unverified_mfa_accounts', true, async () => {
    const row = await db
      .prepare(UNVERIFIED_MFA_ACCOUNTS_SQL)
      .bind(sinceSqliteTs, sinceSqliteTs)
      .first<{ n: number }>()
    const count = Number(row?.n ?? 0)
    return {
      status: count > 0 ? 'issue' : 'ok',
      count,
      ...(count > 0
        ? {
            detail: `${count} unverified ${count === 1 ? 'account holds' : 'accounts hold'} passkey or confirmed TOTP credentials`,
          }
        : {}),
    }
  })
}

async function checkAdminKeyUnderStrict(
  env: Env,
  sinceSqliteTs: string,
): Promise<DiagnosticCheckResult> {
  if ((env.ACCESS_STRICT ?? '') !== '1') {
    return {
      name: 'admin_key_under_strict',
      notifyOwner: true,
      status: 'skipped',
      count: 0,
      detail: 'ACCESS_STRICT not active',
    }
  }
  return runDbCheck('admin_key_under_strict', true, async () => {
    const row = await env.DB.prepare(ADMIN_KEY_UNDER_STRICT_SQL)
      .bind(sinceSqliteTs)
      .first<{ n: number }>()
    const count = Number(row?.n ?? 0)
    return {
      status: count > 0 ? 'issue' : 'ok',
      count,
      ...(count > 0
        ? {
            detail: `${count} static admin-key ${count === 1 ? 'attempt' : 'attempts'} recorded while ACCESS_STRICT=1`,
          }
        : {}),
    }
  })
}

async function checkAdminRefusedBurst(
  db: D1Database,
  sinceSqliteTs: string,
): Promise<DiagnosticCheckResult> {
  return runDbCheck('admin_refused_burst', false, async () => {
    const row = await db
      .prepare(ADMIN_REFUSED_BURST_SQL)
      .bind(sinceSqliteTs)
      .first<{ n: number }>()
    const count = Number(row?.n ?? 0)
    return {
      status: count >= ADMIN_REFUSED_BURST_THRESHOLD ? 'issue' : 'ok',
      count,
      ...(count >= ADMIN_REFUSED_BURST_THRESHOLD
        ? {
            detail: `${count} refused admin requests in the last 20 minutes`,
          }
        : {}),
    }
  })
}

async function checkAuthRateLimitSurge(
  db: D1Database,
  since15mMs: number,
): Promise<DiagnosticCheckResult> {
  return runDbCheck('auth_ratelimit_surge', false, async () => {
    const [twofaRow, authRow] = await Promise.all([
      db
        .prepare(
          `SELECT COUNT(*) AS n
             FROM auth_ratelimit
            WHERE endpoint = '2fa'
              AND count >= ?
              AND windowStart >= ?`,
        )
        .bind(RATELIMIT_CEILING_COUNT, since15mMs)
        .first<{ n: number }>(),
      db
        .prepare(
          `SELECT COUNT(*) AS n
             FROM auth_ratelimit
            WHERE (
              (endpoint IN ('login', 'login-email') AND count >= ?)
              OR (endpoint = 'email-code/verify' AND count >= ?)
            )
              AND windowStart >= ?`,
        )
        .bind(
          RATELIMIT_CEILING_COUNT,
          EMAIL_CODE_VERIFY_CEILING_COUNT,
          since15mMs,
        )
        .first<{ n: number }>(),
    ])
    const twofaBuckets = Number(twofaRow?.n ?? 0)
    const authBuckets = Number(authRow?.n ?? 0)
    const flagged =
      twofaBuckets >= TWOFA_BUCKET_THRESHOLD ||
      authBuckets >= AUTH_BUCKET_THRESHOLD
    return {
      status: flagged ? 'issue' : 'ok',
      count: twofaBuckets + authBuckets,
      detail: `2fa=${twofaBuckets} auth=${authBuckets}`,
      metrics: { twofaBuckets, authBuckets },
    }
  })
}

async function claimAlertCooldown(
  db: D1Database,
  candidates: readonly AlertCandidate[],
  nowMs: number,
  ts: string,
): Promise<AlertCandidate[]> {
  const cutoffIso = new Date(nowMs - ALERT_COOLDOWN_MS).toISOString()
  const claimed: AlertCandidate[] = []
  for (const candidate of candidates) {
    try {
      const result = await db
        .prepare(
          `INSERT INTO diagnosticsAlertState (checkName, lastAlertedAt, lastDetail)
           VALUES (?, ?, ?)
           ON CONFLICT(checkName) DO UPDATE SET
             lastAlertedAt = excluded.lastAlertedAt,
             lastDetail = excluded.lastDetail
           WHERE diagnosticsAlertState.lastAlertedAt <= ?`,
        )
        .bind(
          candidate.name,
          ts,
          (candidate.detail ?? '').slice(0, 256),
          cutoffIso,
        )
        .run()
      if ((result.meta?.changes ?? 0) > 0) {
        claimed.push(candidate)
      }
    } catch (error) {
      const missingTable = isMissingTableError(error)
      logDiagnosticEvent(
        {
          diagEvent: missingTable
            ? 'diagnostics_alert_state_missing'
            : 'diagnostics_alert_claim_failed',
          level: missingTable ? 'warn' : 'error',
          detail: missingTable
            ? 'diagnosticsAlertState table absent; skipping email alerts until migration applies'
            : `Failed to claim alert cooldown in D1; skipping email alerts: ${maskAddresses(String(error))}`,
        },
        nowMs,
      )
      return claimed
    }
  }
  return claimed
}

async function releaseAlertCooldown(
  db: D1Database,
  claimed: readonly AlertCandidate[],
  nowMs: number,
  ts: string,
): Promise<void> {
  for (const item of claimed) {
    try {
      await db
        .prepare(
          'DELETE FROM diagnosticsAlertState WHERE checkName = ? AND lastAlertedAt = ?',
        )
        .bind(item.name, ts)
        .run()
    } catch (error) {
      logDiagnosticEvent(
        {
          diagEvent: 'diagnostics_alert_release_failed',
          level: 'warn',
          detail: `Failed to release alert cooldown for ${item.name}: ${maskAddresses(String(error))}`,
        },
        nowMs,
      )
    }
  }
}

function collectAlertCandidates(
  issueChecks: readonly DiagnosticCheckResult[],
  errorChecks: readonly DiagnosticCheckResult[],
  auditAlertCandidates: readonly AlertCandidate[],
): AlertCandidate[] {
  const candidates: AlertCandidate[] = []
  for (const check of issueChecks) {
    if (!check.notifyOwner) continue
    if (
      check.name === 'audit_log_sensitive_actions' &&
      auditAlertCandidates.length > 0
    ) {
      candidates.push(...auditAlertCandidates)
      continue
    }
    candidates.push({
      name: check.name,
      count: check.count,
      detail: check.detail,
    })
  }
  for (const check of errorChecks) {
    candidates.push({
      name: `sweep_check_error:${check.name}`,
      count: 1,
      detail: check.detail ?? `${check.name} failed`,
    })
  }
  return candidates
}

async function dispatchOperatorAlert(
  env: Env,
  alertCandidates: readonly AlertCandidate[],
  nowMs: number,
  ts: string,
): Promise<boolean> {
  if (
    alertCandidates.length === 0 ||
    (env.RESEND_API_KEY?.trim() ?? '') === '' ||
    (env.BILLING_ALERT_EMAIL?.trim() ?? '') === ''
  ) {
    return false
  }
  const claimedForAlert = await claimAlertCooldown(
    env.DB,
    alertCandidates,
    nowMs,
    ts,
  )
  if (claimedForAlert.length === 0) return false

  const envLabel = diagnosticsEnvLabel(env)
  const lines = [
    `[${envLabel}] Periodic diagnostics sweep completed at ${ts}.`,
    '',
    ...claimedForAlert.map(
      (item) =>
        `- ${item.name}: count=${item.count}${item.detail ? ` (${item.detail})` : ''}`,
    ),
  ]
  const sent = await sendOwnerAlert(
    { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
    env.BILLING_ALERT_EMAIL ?? '',
    'ops',
    `[${envLabel}] Diagnostics sweep flagged ${claimedForAlert.length} ${claimedForAlert.length === 1 ? 'item' : 'items'}`,
    lines,
    mailSender(env),
  )
  if (!sent) {
    await releaseAlertCooldown(env.DB, claimedForAlert, nowMs, ts)
  }
  return sent
}

/**
 * Run every operational diagnostic check, publish aggregate zero-PII check
 * summaries to Axiom, and send cooldown-deduplicated operator alerts for
 * high-signal conditions and check failures.
 */
export async function runDiagnosticsSweep(
  env: Env,
  nowMs: number = Date.now(),
): Promise<DiagnosticsSweepReport> {
  const ts = new Date(nowMs).toISOString()
  const since20mIso = new Date(nowMs - TWENTY_MINUTES_MS).toISOString()
  const since20mSqlite = formatSqliteTimestamp(nowMs - TWENTY_MINUTES_MS)
  const purchaseSinceIso = new Date(nowMs - PURCHASE_LOOKBACK_MS).toISOString()
  const purchaseUntilIso = new Date(
    nowMs - PURCHASE_SETTLE_GRACE_MS,
  ).toISOString()
  const mfaSinceSqlite = formatSqliteTimestamp(nowMs - MFA_LOOKBACK_MS)
  const since15mMs = nowMs - FIFTEEN_MINUTES_MS

  const [
    purchaseCheck,
    unverifiedMfaCheck,
    adminKeyStrictCheck,
    adminRefusedCheck,
    rateLimitCheck,
    auditOutput,
    d1VolumeCheck,
  ] = await Promise.all([
    checkPurchaseWithoutBillingEvent(
      env.DB,
      purchaseSinceIso,
      purchaseUntilIso,
    ),
    checkUnverifiedMfaAccounts(env.DB, mfaSinceSqlite),
    checkAdminKeyUnderStrict(env, since20mSqlite),
    checkAdminRefusedBurst(env.DB, since20mSqlite),
    checkAuthRateLimitSurge(env.DB, since15mMs),
    checkCloudflareAuditLogs(env, since20mIso),
    checkCloudflareD1Volume(env, ts),
  ])

  const checks: DiagnosticCheckResult[] = [
    purchaseCheck,
    unverifiedMfaCheck,
    adminKeyStrictCheck,
    adminRefusedCheck,
    rateLimitCheck,
    auditOutput.check,
    d1VolumeCheck,
  ]

  const issueChecks = checks.filter((check) => check.status === 'issue')
  const errorChecks = checks.filter((check) => check.status === 'error')
  const okCount = checks.filter((check) => check.status === 'ok').length
  const skippedCount = checks.filter(
    (check) => check.status === 'skipped',
  ).length
  const issueCount = issueChecks.length
  const errorCount = errorChecks.length

  // Strictly aggregate zero-PII telemetry for external Axiom storage.
  const axiomEvents: Record<string, unknown>[] = [
    {
      _time: ts,
      checkedAt: ts,
      check: 'diagnostics_heartbeat',
      ok: issueCount === 0 && errorCount === 0,
      count: checks.length,
      issueCount,
      errorCount,
      okCount,
      skippedCount,
    },
    ...checks.map((check) => ({
      _time: ts,
      checkedAt: ts,
      check: check.name,
      ok: check.status === 'ok' || check.status === 'skipped',
      status: check.status,
      count: check.count,
    })),
  ]

  const axiomResult = await ingestAxiomEvents(env, axiomEvents)

  logDiagnosticEvent(
    {
      diagEvent: 'diagnostics_sweep_complete',
      level: issueCount > 0 || errorCount > 0 ? 'warn' : 'info',
      detail: `issues=${issueCount} errors=${errorCount} ok=${okCount} skipped=${skippedCount}`,
      meta: {
        issueCount,
        errorCount,
        axiomDelivered: axiomResult.ok,
      },
    },
    nowMs,
  )

  const alertCandidates = collectAlertCandidates(
    issueChecks,
    errorChecks,
    auditOutput.alertCandidates,
  )
  const alertSent = await dispatchOperatorAlert(env, alertCandidates, nowMs, ts)

  return {
    ts,
    issueCount,
    errorCount,
    checks,
    axiomDelivered: axiomResult.ok,
    alertSent,
  }
}

/**
 * `POST /api/admin/diagnostics-sweep`: trigger the periodic sweep on demand.
 * Returns null for any other path.
 */
export async function handleDiagnosticsSweepAdmin(
  request: Request,
  url: URL,
  env: Env,
  respond: Respond,
  admin: () => Promise<AdminResolution>,
): Promise<Response | null> {
  if (url.pathname !== '/api/admin/diagnostics-sweep') return null
  if (request.method !== 'POST') {
    return respond({ error: 'Method not allowed' }, { status: 405 })
  }
  if (!(await admin()).authorized) {
    return respond({ error: 'Admin key required' }, { status: 403 })
  }
  return respond(await runDiagnosticsSweep(env, Date.now()))
}
