// ============================================================
// RunPod bridge — HTTP request/response handling
// ============================================================
// Turns the app's /api/uvr/* requests into RunPod job calls and back into
// the responses the front-end expects. Kept separate from runpod.ts (pure
// protocol mappers + fetch wrappers) so the worker stays a thin router and
// this orchestration is unit-testable with a mocked global fetch — see
// src/tests/runpod-bridge.test.ts.

import type { RunpodConfig, RunpodSessionAuth, RunpodStatus, RunpodTier, } from './runpod'
import { base64ToBytes, buildJobInput, bytesToBase64, canAccessRunpodSession, cancelJob, classifyStemFromFilename, contentTypeForFilename, endpointFor, fetchJobStatus, findStemOutput, issueRunpodSessionId, mapStatusToResponse, parseSession, requestedRunpodTier, resolveTier, RUNPOD_ALLOWED_MODELS, RUNPOD_DEFAULT_MODEL, RUNPOD_STEM_NAMES, RunpodJobGoneError, sanitizeRunpodErrorForLog, submitJob, toSessionId, } from './runpod'
import { abortStalledZeroWorkerJob, buildGoneRunpodResponse, handleRunpodHealth, isInactiveEndpointError, studioInactive, } from './runpod-health'
import type { UvrInputBucket } from './runpod-stem-storage'
import { baseName, inlineStem, markJobNonRefundable, serveStemFromR2, statusFromR2, stemDir, } from './runpod-stem-storage'
import type { MeteringConfig } from './uvr-metering'
import { admitUvrJob, debitForJob, refundJob } from './uvr-metering'
import { LYRICS_FIELD, parseLyricsLines } from './word-times-contract'

// base64 inflates ~33%; RunPod's /run input cap is ~10 MB, so only inline
// audio up to this raw size. Larger uploads (up to RUNPOD_MAX_UPLOAD_BYTES)
// are streamed to R2 and passed to the handler by S3 key instead.
const RUNPOD_MAX_INLINE_BYTES = 7 * 1024 * 1024

// Hard upload cap for server-side jobs. Files between the inline cap and
// this go through R2 (`audio_s3_key`). Deliberately ABOVE the client's
// 50 MB SERVER_MAX_UPLOAD_BYTES gate for source songs: a second-pass stem
// split re-uploads the instrumental as uncompressed WAV (~10.6 MB/min at
// 44.1 kHz 16-bit stereo, so a 7-minute song is ~78 MB), which is a
// legitimate payload the source-file gate never sees. Kept under the
// handler's own 100 MB byte cap and ~12-min duration cap, which remain
// the real compute bound.
const RUNPOD_MAX_UPLOAD_BYTES = 95 * 1024 * 1024

