import { ContainerProxy } from '@cloudflare/containers'
import type { KVNamespace, R2Bucket } from '@cloudflare/workers-types'
import type { WaitUntil } from './lesson-gate'
import { handleLessonRequest } from './lesson-gate'
import { ADMIN_PROXY_PREFIX, handleAdminProxyRequest } from './lib/admin-proxy'
import { CAST_RECEIVER_PATH } from './lib/cast-receiver/cast-config'
import { withCastReceiverHeaders } from './lib/cast-receiver/receiver-headers'
import { VOICEPRINT_PARAM } from './lib/mirror/shared-voiceprint'
import { apexMirrorUrl } from './lib/mirror-subdomain'
import { nativeAppOrigin, nativePreflight, withNativeCors, } from './lib/native-app-cors'
import { getRunpodConfig, redactUvrPathname, requestedRunpodTier, UNSIGNED_READ_ROLLOUT_GRACE_MS, UNSIGNED_READ_ROLLOUT_KV_KEY, } from './lib/runpod'
import { handleRunpodRequest, rejectUnconfiguredRunpod, } from './lib/runpod-bridge'
import type { UvrInputBucket } from './lib/runpod-stem-storage'
import { getMeteringConfig } from './lib/uvr-metering'
import { verifyBearer } from './lib/verify-jwt'
import { handleOgCardRequest, ogCardExists } from './og-card-handler'
import { decorateVoiceprintMeta } from './og-voiceprint-meta'
import { handleShareRequest } from './share-handler'

export { ContainerProxy }
export { UvrContainer } from './uvr-container'

// Cloudflare Worker entry point for MercuryPitch
// Routes new paid processing to RunPod and keeps legacy container sessions
// readable. A process request must explicitly select RunPod so it cannot fall
// through to unmetered compute.
// Handles /api/share/* for share link shortening (KV-backed).
// Static assets are served by Cloudflare's assets feature.

export interface Env {
  UVR_SERVICE?: { getByName(name: string): unknown }
  ASSETS: { fetch(req: Request): Promise<Response> }
  SHARE_STORE: KVNamespace
  /** HMAC secret for verifying app JWTs (same value the db-worker signs with).
   *  `wrangler secret put JWT_SECRET` per env. When unset, the UVR write gate
   *  rejects all non-GET /api/uvr/* requests. */
  JWT_SECRET?: string
  /** RunPod serverless API key — `wrangler secret put RUNPOD_API_KEY`. */
  RUNPOD_API_KEY?: string
  /** GPU-tier endpoint id (fast, the paid anchor; the default tier). */
  RUNPOD_ENDPOINT_ID_GPU?: string
  /** Legacy alias for the GPU endpoint id. */
  RUNPOD_ENDPOINT_ID?: string
  /** CPU-tier endpoint id (cheaper, slower; opt-in via `runpod-cpu`). */
  RUNPOD_ENDPOINT_ID_CPU?: string
  /** Optional RunPod API base override (defaults to https://api.runpod.ai/v2). */
  RUNPOD_BASE_URL?: string
  /** db-worker base URL — required for session validation, RunPod admission,
   *  rate limits, and credit metering (debit on accept, refund on failure).
   *  Per-env var in wrangler.jsonc; state-changing UVR calls and new paid jobs
   *  fail closed while it is unset. */
  DB_API_URL?: string
  /** Shared secret for service-to-service billing refunds; the SAME value
   *  is set on the db-worker. `wrangler secret put BILLING_SERVICE_KEY`.
   *  Refunds are skipped while unset. */
  BILLING_SERVICE_KEY?: string
  /** R2 bucket for staging server-separation inputs too big to inline
   *  (>7 MB). Same bucket the handler reads via S3 creds. Per-env binding in
   *  wrangler.jsonc; when absent the large-file path is unavailable. */
  UVR_INPUT_BUCKET?: R2Bucket
  /** Object-key prefix this env's handler writes stems under ("runpod" on
   *  prod, "runpod-dev" on dev) — MUST match the endpoint's S3_KEY_PREFIX.
   *  Locates a job's stems for the R2 recovery fallback and second-pass
   *  stem reuse. Defaults to "runpod" when unset. */
  RUNPOD_STEM_PREFIX?: string
  /** Whether a draft lesson the admin console has not set is published
   *  here: "1" or "true" publishes it. Per-env var in wrangler.jsonc: "0" on
   *  prod, "1" on dev, previews and a local `wrangler dev`
   *  (src/lesson-gate.ts). */
  LESSON_DRAFTS?: string
  /** Optional immediate cutover override for signed UVR session reads. */
  UVR_REQUIRE_SIGNED_SESSION?: string
}

