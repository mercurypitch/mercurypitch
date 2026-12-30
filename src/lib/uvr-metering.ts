// ============================================================
// UVR metering — debit/refund credits around RunPod job dispatch
// ============================================================
// The main worker talks to the db-worker's /api/billing endpoints when a
// server-side separation runs: debit when a job is accepted, refund when it
// fails or is cancelled before completing (docs/plans/premium.md "Metering
// paid jobs"). The jobRef is the `rp_<tier>_<id>` session id, so debit and
// refund stay idempotent per job with no session store.
//
// Paid dispatch fails closed: the main worker requires DB_API_URL and
// BILLING_SERVICE_KEY, admission requires an active non-zero tier price, and
// an accepted RunPod job must debit successfully (authenticated with
// X-Service-Key) or it is cancelled. Refunds remain best-effort and use the
// same BILLING_SERVICE_KEY.
//
// A separation the native app asked for spends only the app's songs, never
// credits bought on the web (plan S7 D9). The db-worker tells the app by its
// origin, and these calls come from this worker with none, so they say whose
// spend it is (`from: 'app'`). That can only narrow what is spent.

import type { RunpodTier } from './runpod'
import { parseSession, toSessionId } from './runpod'

/** The subset of worker env this module reads. */
export interface MeteringEnvLike {
  DB_API_URL?: string
  BILLING_SERVICE_KEY?: string
}

export interface MeteringConfig {
  /** db-worker base URL (no trailing slash). */
  baseUrl: string
  /** Authorizes debits and refunds (service-to-service); paid dispatch and refunds fail closed without it. */
  serviceKey?: string
  /** The request is the native app's: admission and debit spend only the
   *  app's songs (the db-worker's app-songs.ts). */
  forApp?: boolean
}

/** Resolve metering config from env, or null when metering is off. */
export function getMeteringConfig(env: MeteringEnvLike): MeteringConfig | null {
  const base = env.DB_API_URL
  if (base === undefined || base === '') return null
  const cfg: MeteringConfig = { baseUrl: base.replace(/\/+$/, '') }
  if (env.BILLING_SERVICE_KEY !== undefined && env.BILLING_SERVICE_KEY !== '') {
    cfg.serviceKey = env.BILLING_SERVICE_KEY
  }
  return cfg
}

export interface DebitVerdict {
  /** False when billing cannot authorize the spend. Paid GPU dispatch fails
   *  closed: a billing outage must never degrade into unmetered jobs. */
  allowed: boolean
  status?: number
  error?: string
  required?: number
  balance?: number
  retryAfter?: number
}

interface MeteringError {
  details: Pick<DebitVerdict, 'error' | 'required' | 'balance'>
  /** The db-worker wrote nothing and says the same call may be made again. */
  retryable: boolean
}

async function readMeteringError(
  response: Response,
  fallback: string,
): Promise<MeteringError> {
  const body = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >
  const details: MeteringError['details'] = {
    error: typeof body.error === 'string' ? body.error : fallback,
  }
  if (typeof body.required === 'number') details.required = body.required
  if (typeof body.balance === 'number') details.balance = body.balance
  return { details, retryable: body.retryable === true }
}

/** How long the debit waits before asking once more, when the db-worker
 *  says to try again (its ledger kept changing under the app's debit). */
const DEBIT_RETRY_MS = 250

/** Authenticate, rate-limit, and quote a paid job before any RunPod/R2 spend.
 *  Unlike the post-submit debit, this has no jobRef because no job exists yet. */
export async function admitUvrJob(
  cfg: MeteringConfig,
  authorization: string | null,
  tier: RunpodTier,
  model?: string,
  durationSeconds?: number,
): Promise<DebitVerdict> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (authorization !== null && authorization !== '') {
    headers.Authorization = authorization
  }
  try {
    const response = await fetch(`${cfg.baseUrl}/api/billing/uvr-admit`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        tier,
        ...(model !== undefined ? { model } : {}),
        ...(durationSeconds !== undefined ? { durationSeconds } : {}),
        ...(cfg.forApp === true ? { from: 'app' } : {}),
      }),
    })
    if (!response.ok) {
      const { details } = await readMeteringError(
        response,
        'Server processing protection is unavailable',
      )
      const verdict: DebitVerdict = {
        allowed: false,
        status: response.status,
        ...details,
      }
      const retryAfter = Number(response.headers?.get('Retry-After'))
      if (Number.isFinite(retryAfter) && retryAfter > 0) {
        verdict.retryAfter = retryAfter
      }
      return verdict
    }
    const body = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >
    const verdict: DebitVerdict = { allowed: true, status: response.status }
    if (typeof body.cost === 'number') verdict.required = body.cost
    if (typeof body.balance === 'number') verdict.balance = body.balance
    return verdict
  } catch (error) {
    console.error('[metering] UVR admission unreachable:', error)
    return {
      allowed: false,
      error: 'Server processing protection is unavailable',
    }
  }
}