function json(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

/** How long a singer is told to wait when RunPod would not take a job. */
const STUDIO_BUSY_RETRY_SECONDS = 60

/**
 * RunPod would not take the job: an endpoint with no workers to give, a
 * capacity limit, its API down. Nothing was spent, because the debit waits
 * for an accepted job, so this is "busy, send it again in a minute" (503 with
 * Retry-After), never a refusal: the app's import queue keeps the song in
 * line on a 503 and tries again, where a 502 used to drop it as "could not be
 * sent".
 */
function studioBusy(): Response {
  return json(
    { error: 'The studio is busy right now. Try again in a minute.' },
    503,
    { 'Retry-After': String(STUDIO_BUSY_RETRY_SECONDS) },
  )
}

/**
 * Refuse RunPod-opted requests when RunPod is NOT configured, instead of
 * silently falling through to the CPU container. The server option is
 * GPU-only by design (the RunPod CPU tier comes later): a container
 * fallback would run paid-looking jobs slower, for free and unmetered.
 * Returns null when the request didn't opt in / isn't a RunPod session —
 * those keep flowing to the container path as before.
 */
export function rejectUnconfiguredRunpod(
  request: Request,
  url: URL,
  method: string,
): Response | null {
  const stripped = url.pathname.replace(/^\/api\/uvr/, '')
  if (
    method === 'GET' &&
    stripped === '/health' &&
    requestedRunpodTier(request, url) !== null
  ) {
    return studioInactive(
      'service_unconfigured',
      'Cloud studio separation is temporarily offline (GPU service is not configured).',
    )
  }
  if (
    method === 'POST' &&
    stripped === '/process' &&
    requestedRunpodTier(request, url) !== null
  ) {
    return json(
      {
        error:
          'Server processing is not available right now. Use Browser mode instead.',
      },
      503,
    )
  }
  // Follow-ups for rp_* sessions cannot be served without config either.
  const m = stripped.match(/^\/(?:status|output|session)\/([^/]+)/)
  if (m && parseSession(m[1]) !== null) {
    return json({ error: 'Server processing is not available right now.' }, 503)
  }
  return null
}

/**
 * Bridge the app's /api/uvr/* contract to RunPod's serverless job API.
 * Returns a Response when it owns the request, or null to fall through to
 * the container path. Stateless: the tier + RunPod job id are carried in the
 * session id (`rp_<tier>_<jobId>`), so no session store is needed.
 */
export async function handleRunpodRequest(
  request: Request,
  url: URL,
  method: string,
  cfg: RunpodConfig,
  /** Credit metering (debit on accept, refund on failure/cancel); null = off. */
  meter: MeteringConfig | null = null,
  /** R2 bucket for staging inputs too big to inline (>7 MB) AND for the durable
   *  stem-recovery fallback (serve stems from R2 after RunPod forgets the job);
   *  null = both are unavailable. */
  bucket: UvrInputBucket | null = null,
  /** Object-key prefix the handler wrote this env's stems under ("runpod" in
   *  prod, "runpod-dev" on dev). Used to locate a job's stems in R2. */
  stemPrefix = 'runpod',
  /** `inlineStems`: hand a finished stem over as bytes, never as a redirect
   *  to its storage URL. For the native app, whose page is on another origin
   *  and could not read a response from storage that granted it nothing. */
  options: { inlineStems?: boolean; sessionAuth?: RunpodSessionAuth } = {},
): Promise<Response | null> {
  const stripped = url.pathname.replace(/^\/api\/uvr/, '')
  const match = stripped.match(
    /^\/(health|process|status|output|session)(?:\/([^/]+))?(?:\/(.*))?$/,
  )
  if (!match) return null
  const route = match[1]
  const sessionId = match[2]
  const rest = match[3]

  if (route === 'health' && method === 'GET' && sessionId === undefined) {
    return handleRunpodHealth(request, url, cfg)
  }

  // POST /process — only when the caller explicitly opts into RunPod. The
  // tier comes from the opt-in (gpu by default, cpu via `runpod-cpu`).
  if (route === 'process' && method === 'POST') {
    const requested = requestedRunpodTier(request, url)
    if (requested === null) return null
    const tier = resolveTier(cfg, requested)
    const endpointId = endpointFor(cfg, tier)
    if (endpointId === null) return null
    return startRunpodJob(
      request,
      cfg,
      endpointId,
      tier,
      meter,
      bucket,
      stemPrefix,
      options.sessionAuth,
    )
  }

  // Follow-up calls route to RunPod by the rp_<tier>_ session id, so
  // container-origin (UUID) sessions are never intercepted here.
  if (sessionId === undefined) return null
  const parsed = parseSession(sessionId)
  if (parsed === null) return null
  const accessMode =
    route === 'session' && method === 'DELETE' ? 'cancel' : 'read'
  if (
    !(await canAccessRunpodSession(sessionId, accessMode, options.sessionAuth))
  ) {
    return json({ error: 'Forbidden' }, 403)
  }
  const endpointId = endpointFor(cfg, parsed.tier)
  if (endpointId === null) {
    return json({ error: `RunPod ${parsed.tier} tier not configured` }, 404)
  }

  const logId = toSessionId(parsed.tier, parsed.jobId)

  if (route === 'status' && method === 'GET') {
    // RunPod retains a job's result only ~30 min. Past that it 404s (the job is
    // gone) or returns an unknown state — but the stems live in R2 for ~24 h, so
    // we can still recover a job whose client polling was lost to a reload /
    // app-switch. Only the 404 means gone: a 429, a 5xx or a dropped connection
    // is RunPod having a moment while the job may still run (review S7).
    let status: RunpodStatus | null = null
    let gone = false
    try {
      status = await fetchJobStatus(cfg, endpointId, parsed.jobId)
    } catch (err) {
      gone = err instanceof RunpodJobGoneError
      console.warn(
        `[runpod] ${logId} status unreadable (${sanitizeRunpodErrorForLog(err instanceof Error ? err.message : String(err))}) — trying R2`,
      )
    }
    if (status !== null) {
      const mapped = mapStatusToResponse(sessionId, status)
      const state = (status.status ?? '').toUpperCase()
      // A job that ends in error never delivered — undo its debit. refundJob is
      // idempotent per jobRef, so repeated error polls can't double-refund.
      // CANCELLED is excluded: only our own DELETE route cancels jobs, and it
      // already decides whether the cancel is refundable — refunding here too
      // would let a mid-processing cancel claw the credit back via polling.
      if (mapped.status === 'error') {
        console.error(
          `[runpod] ${logId} failed: ${sanitizeRunpodErrorForLog(mapped.error ?? 'unknown')} (runpod status ${status.status ?? '?'})`,
        )
        if (meter !== null && state !== 'CANCELLED') {
          await refundJob(meter, sessionId)
        }
        return json(mapped)
      }
      if (state === 'IN_QUEUE') {
        const stalled = await abortStalledZeroWorkerJob(
          url,
          cfg,
          endpointId,
          sessionId,
          parsed.jobId,
          status,
          meter,
        )
        if (stalled !== null) return stalled
      }
      // Trust RunPod's own live/terminal answers; only an unknown/empty state
      // (the job has been GC'd) falls through to the R2 recovery below.
      if (
        mapped.status === 'completed' ||
        state === 'IN_QUEUE' ||
        state === 'IN_PROGRESS'
      ) {
        return json(mapped)
      }
    }
    // RunPod couldn't resolve the job. If its stems are still in R2, report it
    // completed so the client fetches them (no re-run, no re-charge).
    if (bucket !== null) {
      const recovered = await statusFromR2(
        bucket,
        stemPrefix,
        sessionId,
        parsed.jobId,
      ).catch(() => null)
      if (recovered !== null) {
        console.log(
          `[runpod] ${logId} recovered from R2 (${recovered.files.length} stem(s))`,
        )
        return json(recovered)
      }
    }
    // No live job and no stems in R2. Only RunPod's definitive not-found (its
    // 404) means the result has expired — surface a terminal, actionable error.
    // Anything else keeps the client polling (its 30-min wall clock bounds it)
    // rather than killing a job, or refunding it, over a transient blip: a
    // RunPod that did not answer is reported as still working.
    if (gone) {
      return buildGoneRunpodResponse(
        sessionId,
        parsed.jobId,
        stemPrefix,
        meter,
        bucket,
      )
    }
    return json(mapStatusToResponse(sessionId, status ?? {}))
  }

  if (route === 'output' && method === 'GET') {
    return serveRunpodOutput(
      cfg,
      endpointId,
      sessionId,
      parsed.jobId,
      rest,
      bucket,
      stemPrefix,
      options.inlineStems === true,
    )
  }

  if (route === 'session' && method === 'DELETE') {
    if (meter !== null) {
      // Refund only an accepted cancellation observed IN_QUEUE beforehand.
      // This policy does not rule out the job starting between calls. Cancelling a
      // RUNNING job keeps the debit — the GPU time is already paid for, and
      // refunding it would let users burn our GPU money for free by
      // cancelling near the end. Genuine failures are refunded by the
      // status route, and deleting a finished session is routine cleanup.
      // If the pre-cancel status can't be read, assume it was running.
      let preState = 'UNKNOWN'
      try {
        const pre = await fetchJobStatus(cfg, endpointId, parsed.jobId)
        preState = (pre.status ?? 'UNKNOWN').toUpperCase()
      } catch {
        /* transport error — keep the debit; the ledger allows manual fixes */
      }
      await cancelJob(cfg, endpointId, parsed.jobId)
      const refundable = preState === 'IN_QUEUE'
      console.log(
        `[runpod] ${logId} cancelled (was ${preState}${refundable ? ', refunding' : ', keeping debit'})`,
      )
      if (refundable) {
        await refundJob(meter, sessionId)
      } else if (bucket !== null) {
        await markJobNonRefundable(bucket, stemPrefix, parsed.jobId).catch(
          () => {},
        )
      }
    } else {
      await cancelJob(cfg, endpointId, parsed.jobId)
      console.log(`[runpod] ${logId} cancelled`)
    }
    return json({
      status: 'success',
      message: `Session ${sessionId} cancelled`,
    })
  }

  return null
}

/** Submit the uploaded audio to a tier's RunPod endpoint and return a
 *  process response whose session id encodes the tier. */
async function startRunpodJob(
  request: Request,
  cfg: RunpodConfig,
  endpointId: string,
  tier: RunpodTier,
  meter: MeteringConfig | null,
  bucket: UvrInputBucket | null,
  stemPrefix = 'runpod',
  sessionAuth?: RunpodSessionAuth,
): Promise<Response> {
  const modelHeader = request.headers.get('X-UVR-Model')
  const declaredModel =
    modelHeader !== null && modelHeader.trim() !== ''
      ? modelHeader.trim()
      : RUNPOD_DEFAULT_MODEL
  if (!(RUNPOD_ALLOWED_MODELS as readonly string[]).includes(declaredModel)) {
    return json(
      {
        error: `Unknown model (use one of: ${RUNPOD_ALLOWED_MODELS.join(', ')})`,
      },
      400,
    )
  }

  // Client-declared song length: prices the long-song surcharge into the
  // quote AND the debit, and rides in the job input so the handler can
  // verify it against the probed duration (under-declaring gets the job
  // rejected before separation and auto-refunded — it can't buy a cheap
  // long job). Garbage values are a hard 400: silently ignoring one would
  // debit the base price for a job the handler then refuses.
  const durationHeader = request.headers.get('X-UVR-Duration-Seconds')
  let declaredDuration: number | undefined
  if (durationHeader !== null && durationHeader.trim() !== '') {
    const parsed = Number(durationHeader)
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed >= 86_400) {
      return json({ error: 'Invalid X-UVR-Duration-Seconds header' }, 400)
    }
    declaredDuration = parsed
  }

  // Reject an obviously oversized multipart request before formData() buffers
  // it. Allow bounded room for multipart headers and the small option fields.
  const contentLength = Number(request.headers.get('Content-Length'))
  const maxMultipartBytes = RUNPOD_MAX_UPLOAD_BYTES + 512 * 1024
  if (Number.isFinite(contentLength) && contentLength > maxMultipartBytes) {
    return json(
      {
        error: `File too large (max ${RUNPOD_MAX_UPLOAD_BYTES / (1024 * 1024)} MB for server processing).`,
      },
      413,
    )
  }

  // Protect paid dispatch before consuming/buffering the multipart body. The
  // declared model is repeated in the form and checked below, so a caller
  // cannot quote a cheap model here and submit a more expensive one later.
  if (meter !== null) {
    const admission = await admitUvrJob(
      meter,
      request.headers.get('Authorization'),
      tier,
      declaredModel,
      declaredDuration,
    )
    if (!admission.allowed) {
      const status = admission.status ?? 503
      const headers: Record<string, string> = {}
      if (admission.retryAfter !== undefined) {
        headers['Retry-After'] = String(admission.retryAfter)
      }
      return json(
        {
          error:
            admission.error ?? 'Server processing protection is unavailable',
          required: admission.required,
          balance: admission.balance,
        },
        status,
        headers,
      )
    }
  }

  const form = await request.formData()
  const fileEntry = form.get('file')
  const file = fileEntry instanceof File ? fileEntry : null
  // Second-pass reuse: instead of re-uploading a stem the handler itself
  // wrote to R2 (an instrumental WAV is ~60-190 MB), the client names the
  // session that produced it and the worker resolves the R2 object key.
  // Nothing travels, so upload size caps stop applying to splits.
  const reuseSession = coerceFormString(form.get('reuse_session'))
  if (file === null && reuseSession === undefined) {
    return json({ error: 'No file provided' }, 400)
  }

  const model = coerceFormString(form.get('model'))
  const effectiveModel = model ?? RUNPOD_DEFAULT_MODEL
  // Allowlist before spending anything: an unknown model would only fail
  // inside the (billable) RunPod job, and an open passthrough would let a
  // crafted request make the worker download arbitrary weights on our GPU
  // time. Absent model = handler default; unknown = loud 400.
  if (
    model !== undefined &&
    !(RUNPOD_ALLOWED_MODELS as readonly string[]).includes(model)
  ) {
    return json(
      {
        error: `Unknown model (use one of: ${RUNPOD_ALLOWED_MODELS.join(', ')})`,
      },
      400,
    )
  }
  if (effectiveModel !== declaredModel) {
    return json(
      { error: 'The declared processing model does not match the upload.' },
      400,
    )
  }
  const outputFormat = coerceFormString(form.get('output_format'))
  const stems = parseStems(form.get('stems'))

  // ── Second-pass fields (splitting a stem into its parts) ─────
  // Validated before dispatch for the same reason as the model allowlist:
  // a bad value must fail here for free, not inside a billable job.
  const knownStems = RUNPOD_STEM_NAMES as readonly string[]
  const sourceStem = coerceFormString(form.get('source_stem'))
  if (
    sourceStem !== undefined &&
    sourceStem !== 'original' &&
    !knownStems.includes(sourceStem)
  ) {
    return json(
      {
        error: `Invalid source_stem (use 'original' or one of: ${knownStems.join(', ')})`,
      },
      400,
    )
  }
  const dropStemsRaw = form.get('drop_stems')
  const dropStems = parseStems(dropStemsRaw)
  if (dropStemsRaw !== null && dropStems === undefined) {
    return json({ error: 'Invalid drop_stems (expected a JSON array)' }, 400)
  }
  if (dropStems !== undefined) {
    const unknown = dropStems.filter((s) => !knownStems.includes(s))
    if (unknown.length > 0) {
      return json({ error: `Unknown drop_stems: ${unknown.join(', ')}` }, 400)
    }
  }
  const residualStem = coerceFormString(form.get('residual_stem'))
  if (residualStem !== undefined && !knownStems.includes(residualStem)) {
    return json({ error: 'Invalid residual_stem' }, 400)
  }
  const reconcileRaw = coerceFormString(form.get('reconcile_residual'))
  const reconcileResidual =
    reconcileRaw === undefined
      ? undefined
      : ['1', 'true', 'yes', 'on'].includes(reconcileRaw.toLowerCase())

  // The song's words, which the worker times on the voice it makes. Only the
  // job's input ever holds them. Lyrics that cannot be used are left out
  // rather than refused, and so are a second pass's: it has no voice.
  const lyricsLines =
    sourceStem === undefined || sourceStem === 'original'
      ? parseLyricsLines(form.get(LYRICS_FIELD))
      : undefined

  // Resolve the reused stem to a live R2 key BEFORE any billing: an
  // expired object must fail here for free, not inside a debited job.
  let reuseKey: { key: string; size: number; name: string } | undefined
  if (reuseSession !== undefined) {
    const parsedReuse = parseSession(reuseSession)
    if (parsedReuse === null) {
      return json({ error: 'Invalid reuse_session' }, 400)
    }
    // Pre-deploy unsigned ids or ids belonging to another account answer 410 so
    // the client transparently falls back to uploading its stored instrumental.
    if (!(await canAccessRunpodSession(reuseSession, 'reuse', sessionAuth))) {
      return json(
        {
          error: 'The stored stem has expired on the server — re-uploading it.',
          code: 'stem-expired',
        },
        410,
      )
    }
    if (bucket === null) {
      return json({ error: 'Stem reuse is not available right now.' }, 503)
    }
    const wanted = sourceStem ?? 'instrumental'
    const listed = await bucket.list({
      prefix: stemDir(stemPrefix, parsedReuse.jobId),
    })
    const match = (listed.objects ?? []).find(
      (o) => classifyStemFromFilename(baseName(o.key)) === wanted,
    )
    if (match === undefined) {
      // The handler's stems live ~24 h; after that the client must fall
      // back to uploading the stored blob. 410 tells it apart from every
      // transient failure.
      return json(
        {
          error: 'The stored stem has expired on the server — re-uploading it.',
          code: 'stem-expired',
        },
        410,
      )
    }
    reuseKey = { key: match.key, size: match.size, name: baseName(match.key) }
  }

  // Hard cap first, whatever the transport.
  if (
    reuseKey === undefined &&
    file !== null &&
    file.size > RUNPOD_MAX_UPLOAD_BYTES
  ) {
    return json(
      {
        error: `File too large (max ${RUNPOD_MAX_UPLOAD_BYTES / (1024 * 1024)} MB for server processing).`,
      },
      413,
    )
  }

  // Two input transports, cheapest first:
  //   ≤7 MB  → inline base64 in the job payload (no R2 round-trip)
  //   >7 MB  → stream to R2 under `input/`, pass the key (handler downloads
  //            it with its own S3 creds — no public URL)
  // A caller never names a URL for the GPU worker to fetch: that would turn
  // a signed-in request into a worker-side fetch of a caller-chosen host
  // (SSRF). Only an uploaded file or a reused R2 key is accepted.
  let audioBase64: string | undefined
  let audioS3Key: string | undefined
  let via = 'inline'
  if (reuseKey !== undefined) {
    audioS3Key = reuseKey.key
    via = 'reuse'
  } else if (file !== null) {
    if (file.size <= RUNPOD_MAX_INLINE_BYTES) {
      audioBase64 = bytesToBase64(new Uint8Array(await file.arrayBuffer()))
      via = 'inline'
    } else if (bucket !== null) {
      audioS3Key = `input/${globalThis.crypto.randomUUID()}${extFromName(file.name)}`
      await bucket.put(audioS3Key, file.stream(), {
        httpMetadata: { contentType: file.type || 'audio/mpeg' },
      })
      via = 's3'
    } else {
      // >7 MB but no bucket wired → the large-file path is unavailable.
      return json(
        { error: 'Large-file server processing is not available right now.' },
        503,
      )
    }
  }

  // Neutralize parentheses in the name the handler will base output files
  // on. audio-separator appends "_(Stem)_model" to this base, and stem
  // classification (handler + our R2 recovery) keys on parenthesised
  // markers — a reused stem named "Song_(Instrumental)_x.flac" (or an
  // upload titled "Love (Drums) Mix.mp3") would otherwise plant a bogus
  // marker in EVERY output name and misclassify the split's parts.
  const rawJobFilename = file?.name ?? reuseKey?.name ?? 'input'
  const jobFilename = rawJobFilename.replace(/[()]/g, '')

  const input = buildJobInput({
    filename: jobFilename,
    model,
    output_format: outputFormat,
    stems,
    audioBase64,
    audioS3Key,
    sourceStem,
    dropStems,
    reconcileResidual,
    residualStem,
    declaredDurationSeconds: declaredDuration,
    lyricsLines,
  })

  // One breadcrumb per dispatch: the session id logged on accept is the
  // correlation key across worker logs, RunPod's console and the credit
  // ledger's jobRef.
  const sizeMb = ((file?.size ?? reuseKey?.size ?? 0) / 1_000_000).toFixed(1)
  const refused = (why: string): Response => {
    console.error(
      `[runpod] submit failed (tier=${tier} ${sizeMb}MB ${via}): ${why}`,
    )
    return studioBusy()
  }
  let res: Awaited<ReturnType<typeof submitJob>>
  try {
    res = await submitJob(cfg, endpointId, input)
  } catch (err) {
    if (isInactiveEndpointError(err)) {
      console.error(
        `[runpod] submit rejected by inactive/misconfigured endpoint (tier=${tier} status=${err.status}): ${err.message}`,
      )
      return studioInactive(
        'endpoint_inactive',
        'Cloud studio separation is temporarily offline (GPU service is inactive). Nothing was charged.',
      )
    }
    return refused(err instanceof Error ? err.message : String(err))
  }
  if (res.id === undefined || res.id === '') {
    return refused(res.error ?? 'no job id')
  }
  const logJobId = toSessionId(tier, res.id)
  const sessionId = await issueRunpodSessionId(tier, res.id, sessionAuth)
  console.log(`[runpod] ${logJobId} accepted: ${sizeMb}MB ${via} tier=${tier}`)

  // Debit on acceptance (premium.md): the session id is the job's ledger
  // idempotency ref, so it can only exist after submit. If the user can't
  // pay, kill the just-started job rather than run it for free.
  if (meter !== null) {
    const verdict = await debitForJob(
      meter,
      request.headers.get('Authorization'),
      tier,
      sessionId,
      // input.model is always set (buildJobInput defaults it), so the debit
      // is priced for the model that actually runs.
      input.model,
      declaredDuration,
    )
    if (!verdict.allowed) {
      try {
        await cancelJob(cfg, endpointId, res.id)
      } catch (err) {
        console.error(
          `[runpod] ${logJobId} cancellation failed after debit refusal:`,
          err,
        )
      }
      // A transport failure can hide a successful debit response. The refund
      // endpoint is idempotent and safely no-ops when no debit exists, so this
      // best-effort compensation must still run if cancellation fails: the
      // caller never receives this job's session, even if the debit committed.
      await refundJob(meter, sessionId)
      console.warn(
        `[runpod] ${logJobId} debit refused (balance ${verdict.balance ?? '?'}, required ${verdict.required ?? '?'})`,
      )
      return json(
        {
          error: verdict.error ?? 'Server processing billing is unavailable',
          required: verdict.required,
          balance: verdict.balance,
        },
        verdict.status ?? 503,
        verdict.retryAfter !== undefined
          ? { 'Retry-After': String(verdict.retryAfter) }
          : {},
      )
    }
  }

  return json({
    session_id: sessionId,
    status: 'processing',
    message: 'Processing started',
    model: input.model,
    output_format: input.output_format,
  })
}