// Voice Mirror and the vocal-range search entry share the same app code but
// have distinct HTML metadata and visible intent. Static assets normally
// answer /vocal-range-test before the Worker; keep this routing correct for
// requests that do reach it. /mirror is different: it is listed in
// wrangler.jsonc `assets.run_worker_first` even though it has a file of its
// own, because a shared voiceprint link is /mirror?v=... and its social card
// is rewritten here per request (og-voiceprint-meta). Drop it from that list
// and every shared link silently unfurls as the stock card.
// /tone-deaf-test redirects via public/_redirects because
// MercuryPitch measures pitch matching but does not diagnose amusia.
// /free-sing serves mirror.html with the URL preserved, so the client's
// mirrorEntryIntent() still reads 'free-sing' and shows the open-take copy.
// It follows the Glass alias mechanism rather than karaoke's byte-copied
// file: it MUST stay listed in wrangler.jsonc `assets.run_worker_first`, or
// the asset layer answers it with the SPA shell and never invokes this
// worker. Keep in sync with vite.config.ts (MIRROR_PATHS) and wrangler.jsonc.
const MIRROR_PATHS = new Set(['/mirror', '/free-sing'])
const VOCAL_RANGE_PATHS = new Set(['/vocal-range-test'])

// Paths that serve the Karaoke Night entry (karaoke.html). Keep in sync with
// vite.config.ts (dev rewrite) and standaloneAliasFilesPlugin (real alias file —
// Cloudflare's SPA fallback answers browser navigations before this worker,
// so the emitted karaoke-night.html is what actually serves ad clicks).
const KARAOKE_PATHS = new Set(['/karaoke-night', '/karaoke'])

// Paths that serve the Glass entry (glass.html). UNLIKE mirror/karaoke these
// are NOT emitted as alias files: wrangler's `assets.run_worker_first` lists
// the aliases, so browser navigations reach this worker first and the rewrite
// below actually serves them. /glass itself is absent from run_worker_first —
// Cloudflare's html_handling maps it to glass.html at the asset layer. Keep in
// sync with vite.config.ts (GLASS_PATHS) and wrangler.jsonc.
// Marketing deep links of the form /exercises/<slug>. These have no file and
// no alias: the slug is read off location.pathname when the app boots
// (applyExerciseSlug in src/App.tsx) and turned into a launch intent. They used
// to resolve by accident, because `not_found_handling: single-page-application`
// handed index.html to EVERY unmatched path — which is also why a typo, a probe
// and a dead link all returned 200 with the home page. The asset layer now
// answers a real 404, so this prefix has to be served on purpose, and it MUST
// stay listed in wrangler.jsonc `assets.run_worker_first` or the 404 wins.
//
// The pattern is deliberately looser than the slug registry: an unknown slug
// still reaches the app and is handled there, exactly as it was before. Pinned
// against the real registry by src/tests/worker-entry-routing.test.ts.
const EXERCISE_PATH = /^\/exercises\/[a-z0-9-]+\/?$/

// The friendly admin entries (/admin, /admin/weekly, ...). Same shape of
// problem as the exercise deep links and missed when they were fixed: there is
// no file behind any of them either. normalizeAdminEntryRoute() reads the path
// when the app boots and rewrites it to the matching hash route, so they need
// the shell, and `not_found_handling: "404-page"` otherwise answers 404.
//
// One optional segment, matching src/lib/admin-entry-route.ts, and never
// /administrator. Case-insensitive because adminHashForPath is — though a
// shouty-caps URL still has to clear wrangler's own route patterns first, and
// those are listed in lower case.
const ADMIN_PATH = /^\/admin(\/[a-z0-9-]+)?\/?$/i

