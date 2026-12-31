// ============================================================
// RunPod health & stalled-queue recovery helpers
// ============================================================
// Keeps /api/uvr/health and the 0-worker IN_QUEUE auto-cancel/auto-refund
// probe modular so runpod-bridge.ts stays focused on job dispatch and output
// delivery.

import type { BridgeStatusResponse, RunpodConfig, RunpodStatus } from './runpod'
import { activeWorkerCount, cancelJob, endpointFor, fetchEndpointHealth, isEndpointStalledZeroWorkers, parseSession, requestedRunpodTier, resolveTier, RunpodHttpError, toSessionId, } from './runpod'
import type { UvrInputBucket } from './runpod-stem-storage'
import { isJobMarkedNonRefundable } from './runpod-stem-storage'
import type { MeteringConfig } from './uvr-metering'
import { refundJob } from './uvr-metering'

/** Minimum IN_QUEUE wait before probing endpoint health for a 0-worker stall. */
const QUEUED_STALL_CHECK_MS = 25_000

/** Max debit age eligible for automatic orphan-job refund when RunPod 404s and
 *  R2 has zero stems. Safely below R2's 24h stem TTL so expired completed
 *  separations cannot be refunded, while covering RunPod's ~30-min GC of
 *  failed jobs that the user never polled in time. */
export const ORPHAN_REFUND_MAX_AGE_MS = 20 * 60 * 60 * 1000

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

/** Structured 503 for an inactive or zero-worker endpoint (distinct from a
 *  brief capacity spike so the client can state clearly that cloud studio
 *  separation is temporarily offline and nothing was charged). */
export function studioInactive(code: string, error: string): Response {
  return json(
    { status: 'unavailable', version: 'runpod-bridge', code, error },
    503,
  )
}

export function isInactiveEndpointError(err: unknown): err is RunpodHttpError {
  return (
    err instanceof RunpodHttpError &&
    (err.status === 400 ||
      err.status === 401 ||
      err.status === 403 ||
      err.status === 404)
  )
}

export async function handleRunpodHealth(
  request: Request,
  url: URL,
  cfg: RunpodConfig,
): Promise<Response> {
  const requested = requestedRunpodTier(request, url)
  const tier =
    requested !== null ? resolveTier(cfg, requested) : cfg.defaultTier
  const endpointId = endpointFor(cfg, tier)
  if (endpointId === null) {
    return studioInactive(
      'endpoint_inactive',
      'Cloud studio separation is temporarily offline (GPU tier is not configured).',
    )
  }
  try {
    const health = await fetchEndpointHealth(cfg, endpointId)
    if (isEndpointStalledZeroWorkers(health)) {
      return studioInactive(
        'no_workers_active',
        'Cloud studio separation is temporarily offline (no GPU workers are active right now).',
      )
    }
    return json({
      status: 'healthy',
      version: 'runpod-bridge',
      tier,
      workers: {
        active: activeWorkerCount(health),
        queued: health.jobs?.inQueue ?? 0,
      },
    })
  } catch (err) {
    if (isInactiveEndpointError(err)) {
      return studioInactive(
        'endpoint_inactive',
        'Cloud studio separation is temporarily offline (GPU service is inactive).',
      )
    }
    return studioInactive(
      'upstream_unreachable',
      'Cloud studio separation cannot reach the GPU service right now. Try again shortly.',
    )
  }
}

/** When a job sits IN_QUEUE for >=25s, check endpoint worker counts; if zero
 *  workers are active or initializing, cancel the stuck job and refund its
 *  debit so the user never waits 30 minutes or loses a credit. */
export async function abortStalledZeroWorkerJob(
  url: URL,
  cfg: RunpodConfig,
  endpointId: string,
  sessionId: string,
  jobId: string,
  status: RunpodStatus,
  meter: MeteringConfig | null,
): Promise<Response | null> {
  const clientQueuedMs = Number(url.searchParams.get('queued_ms') ?? 0)
  const reportedQueueMs = status.delayTime ?? 0
  const waitedLongEnough =
    (Number.isFinite(clientQueuedMs) &&
      clientQueuedMs >= QUEUED_STALL_CHECK_MS) ||
    (Number.isFinite(reportedQueueMs) &&
      reportedQueueMs >= QUEUED_STALL_CHECK_MS)
  if (!waitedLongEnough) return null

  const health = await fetchEndpointHealth(cfg, endpointId).catch(() => null)
  if (health === null || activeWorkerCount(health) > 0) return null

  const parsed = parseSession(sessionId)
  const logId = parsed !== null ? toSessionId(parsed.tier, parsed.jobId) : jobId
  console.error(
    `[runpod] ${logId} stalled IN_QUEUE with 0 active/initializing workers — cancelling and refunding`,
  )
  await cancelJob(cfg, endpointId, jobId).catch((cancelErr) => {
    console.warn(`[runpod] ${logId} stalled-job cancel failed:`, cancelErr)
  })
  if (meter !== null) {
    await refundJob(meter, sessionId)
  }
  return json({
    session_id: sessionId,
    status: 'error',
    files: [],
    error:
      'Cloud studio separation is temporarily offline (no GPU workers are active right now). Nothing was charged.',
  } satisfies BridgeStatusResponse)
}

/** Build the terminal error response when RunPod 404s a job and R2 holds zero
 *  stems. Auto-refunds recent failed/orphaned jobs (<= 20h, not marked
 *  non-refundable by a mid-processing cancel) while keeping post-24h expired
 *  separations non-refundable. */
export async function buildGoneRunpodResponse(
  sessionId: string,
  jobId: string,
  stemPrefix: string,
  meter: MeteringConfig | null,
  bucket: UvrInputBucket | null,
): Promise<Response> {
  if (meter !== null) {
    const blocked =
      bucket !== null
        ? await isJobMarkedNonRefundable(bucket, stemPrefix, jobId).catch(
            () => false,
          )
        : false
    if (!blocked) {
      const outcome = await refundJob(meter, sessionId, {
        maxAgeMs: ORPHAN_REFUND_MAX_AGE_MS,
      })
      if (
        outcome !== null &&
        (outcome.refunded > 0 || outcome.freeSong === true)
      ) {
        return json({
          session_id: sessionId,
          status: 'error',
          files: [],
          error:
            'That cloud separation did not finish and your credit was refunded. Please try again.',
        } satisfies BridgeStatusResponse)
      }
    }
  }
  return json({
    session_id: sessionId,
    status: 'error',
    files: [],
    error: 'Your separated stems have expired. Please separate the song again.',
  } satisfies BridgeStatusResponse)
}