function logDebitOutcome(jobRef: string, body: Record<string, unknown>): void {
  const debited = typeof body.debited === 'number' ? body.debited : 0
  if (debited <= 0) {
    console.log(`[metering] ${jobRef} unmetered (tier cost unset)`)
    return
  }
  const balance =
    typeof body.balance === 'number' ? ` (balance ${body.balance})` : ''
  const dup = body.duplicate === true ? ' [duplicate]' : ''
  console.log(
    `[metering] ${jobRef} debited ${debited} credit(s)${balance}${dup}`,
  )
}

function buildDebitRefusal(
  res: Response,
  details: MeteringError['details'],
): DebitVerdict {
  const verdict: DebitVerdict = {
    allowed: false,
    status: res.status,
    ...details,
  }
  const retryAfter = Number(res.headers?.get('Retry-After'))
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    verdict.retryAfter = retryAfter
  }
  return verdict
}

/** Debit the tier's credit cost for a job, authenticating this worker with
 *  X-Service-Key (BILLING_SERVICE_KEY) and forwarding the caller's app JWT
 *  (the db-worker resolves the user from it — the debit is service-authorized
 *  for that user, the amount is server-decided). `model` scales the tier's
 *  base cost by the model's credit multiplier (heavier models cost more GPU
 *  time); the multiplier map lives server-side in billing-core. */
export async function debitForJob(
  cfg: MeteringConfig,
  authorization: string | null,
  tier: RunpodTier,
  jobRef: string,
  model?: string,
  durationSeconds?: number,
): Promise<DebitVerdict> {
  const parsedRef = parseSession(jobRef)
  const canonicalJobRef =
    parsedRef !== null ? toSessionId(parsedRef.tier, parsedRef.jobId) : jobRef
  if (cfg.serviceKey === undefined || cfg.serviceKey === '') {
    return {
      allowed: false,
      status: 503,
      error: 'Server processing billing is unavailable',
    }
  }
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Service-Key': cfg.serviceKey,
  }
  if (authorization !== null && authorization !== '') {
    headers.Authorization = authorization
  }
  const payload = JSON.stringify({
    tier,
    jobRef: canonicalJobRef,
    ...(model !== undefined ? { model } : {}),
    ...(durationSeconds !== undefined ? { durationSeconds } : {}),
    ...(cfg.forApp === true ? { from: 'app' } : {}),
  })
  const ask = (): Promise<Response> =>
    fetch(`${cfg.baseUrl}/api/billing/debit`, {
      method: 'POST',
      headers,
      body: payload,
    })
  try {
    let res = await ask()
    let failure = res.ok
      ? null
      : await readMeteringError(res, 'Server processing billing is unavailable')
    if (failure?.retryable === true) {
      // Nothing was written, and the debit is idempotent per job: once more.
      await new Promise((resolve) => setTimeout(resolve, DEBIT_RETRY_MS))
      res = await ask()
      failure = res.ok
        ? null
        : await readMeteringError(
            res,
            'Server processing billing is unavailable',
          )
    }
    if (failure !== null) return buildDebitRefusal(res, failure.details)
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    logDebitOutcome(canonicalJobRef, body)
    return { allowed: true, status: res.status }
  } catch (err) {
    console.error(`[metering] ${canonicalJobRef} debit unreachable:`, err)
    return {
      allowed: false,
      error: 'Server processing billing is unavailable',
    }
  }
}

export interface RefundOutcome {
  refunded: number
  freeSong?: boolean
  duplicate?: boolean
  expired?: boolean
}

/** Refund a failed/cancelled job's debit. Idempotent server-side (at most
 *  one refund per jobRef), so calling it on every error-status poll is safe.
 *  Best-effort: failures are logged, never surfaced to the client. Pass
 *  `maxAgeMs` on orphaned-job recovery so completed stems that expired in R2
 *  after 24h cannot be refunded. */
export async function refundJob(
  cfg: MeteringConfig,
  jobRef: string,
  options?: { maxAgeMs?: number },
): Promise<RefundOutcome | null> {
  const parsedRef = parseSession(jobRef)
  const canonicalJobRef =
    parsedRef !== null ? toSessionId(parsedRef.tier, parsedRef.jobId) : jobRef
  if (cfg.serviceKey === undefined) return null
  try {
    const res = await fetch(`${cfg.baseUrl}/api/billing/refund`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Service-Key': cfg.serviceKey,
      },
      body: JSON.stringify({
        jobRef: canonicalJobRef,
        ...(options?.maxAgeMs !== undefined
          ? { maxAgeMs: options.maxAgeMs }
          : {}),
      }),
    })
    if (!res.ok) {
      console.error(`[metering] ${canonicalJobRef} refund failed:`, res.status)
      return null
    }
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    const refunded = typeof body.refunded === 'number' ? body.refunded : 0
    // Repeated error polls re-call this; only the first refund (not the
    // idempotent duplicates) is worth a line.
    if (refunded > 0 && body.duplicate !== true) {
      console.log(
        `[metering] ${canonicalJobRef} refunded ${refunded} credit(s)`,
      )
    }
    return {
      refunded,
      ...(body.freeSong === true ? { freeSong: true } : {}),
      ...(body.duplicate === true ? { duplicate: true } : {}),
      ...(body.expired === true ? { expired: true } : {}),
    }
  } catch (err) {
    console.error(`[metering] ${canonicalJobRef} refund unreachable:`, err)
    return null
  }
}