const GLASS_PATHS = new Set([
  '/glass',
  '/break-glass-with-your-voice',
  '/high-note-test',
  '/shatter',
])

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function validateDbSession(
  request: Request,
  dbApiUrl: string | undefined,
): Promise<Response | null> {
  if (dbApiUrl === undefined || dbApiUrl === '') {
    return json({ error: 'Account validation is unavailable' }, 503)
  }
  // The caller runs only after verifyBearer accepted this same request, so a
  // non-empty Authorization header is already guaranteed here.
  const authorization = request.headers.get('Authorization') as string

  try {
    const endpoint = new URL('/api/auth/me', dbApiUrl)
    const response = await fetch(endpoint, {
      headers: { Authorization: authorization },
    })
    if (response.ok) return null
    if (response.status === 401) {
      return json({ error: 'Unauthorized' }, 401)
    }
    if (response.status === 403) {
      const body = (await response.json().catch(() => null)) as {
        error?: unknown
        code?: unknown
      } | null
      if (body?.code === 'account_suspended') {
        return json(
          {
            error:
              typeof body.error === 'string'
                ? body.error
                : 'This account is suspended.',
            code: 'account_suspended',
          },
          403,
        )
      }
      return json({ error: 'Forbidden' }, 403)
    }
    return json({ error: 'Account validation is unavailable' }, 503)
  } catch {
    return json({ error: 'Account validation is unavailable' }, 503)
  }
}

const rolloutSunsetCache = new WeakMap<object, number>()

/** Resolve the one-time 36 h unsigned-read sunset timestamp tied to the first
 *  post-deploy UVR request on this environment's SHARE_STORE KV namespace. */
async function resolveUnsignedReadSunsetMs(
  store: KVNamespace | undefined,
): Promise<number | undefined> {
  if (store === undefined || typeof store.get !== 'function') {
    return undefined
  }
  const cached = rolloutSunsetCache.get(store)
  if (cached !== undefined) return cached
  try {
    const existing = await store.get(UNSIGNED_READ_ROLLOUT_KV_KEY)
    const parsed = existing !== null ? Number(existing) : Number.NaN
    let rolloutAt: number
    if (Number.isFinite(parsed) && parsed > 0) {
      rolloutAt = parsed
    } else {
      rolloutAt = Date.now()
      if (typeof store.put === 'function') {
        await store
          .put(UNSIGNED_READ_ROLLOUT_KV_KEY, String(rolloutAt))
          .catch(() => {})
      }
    }
    const sunsetMs = rolloutAt + UNSIGNED_READ_ROLLOUT_GRACE_MS
    rolloutSunsetCache.set(store, sunsetMs)
    return sunsetMs
  } catch {
    return undefined
  }
}

/**
 * Everything under `/api/uvr/*`. `native` is a request from the native app,
 * which cannot follow a finished stem's redirect to storage on another
 * origin, so the worker hands it the bytes instead (runpod-bridge.ts); and
 * whose separations spend only the app's songs, never web credits (plan S7
 * D9, uvr-metering.ts).
 */