/** Serve a finished stem: from RunPod's job result while it lasts (redirect to
 *  the storage URL, or stream inline base64), else straight from R2 for the
 *  ~24 h the stem objects live after RunPod has forgotten the job. */
async function serveRunpodOutput(
  cfg: RunpodConfig,
  endpointId: string,
  sessionId: string,
  jobId: string,
  rest: string | undefined,
  bucket: UvrInputBucket | null,
  stemPrefix: string,
  inlineStems: boolean,
): Promise<Response> {
  const wanted = decodeStemKey(rest, sessionId)

  // Preferred path: RunPod still has the job → use the URL/bytes it returned.
  let status: RunpodStatus | null = null
  try {
    status = await fetchJobStatus(cfg, endpointId, jobId)
  } catch {
    /* RunPod forgot the job — fall through to R2 below. */
  }
  if (status !== null && (status.status ?? '').toUpperCase() === 'COMPLETED') {
    const stem = findStemOutput(status.output, wanted)
    if (stem !== null) {
      if (stem.url !== undefined && stem.url !== '' && inlineStems) {
        return inlineStem(bucket, stemPrefix, jobId, wanted, {
          url: stem.url,
          filename: stem.filename,
        })
      }
      if (stem.url !== undefined && stem.url !== '') {
        return Response.redirect(stem.url, 302)
      }
      if (stem.data_base64 !== undefined && stem.data_base64 !== '') {
        const bytes = base64ToBytes(stem.data_base64)
        // Copy into a plain ArrayBuffer so the body type matches — the DOM lib
        // rejects a view backed by the generic ArrayBufferLike.
        const body = new ArrayBuffer(bytes.byteLength)
        new Uint8Array(body).set(bytes)
        return new Response(body, {
          headers: { 'Content-Type': contentTypeForFilename(stem.filename) },
        })
      }
    }
  }

  // Durable fallback: the stem bytes outlive RunPod's job record in R2.
  if (bucket !== null) {
    const fromR2 = await serveStemFromR2(
      bucket,
      stemPrefix,
      jobId,
      wanted,
    ).catch(() => null)
    if (fromR2 !== null) return fromR2
  }

  return json({ error: 'Output not ready' }, 404)
}