async function routeUvr(
  request: Request,
  env: Env,
  url: URL,
  method: string,
  native: boolean,
): Promise<Response> {
  // Gate state-changing / expensive operations (process, delete-session)
  // behind a valid app JWT; reads (models/status/output) stay open so
  // <audio> playback and status polling keep working without auth headers.
  // Signature + expiry only (no DB lookup) — enough to stop anonymous
  // compute abuse and arbitrary session deletion.
  const isWrite = method !== 'GET' && method !== 'OPTIONS'
  const auth = isWrite ? await verifyBearer(request, env.JWT_SECRET) : null
  if (isWrite && !auth) {
    return json({ error: 'Unauthorized' }, 401)
  }
  if (isWrite) {
    const rejected = await validateDbSession(request, env.DB_API_URL)
    if (rejected !== null) return rejected
  }

  // New processing is RunPod-only and must always pass the paid admission
  // gate below. A missing/unknown provider used to fall through to the
  // unmetered container, letting any app JWT bypass credits and rate limits.
  const isProcessRequest =
    method === 'POST' && url.pathname === '/api/uvr/process'
  const requestedTier = isProcessRequest
    ? requestedRunpodTier(request, url)
    : null
  if (isProcessRequest && requestedTier === null) {
    return json(
      {
        error:
          'Choose Server mode for cloud processing or Browser mode for on-device processing.',
      },
      400,
    )
  }

  // When RunPod is configured, dispatch eligible requests to it (opted-in
  // /process, or any rp_-prefixed session id). Legacy container session
  // reads still fall through below.
  const runpod = getRunpodConfig(env)
  if (runpod) {
    const metering = getMeteringConfig(env)
    const meter =
      metering !== null && native ? { ...metering, forApp: true } : metering
    // A configured GPU without its billing/admission service AND shared
    // BILLING_SERVICE_KEY is an unsafe state: accepting jobs would either
    // bypass credits/rate limits or fail debits/refunds mid-flight. Refuse
    // new RunPod work, while keeping status/output reads available so
    // already-paid jobs remain recoverable.
    const meteringReady =
      meter !== null &&
      meter.serviceKey !== undefined &&
      meter.serviceKey !== ''
    if (isProcessRequest && requestedTier !== null && !meteringReady) {
      return json(
        {
          error:
            'Server processing protection is unavailable. Use Browser mode instead.',
        },
        503,
      )
    }
    if (
      method === 'GET' &&
      url.pathname === '/api/uvr/health' &&
      !meteringReady
    ) {
      return json(
        {
          status: 'unavailable',
          version: 'runpod-bridge',
          code: 'metering_unconfigured',
          error:
            'Server processing protection is unavailable. Use Browser mode instead.',
        },
        503,
      )
    }
    try {
      const requireSigned = env.UVR_REQUIRE_SIGNED_SESSION === '1'
      const unsignedReadSunsetMs =
        env.JWT_SECRET !== undefined && env.JWT_SECRET !== '' && !requireSigned
          ? await resolveUnsignedReadSunsetMs(env.SHARE_STORE)
          : undefined
      const handled = await handleRunpodRequest(
        request,
        url,
        method,
        runpod,
        meter,
        // R2Bucket's overloaded put() doesn't structurally match the
        // bridge's minimal interface; the runtime shape is compatible.
        (env.UVR_INPUT_BUCKET ?? null) as UvrInputBucket | null,
        env.RUNPOD_STEM_PREFIX ?? 'runpod',
        {
          inlineStems: native,
          sessionAuth:
            env.JWT_SECRET !== undefined && env.JWT_SECRET !== ''
              ? {
                  userId: auth?.sub,
                  secret: env.JWT_SECRET,
                  requireSigned,
                  unsignedReadSunsetMs,
                }
              : undefined,
        },
      )
      if (handled !== null) return handled
      // A valid process request can still be unhandled when the selected
      // tier has no endpoint. Never let that configuration gap fall
      // through to the legacy, unmetered container.
      if (isProcessRequest) {
        return json(
          {
            error:
              'The selected server processing tier is not available right now. Use Browser mode instead.',
          },
          503,
        )
      }
    } catch (err) {
      console.error('[worker] runpod error:', err)
      return json(
        {
          error: 'RunPod dispatch failed',
          detail: err instanceof Error ? err.message : String(err),
        },
        502,
      )
    }
  } else {
    // Server mode is GPU-only: a RunPod-opted request must never fall
    // through to the CPU container (slower, unmetered — free paid-looking
    // jobs). Without RunPod configured it gets a clear 503 instead.
    const rejected = rejectUnconfiguredRunpod(request, url, method)
    if (rejected !== null) return rejected
  }

  const stripped = url.pathname.replace(/^\/api\/uvr/, '')
  if (env.UVR_SERVICE === undefined) {
    return json(
      {
        status: 'unavailable',
        error: 'Cloud separation service is not available in this environment.',
      },
      503,
    )
  }
  console.log(`[worker] proxying /api/uvr${stripped} → container`)

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const container = env.UVR_SERVICE.getByName('uvr-instance') as any
    await container.start()
    const containerUrl = new URL(request.url)
    containerUrl.pathname = stripped
    const proxied = new Request(containerUrl.toString(), request)
    const resp = await container.fetch(proxied)
    console.log(`[worker] container responded: ${resp.status}`)
    return resp
  } catch (err) {
    console.error(`[worker] container fetch error:`, err)
    return json(
      {
        error: 'Container unreachable',
        detail: err instanceof Error ? err.message : String(err),
      },
      502,
    )
  }
}

// `HTMLRewriter` is a Workers runtime global with no value export; as in
// og-voiceprint-meta.ts, only the surface used here is declared.
interface CanonicalRewriter {
  on(
    selector: string,
    handlers: { element(element: { remove(): void }): void },
  ): CanonicalRewriter
  transform(response: Response): Response
}
declare const HTMLRewriter: { new (): CanonicalRewriter }

/**
 * An answer that asks search engines to leave its URL out of the index, its
 * status and body as they were, less the document's canonical link. Set
 * here, on the Worker's own response: the paths that get it are in
 * `assets.run_worker_first`, so this Worker answers them before the asset
 * layer does. A canonical to another URL beside noindex says two contrary
 * things, and a search engine may carry the noindex over to that URL: the
 * home page for the shell, /mirror for a shared card.
 */
function noindexed(response: Response): Response {
  const headers = new Headers(response.headers)
  headers.set('X-Robots-Tag', 'noindex')
  const answer = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
  const html = (headers.get('Content-Type') ?? '').includes('text/html')
  if (response.status !== 200 || !html) return answer
  return new HTMLRewriter()
    .on('link[rel="canonical"]', {
      element(link) {
        link.remove()
      },
    })
    .transform(answer)
}

/** The asset layer's answer, with `no-store` when it is an error. */
function uncachedIfError(response: Response): Response {
  if (response.status < 400) return response
  const uncached = new Response(response.body, response)
  uncached.headers.set('Cache-Control', 'no-store')
  return uncached
}

/**
 * A picture in sent mail, from the asset layer, never cached when missing.
 *
 * Every missing path gets the same 404 page with the same ETag, so a cache
 * that stored the page under a picture's URL revalidates with it and the
 * asset layer answers 304, with the year of caching. A picture is never
 * HTML: that 304 is asked again without the condition, and the 404 it stands
 * for goes out uncached.
 */
async function mailPicture(request: Request, env: Env): Promise<Response> {
  const response = await env.ASSETS.fetch(request)
  const type = response.headers.get('Content-Type') ?? ''
  if (response.status !== 304 || !type.startsWith('text/html')) {
    return uncachedIfError(response)
  }
  const headers = new Headers(request.headers)
  headers.delete('If-None-Match')
  headers.delete('If-Modified-Since')
  return uncachedIfError(
    await env.ASSETS.fetch(new Request(request, { headers })),
  )
}