/** The client double-prefixes the output path (it stores the full
 *  /api/uvr/output/... path and re-requests it). Strip any such prefix so
 *  we recover the bare stem key the worker emitted. */
export function decodeStemKey(
  rest: string | undefined,
  sessionId: string,
): string {
  let raw = rest ?? ''
  try {
    raw = decodeURIComponent(raw)
  } catch {
    /* keep literal segment when percent-encoding is malformed */
  }
  const marker = `/api/uvr/output/${sessionId}/`
  const idx = raw.indexOf(marker)
  return idx >= 0 ? raw.slice(idx + marker.length) : raw
}

/** A non-empty string form field, or undefined. */
export function coerceFormString(
  value: FormDataEntryValue | null,
): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined
}

/** A safe, lowercased file extension (with dot) from an untrusted filename,
 *  or '.mp3' when there isn't a sane one. Used for the R2 input key. */
export function extFromName(name: string): string {
  const dot = name.lastIndexOf('.')
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : ''
  return /^\.[a-z0-9]{1,5}$/.test(ext) ? ext : '.mp3'
}

/** Parse the `stems` field — a JSON array of strings — or undefined. */
export function parseStems(
  value: FormDataEntryValue | null,
): string[] | undefined {
  if (typeof value !== 'string' || value === '') return undefined
  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed) && parsed.every((s) => typeof s === 'string')) {
      return parsed
    }
  } catch {
    /* fall through */
  }
  return undefined
}