export default {
  async fetch(request: Request, env: Env, ctx?: WaitUntil): Promise<Response> {
    const url = new URL(request.url)
    const method = request.method

    console.log(`[worker] ${method} ${redactUvrPathname(url.pathname)}`)

    // Proxy UVR API requests to the UVR backend (RunPod GPU or CPU container).
    // The native app is the one cross-origin caller (native-app-cors.ts): its
    // preflight is answered here, and its answers carry the header it needs.
    // Every other caller gets exactly what it always got.
    if (url.pathname.startsWith('/api/uvr/')) {
      const nativeOrigin = nativeAppOrigin(request)
      if (nativeOrigin === null) {
        return routeUvr(request, env, url, method, false)
      }
      if (method === 'OPTIONS') return nativePreflight(nativeOrigin)
      return withNativeCors(
        await routeUvr(request, env, url, method, true),
        nativeOrigin,
      )
    }

    // Same-origin Content Studio proxy for Cloudflare Access. Keeps
    // CF_Authorization first-party on the app origin and forwards the verified
    // Access JWT to db-worker without third-party cookies or X-Admin-Key.
    if (url.pathname.startsWith(ADMIN_PROXY_PREFIX)) {
      return handleAdminProxyRequest(request, url, env.DB_API_URL)
    }

    // Shared voiceprint cards — /api/og/card/*  →  KV-backed
    if (url.pathname.startsWith('/api/og/')) {
      const ogResp = await handleOgCardRequest(request, env)
      if (ogResp !== null) return ogResp
    }

    // Share link shortener — /api/share/*  →  KV-backed
    if (url.pathname.startsWith('/api/share/')) {
      const shareResp = await handleShareRequest(request, env)
      if (shareResp) return shareResp
    }

    // Guided-exercise playback is stored permanently by the db-worker, but
    // browser media policy intentionally allows only same-origin audio. Proxy
    // the small public playback derivative through the app domain while
    // retaining its immutable cache, range, and entity headers.
    if (url.pathname.startsWith('/api/guided-media/')) {
      if (method !== 'GET' && method !== 'HEAD') {
        return json({ error: 'Method not allowed' }, 405)
      }
      if (env.DB_API_URL === undefined || env.DB_API_URL === '') {
        return json({ error: 'Guided media service is unavailable' }, 503)
      }
      try {
        const upstream = new URL(url.pathname + url.search, env.DB_API_URL)
        return await fetch(new Request(upstream.toString(), request))
      } catch (err) {
        console.error('[worker] guided media proxy error:', err)
        return json({ error: 'Guided media service is unavailable' }, 502)
      }
    }

    // Unmatched /api/* must 404 as JSON, not fall through to the SPA shell
    // below — with not_found_handling=single-page-application the asset binding
    // returns index.html for any unknown path, which would be wrong for an API.
    if (url.pathname.startsWith('/api/')) {
      return json({ error: 'Not found' }, 404)
    }

    // The mirror.* subdomain sends every visitor to the apex: `/` to
    // /mirror, any other path as it is, the query kept (?v= share links,
    // &og=, utm_*, gclid). One origin for the Mirror, the one the account
    // worker accepts, so the account ask works for everybody. Paths the asset
    // layer serves without this worker are sent on by the Mirror's entry
    // (lib/mirror-subdomain.ts). Other methods go on as before.
    if (method === 'GET' || method === 'HEAD') {
      const apex = apexMirrorUrl(request.url)
      if (apex !== null) return Response.redirect(apex, 301)
    }

    // Find Your Pitch's lesson pages, its hub, the sitemap and llms.txt answer
    // as the admin console's lesson state has them: a lesson held back is the
    // 404 page, a published one carries the state and its picked hook, and the
    // hub and the listings name the live lessons (src/lesson-gate.ts).
    const lessonResp = await handleLessonRequest(request, env, ctx)
    if (lessonResp !== null) return lessonResp

    // Voice Mirror — the standalone entry (mirror.html) is served for its
    // path on the main domain and the SEO alias landings. Hashed /assets/*
    // requests fall through untouched.
    //
    // All the rewrites below fetch the EXTENSIONLESS path and let the asset
    // layer's html_handling resolve it to the .html file. Fetching the .html
    // path directly makes ASSETS.fetch answer with its own drop-`.html` 307
    // redirect instead of the content — which the worker would pass through,
    // so mirror.mercurypitch.com/ and every glass alias redirected instead of
    // serving (observed live 2026-08-08).
    if (MIRROR_PATHS.has(url.pathname) && method === 'GET') {
      const mirrorUrl = new URL(request.url)
      mirrorUrl.pathname = '/mirror'
      const mirrorResp = await env.ASSETS.fetch(
        new Request(mirrorUrl.toString(), request),
      )
      // A shared voiceprint has to unfurl as itself. Crawlers never run the
      // code that reads `?v=`, so the card has to be true in the HTML.
      const decorated = await decorateVoiceprintMeta(mirrorResp, url, (id) =>
        ogCardExists(env, id),
      )
      // And a link that carries one is one singer's card, not a page of the
      // site: its title can carry the name they chose to share
      // (og-voiceprint-meta.ts). An unfurl reads the tags, never this header,
      // so the card still shows wherever the link is sent.
      return url.searchParams.has(VOICEPRINT_PARAM)
        ? noindexed(decorated)
        : decorated
    }

    // Vocal range — same local analysis engine, but a distinct document whose
    // metadata and first/result H1 answer the range-search intent directly.
    if (VOCAL_RANGE_PATHS.has(url.pathname) && method === 'GET') {
      const rangeUrl = new URL(request.url)
      rangeUrl.pathname = '/vocal-range-test'
      return env.ASSETS.fetch(new Request(rangeUrl.toString(), request))
    }

    // Karaoke Night — same standalone-entry treatment as the mirror.
    // /karaoke maps to karaoke.html via html_handling; /karaoke-night has its
    // own emitted alias file, so both spellings resolve at the asset layer.
    if (KARAOKE_PATHS.has(url.pathname) && method === 'GET') {
      const karaokeUrl = new URL(request.url)
      karaokeUrl.pathname = '/karaoke'
      return env.ASSETS.fetch(new Request(karaokeUrl.toString(), request))
    }

    // Exercise deep links serve the studio shell with the URL intact, so the
    // client still reads the slug off the path. Fetching '/' rather than
    // '/index.html' for the same reason as the aliases above: ASSETS.fetch
    // answers an explicit .html path with a drop-`.html` redirect.
    //
    // Each slug answers 200 with the home document and its canonical, so a
    // crawler that follows one finds a duplicate of /. X-Robots-Tag keeps the
    // slugs out of the index without breaking the link (SEO recheck, 14 Oct
    // 2026). It is set on the Worker's own response, because these paths are
    // in assets.run_worker_first.
    if (EXERCISE_PATH.test(url.pathname) && method === 'GET') {
      const shellUrl = new URL(request.url)
      shellUrl.pathname = '/'
      return noindexed(
        await env.ASSETS.fetch(new Request(shellUrl.toString(), request)),
      )
    }

    // Admin entries serve the shell; the client rewrites the URL to the hash
    // route before App mounts, so the pathname never has to survive. The
    // shell is the home document with its canonical, so each admin path read
    // to a crawler as an indexable copy of /: X-Robots-Tag keeps them out,
    // as it does the exercise links above (SEO audit, 6 Nov 2026).
    if (ADMIN_PATH.test(url.pathname) && method === 'GET') {
      const shellUrl = new URL(request.url)
      shellUrl.pathname = '/'
      return noindexed(
        await env.ASSETS.fetch(new Request(shellUrl.toString(), request)),
      )
    }

    // Glass — alias paths serve glass.html content with the URL preserved
    // (canonical <link> in glass.html points at /glass, so search engines
    // consolidate). These fire for real navigations because the aliases are
    // in assets.run_worker_first (wrangler.jsonc) — no byte-copied HTML.
    if (GLASS_PATHS.has(url.pathname) && method === 'GET') {
      const glassUrl = new URL(request.url)
      glassUrl.pathname = '/glass'
      return env.ASSETS.fetch(new Request(glassUrl.toString(), request))
    }

    // Pictures in sent mail. public/_headers caches /email/* for a year,
    // immutable, and the asset layer puts that header on a 404 as well. A
    // picture asked for before its deploy lands (the DB Worker goes live
    // about 30 s ahead of the static files on a release tag) would then stay
    // missing for a year in an image proxy or a mail app that cached the
    // miss. An existing file keeps its year; an error is never stored.
    if (url.pathname.startsWith('/email/')) {
      return mailPicture(request, env)
    }

    // The Cast receiver (cast-receiver.html), with a policy of its own in
    // place of the site's, which would block Google's Web Receiver SDK and
    // the socket it opens to the Cast device
    // (src/lib/cast-receiver/receiver-headers.ts). Asked for by its
    // extensionless path, as the aliases above.
    if (url.pathname === CAST_RECEIVER_PATH && method === 'GET') {
      return withCastReceiverHeaders(await env.ASSETS.fetch(request))
    }

    // All other requests (static assets, SPA routes) are served by the assets
    // binding. Security headers (CSP-Report-Only, X-Content-Type-Options,
    // Referrer-Policy, HSTS) are applied to asset/document responses via
    // public/_headers — the Cloudflare assets runtime serves these directly and
    // bypasses the Worker, so headers set here would not reach the browser.
    return env.ASSETS.fetch(request)
  },
}
