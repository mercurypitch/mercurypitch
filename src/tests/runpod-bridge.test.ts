// ============================================================
// RunPod bridge — request/response handling tests (mocked fetch)
// ============================================================

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RunpodConfig } from '@/lib/runpod'
import { coerceFormString, decodeStemKey, extFromName, handleRunpodRequest, parseStems, rejectUnconfiguredRunpod, } from '@/lib/runpod-bridge'

const CFG: RunpodConfig = {
  apiKey: 'key-123',
  endpoints: { gpu: 'ep-gpu', cpu: 'ep-cpu' },
  defaultTier: 'gpu',
  baseUrl: 'https://api.runpod.ai/v2',
}
const GPU_ONLY: RunpodConfig = { ...CFG, endpoints: { gpu: 'ep-gpu' } }

function mockFetchOnce(body: unknown, ok = true, status = 200) {
  return vi.spyOn(global, 'fetch').mockResolvedValue({
    ok,
    status,
    statusText: ok ? 'OK' : 'Error',
    json: () => Promise.resolve(body),
  } as Response)
}

function req(path: string, init?: RequestInit): { request: Request; url: URL } {
  const request = new Request(`https://x.test${path}`, init)
  return { request, url: new URL(request.url) }
}

// Build a process request with a stubbed formData() so the File instance is
// our global File (a real Request body round-trip mixes jsdom/undici types,
// breaking `instanceof File`).
function processReq(
  path: string,
  opts: {
    headers?: Record<string, string>
    fields?: Record<string, string>
    file?: File
  } = {},
): { request: Request; url: URL } {
  const url = new URL(`https://x.test${path}`)
  const fd = new FormData()
  if (opts.file !== undefined) fd.append('file', opts.file)
  for (const [k, v] of Object.entries(opts.fields ?? {})) fd.append(k, v)
  const headers = new Headers(opts.headers ?? {})
  const model = opts.fields?.model
  if (model !== undefined && !headers.has('X-UVR-Model')) {
    headers.set('X-UVR-Model', model)
  }
  const request = {
    headers,
    formData: vi.fn(() => Promise.resolve(fd)),
  } as unknown as Request
  return { request, url }
}

function smallFile(): File {
  const bytes = new Uint8Array([1, 2, 3])
  const f = new File([bytes], 'song.mp3', { type: 'audio/mpeg' })
  // jsdom's File may lack arrayBuffer(); the bridge needs it for base64 input.
  if (typeof f.arrayBuffer !== 'function') {
    Object.defineProperty(f, 'arrayBuffer', {
      value: () => Promise.resolve(bytes.buffer),
    })
  }
  return f
}

/** A File that reports `size` bytes without allocating them, with a stub
 *  stream() (the R2 upload path streams the body). */
function bigFile(size: number, name = 'big.mp3'): File {
  const f = new File([new Uint8Array(1)], name, { type: 'audio/mpeg' })
  Object.defineProperty(f, 'size', { value: size })
  Object.defineProperty(f, 'stream', {
    value: () => new ReadableStream(),
  })
  return f
}

/** Minimal R2 bucket stub: records put() calls and serves list()/get() from a
 *  fixed set of objects (for the stem-recovery fallback tests). */
function mockBucket(
  objects: { key: string; size: number }[] = [],
  bodies: Record<string, ReadableStream> = {},
) {
  return {
    put: vi.fn((_key: string, _value?: unknown, _opts?: unknown) =>
      Promise.resolve({}),
    ),
    list: vi.fn((opts?: { prefix?: string; limit?: number }) => {
      const prefix = opts?.prefix ?? ''
      return Promise.resolve({
        objects: objects.filter((o) => o.key.startsWith(prefix)),
      })
    }),
    get: vi.fn((key: string) =>
      Promise.resolve(
        bodies[key] !== undefined ? { body: bodies[key], size: 1 } : null,
      ),
    ),
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
})

// ── process ─────────────────────────────────────────────────────

describe('handleRunpodRequest — process', () => {
  it('returns null without the opt-in (falls through to the container)', async () => {
    const { request, url } = processReq('/api/uvr/process', {
      file: smallFile(),
    })
    expect(await handleRunpodRequest(request, url, 'POST', CFG)).toBeNull()
  })

  it('submits to the GPU endpoint by default and returns an rp_gpu_ session', async () => {
    const spy = mockFetchOnce({ id: 'job-1', status: 'IN_QUEUE' })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
    })

    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(200)
    const body = (await res?.json()) as { session_id: string; status: string }
    expect(body.session_id).toBe('rp_gpu_job-1')
    expect(body.status).toBe('processing')
    expect(spy.mock.calls[0][0]).toBe('https://api.runpod.ai/v2/ep-gpu/run')
  })

  it('routes the cpu tier to the cpu endpoint with an rp_cpu_ session', async () => {
    const spy = mockFetchOnce({ id: 'job-2' })
    const { request, url } = processReq(
      '/api/uvr/process?provider=runpod-cpu',
      {
        file: smallFile(),
      },
    )

    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    const body = (await res?.json()) as { session_id: string }
    expect(body.session_id).toBe('rp_cpu_job-2')
    expect(spy.mock.calls[0][0]).toBe('https://api.runpod.ai/v2/ep-cpu/run')
  })

  it('falls back to the default tier when the requested one is absent', async () => {
    const spy = mockFetchOnce({ id: 'job-3' })
    const { request, url } = processReq(
      '/api/uvr/process?provider=runpod-cpu',
      {
        file: smallFile(),
      },
    )

    // GPU-only config: a cpu request resolves to gpu.
    const res = await handleRunpodRequest(request, url, 'POST', GPU_ONLY)
    const body = (await res?.json()) as { session_id: string }
    expect(body.session_id).toBe('rp_gpu_job-3')
    expect(spy.mock.calls[0][0]).toBe('https://api.runpod.ai/v2/ep-gpu/run')
  })

  it('400s when no file is provided', async () => {
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      fields: { model: 'roformer' },
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(400)
  })

  it('400s an unknown model without submitting a job', async () => {
    const spy = mockFetchOnce({ id: 'never' })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
      fields: { model: 'evil_random_weights.ckpt' },
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(400)
    const body = (await res?.json()) as { error: string }
    expect(body.error).toContain('Unknown model')
    expect(spy).not.toHaveBeenCalled()
  })

  it('passes allowlisted models through, including the legacy name', async () => {
    for (const model of ['roformer', 'karaoke', 'UVR-MDX-NET-Inst_HQ_3']) {
      // Re-spying on the same global fetch accumulates calls across loop
      // iterations — always assert on the latest submit.
      const spy = mockFetchOnce({ id: `job-${model}` })
      const { request, url } = processReq('/api/uvr/process', {
        headers: { 'x-uvr-provider': 'runpod' },
        file: smallFile(),
        fields: { model },
      })
      const res = await handleRunpodRequest(request, url, 'POST', CFG)
      expect(res?.status).toBe(200)
      const lastCall = spy.mock.calls.at(-1)
      const sent = JSON.parse(lastCall?.[1]?.body as string) as {
        input: { model: string }
      }
      expect(sent.input.model).toBe(model)
    }
  })

  it('503s a >7 MB upload when no R2 bucket is wired', async () => {
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: bigFile(8 * 1024 * 1024, 'big.wav'),
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(503)
  })

  it('413s an upload over the 95 MB hard cap', async () => {
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: bigFile(96 * 1024 * 1024, 'huge.wav'),
    })
    const res = await handleRunpodRequest(
      request,
      url,
      'POST',
      CFG,
      null,
      mockBucket(),
    )
    expect(res?.status).toBe(413)
  })

  it('rejects an oversized multipart body before parsing it', async () => {
    const { request, url } = processReq('/api/uvr/process', {
      headers: {
        'x-uvr-provider': 'runpod',
        'content-length': String(96 * 1024 * 1024),
      },
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(413)
    expect(request.formData).not.toHaveBeenCalled()
  })

  it('rejects a form model that differs from the admitted model', async () => {
    const spy = mockFetchOnce({ id: 'must-not-run' })
    const { request, url } = processReq('/api/uvr/process', {
      headers: {
        'x-uvr-provider': 'runpod',
        'x-uvr-model': 'roformer',
      },
      file: smallFile(),
      fields: { model: 'mdx' },
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(400)
    expect(spy).not.toHaveBeenCalled()
  })

  it('streams a >7 MB file to R2 and passes audio_s3_key (not base64)', async () => {
    const spy = mockFetchOnce({ id: 'job-big' })
    const bucket = mockBucket()
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: bigFile(20 * 1024 * 1024, 'My Song.mp3'),
    })
    const res = await handleRunpodRequest(
      request,
      url,
      'POST',
      CFG,
      null,
      bucket,
    )
    expect(res?.status).toBe(200)
    // Uploaded once, under input/ with a .mp3 extension.
    expect(bucket.put).toHaveBeenCalledTimes(1)
    const key = bucket.put.mock.calls[0][0] as string
    expect(key).toMatch(/^input\/[0-9a-f-]+\.mp3$/)
    // The job carries the key, not inline base64.
    const sent = JSON.parse(spy.mock.calls[0][1]?.body as string) as {
      input: { audio_s3_key?: string; audio_base64?: string }
    }
    expect(sent.input.audio_s3_key).toBe(key)
    expect(sent.input.audio_base64).toBeUndefined()
  })

  it('inlines a ≤7 MB file as base64 (no R2 upload)', async () => {
    const spy = mockFetchOnce({ id: 'job-small' })
    const bucket = mockBucket()
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
    })
    await handleRunpodRequest(request, url, 'POST', CFG, null, bucket)
    expect(bucket.put).not.toHaveBeenCalled()
    const sent = JSON.parse(spy.mock.calls[0][1]?.body as string) as {
      input: { audio_base64?: string; audio_s3_key?: string }
    }
    expect(sent.input.audio_base64).toBeDefined()
    expect(sent.input.audio_s3_key).toBeUndefined()
  })

  it('ignores a client-supplied audio_url and inlines the file (no SSRF)', async () => {
    const spy = mockFetchOnce({ id: 'job-4' })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
      fields: { audio_url: 'https://r2.test/song.mp3' },
    })

    await handleRunpodRequest(request, url, 'POST', CFG)
    const sent = JSON.parse(spy.mock.calls[0][1]?.body as string) as {
      input: { audio_url?: string; audio_base64?: string }
    }
    // The GPU worker must never be handed a caller-chosen URL to fetch.
    expect(sent.input.audio_url).toBeUndefined()
    expect(sent.input.audio_base64).toBeDefined()
  })

  it('answers busy, try again, when RunPod returns no job id', async () => {
    mockFetchOnce({ error: 'no capacity' })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(503)
    expect(res?.headers.get('Retry-After')).toBe('60')
    expect(await res?.json()).toEqual({
      error: 'The studio is busy right now. Try again in a minute.',
    })
  })

  it('answers busy, try again, when RunPod refuses the submit', async () => {
    // An endpoint with no workers to give, or RunPod itself down: submitJob
    // throws. That used to escape to the worker's catch-all as a 502, which
    // the app's import queue showed as "could not be sent".
    mockFetchOnce({}, false, 500)
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(503)
    expect(res?.headers.get('Retry-After')).toBe('60')
  })
})

// ── status ──────────────────────────────────────────────────────

describe('handleRunpodRequest — status', () => {
  it('maps a completed job to the app status contract', async () => {
    mockFetchOnce({
      status: 'COMPLETED',
      output: {
        stems: [{ stem: 'vocal', filename: 'v.flac', url: 'https://r2/v' }],
      },
    })
    const { request, url } = req('/api/uvr/status/rp_gpu_job-1')
    const res = await handleRunpodRequest(request, url, 'GET', CFG)
    const body = (await res?.json()) as {
      status: string
      files: { path: string }[]
    }
    expect(body.status).toBe('completed')
    expect(body.files[0].path).toBe('/api/uvr/output/rp_gpu_job-1/vocal')
  })

  it('returns null for a non-RunPod (container UUID) session', async () => {
    const { request, url } = req(
      '/api/uvr/status/123e4567-e89b-12d3-a456-426614174000',
    )
    expect(await handleRunpodRequest(request, url, 'GET', CFG)).toBeNull()
  })

  it('404s when the session tier is not configured', async () => {
    const { request, url } = req('/api/uvr/status/rp_cpu_job-1')
    const res = await handleRunpodRequest(request, url, 'GET', GPU_ONLY)
    expect(res?.status).toBe(404)
  })

  it('recovers a forgotten job from R2 when RunPod 404s the status', async () => {
    // RunPod no longer has the job (result expired ~30 min) → status throws.
    mockFetchOnce({}, false, 404)
    const bucket = mockBucket([
      { key: 'runpod/job-9/My Song_(Vocals)_roformer.flac', size: 111 },
      { key: 'runpod/job-9/My Song_(Instrumental)_roformer.flac', size: 222 },
    ])
    const { request, url } = req('/api/uvr/status/rp_gpu_job-9')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      bucket,
      'runpod',
    )
    const body = (await res?.json()) as {
      status: string
      files: { stem: string; path: string }[]
    }
    expect(body.status).toBe('completed')
    expect(body.files.map((f) => f.stem).sort()).toEqual([
      'instrumental',
      'vocal',
    ])
    expect(body.files.find((f) => f.stem === 'vocal')?.path).toBe(
      '/api/uvr/output/rp_gpu_job-9/vocal',
    )
    // Scoped the list to exactly this job's stem folder.
    expect(bucket.list).toHaveBeenCalledWith({ prefix: 'runpod/job-9/' })
  })

  it('reports expired (terminal) when RunPod 404s and R2 has no stems', async () => {
    mockFetchOnce({}, false, 404)
    const bucket = mockBucket([])
    const { request, url } = req('/api/uvr/status/rp_gpu_gone')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      bucket,
      'runpod',
    )
    const body = (await res?.json()) as { status: string; error: string }
    expect(body.status).toBe('error')
    expect(body.error).toMatch(/expired/i)
  })
})

// ── status: only a 404 means the job is gone (review S7) ─────────
//
// A transient failure of RunPod's status API (a 429, a 5xx, a dropped
// connection) was answered as "Your separated stems have expired", a
// terminal error. The native room shows that as an expired song, and under
// D12 an expired song is not refunded, so a network blip cost the singer a
// song while the job was still running. Only RunPod's 404 says the job is
// gone; anything else keeps the client polling.

describe('handleRunpodRequest — status when RunPod does not answer', () => {
  const transient: Array<[string, () => Promise<Response>]> = [
    [
      'a 503',
      async () =>
        Promise.resolve({
          ok: false,
          status: 503,
          statusText: 'Service Unavailable',
          json: () => Promise.resolve({}),
        } as Response),
    ],
    [
      'a 429',
      async () =>
        Promise.resolve({
          ok: false,
          status: 429,
          statusText: 'Too Many Requests',
          json: () => Promise.resolve({}),
        } as Response),
    ],
    [
      'a 500',
      async () =>
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Internal Server Error',
          json: () => Promise.resolve({}),
        } as Response),
    ],
    [
      'a dropped connection',
      async () => Promise.reject(new TypeError('fetch failed')),
    ],
  ]

  it.each(transient)(
    '%s keeps the client polling, with nothing in R2 yet',
    async (_, respond) => {
      vi.spyOn(global, 'fetch').mockImplementation(respond)
      const bucket = mockBucket([])
      const { request, url } = req('/api/uvr/status/rp_gpu_running-job')
      const res = await handleRunpodRequest(
        request,
        url,
        'GET',
        CFG,
        null,
        bucket,
        'runpod',
      )
      const body = (await res?.json()) as {
        status: string
        error?: string
        files: unknown[]
      }
      expect(res?.status).toBe(200)
      expect(body.status).toBe('processing')
      expect(body.error).toBeUndefined()
      expect(body.files).toEqual([])
    },
  )

  it('keeps polling with no bucket at all', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(async () =>
      Promise.reject(new TypeError('fetch failed')),
    )
    const { request, url } = req('/api/uvr/status/rp_gpu_running-job')
    const res = await handleRunpodRequest(request, url, 'GET', CFG)
    const body = (await res?.json()) as { status: string }
    expect(body.status).toBe('processing')
  })

  it('still recovers a finished job from R2 when RunPod blips', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(async () =>
      Promise.resolve({
        ok: false,
        status: 503,
        statusText: 'Service Unavailable',
        json: () => Promise.resolve({}),
      } as Response),
    )
    const bucket = mockBucket([
      { key: 'runpod/job-7/Song_(Vocals)_roformer.mp3', size: 11 },
      { key: 'runpod/job-7/Song_(Instrumental)_roformer.mp3', size: 22 },
    ])
    const { request, url } = req('/api/uvr/status/rp_gpu_job-7')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      bucket,
      'runpod',
    )
    const body = (await res?.json()) as { status: string }
    expect(body.status).toBe('completed')
  })

  it('refunds nothing for a blip: the job may yet deliver', async () => {
    const fetched = vi
      .spyOn(global, 'fetch')
      .mockImplementation(async () =>
        Promise.reject(new TypeError('fetch failed')),
      )
    const meter = { baseUrl: 'https://db.test', serviceKey: 'service-key' }
    const { request, url } = req('/api/uvr/status/rp_gpu_running-job')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      meter,
      mockBucket([]),
      'runpod',
    )
    const body = (await res?.json()) as { status: string }
    expect(body.status).toBe('processing')
    expect(
      fetched.mock.calls.filter(([target]) =>
        String(target).includes('/api/billing/refund'),
      ),
    ).toEqual([])
  })
})

// ── output ──────────────────────────────────────────────────────

describe('handleRunpodRequest — output', () => {
  it('redirects to the stem storage URL', async () => {
    mockFetchOnce({
      status: 'COMPLETED',
      output: {
        stems: [{ stem: 'vocal', filename: 'v.flac', url: 'https://r2/v' }],
      },
    })
    const { request, url } = req('/api/uvr/output/rp_gpu_job-1/vocal')
    const res = await handleRunpodRequest(request, url, 'GET', CFG)
    expect(res?.status).toBe(302)
    expect(res?.headers.get('location')).toBe('https://r2/v')
  })

  it('streams inline base64 stems with the right content type', async () => {
    mockFetchOnce({
      status: 'COMPLETED',
      output: {
        stems: [
          {
            stem: 'vocal',
            filename: 'v.flac',
            data_base64: globalThis.btoa('hello'),
          },
        ],
      },
    })
    const { request, url } = req('/api/uvr/output/rp_gpu_job-1/vocal')
    const res = await handleRunpodRequest(request, url, 'GET', CFG)
    expect(res?.status).toBe(200)
    expect(res?.headers.get('content-type')).toBe('audio/flac')
    expect(new TextDecoder().decode(await res!.arrayBuffer())).toBe('hello')
  })

  it('404s when the job is not complete yet', async () => {
    mockFetchOnce({ status: 'IN_PROGRESS' })
    const { request, url } = req('/api/uvr/output/rp_gpu_job-1/vocal')
    const res = await handleRunpodRequest(request, url, 'GET', CFG)
    expect(res?.status).toBe(404)
  })

  it('serves a stem straight from R2 when RunPod no longer has the job', async () => {
    // RunPod 404s the status; the stem bytes still live in R2 (~24 h).
    mockFetchOnce({}, false, 404)
    const key = 'runpod/job-7/Song_(Vocals)_roformer.flac'
    const bucket = mockBucket([{ key, size: 10 }], {
      [key]: new ReadableStream(),
    })
    const { request, url } = req('/api/uvr/output/rp_gpu_job-7/vocal')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      bucket,
      'runpod',
    )
    expect(res?.status).toBe(200)
    expect(res?.headers.get('content-type')).toBe('audio/flac')
    expect(bucket.get).toHaveBeenCalledWith(key)
  })

  it('streams the stem itself for the native app, from R2 first', async () => {
    // A redirect would send the app to another origin, which has granted it
    // nothing: the worker hands over the bytes instead.
    const fetches = mockFetchOnce({
      status: 'COMPLETED',
      output: {
        stems: [{ stem: 'vocal', filename: 'v.mp3', url: 'https://r2/v' }],
      },
    })
    const key = 'runpod/job-1/Song_(Vocals)_roformer.mp3'
    const bucket = mockBucket([{ key, size: 10 }], {
      [key]: new ReadableStream(),
    })
    const { request, url } = req('/api/uvr/output/rp_gpu_job-1/vocal')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      bucket,
      'runpod',
      { inlineStems: true },
    )
    expect(res?.status).toBe(200)
    expect(res?.headers.get('content-type')).toBe('audio/mpeg')
    expect(bucket.get).toHaveBeenCalledWith(key)
    // Only the status was asked of RunPod; the stem URL was never fetched.
    expect(fetches).toHaveBeenCalledTimes(1)
  })

  it('fetches the stem for the native app when R2 does not have it', async () => {
    const fetches = vi
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            status: 'COMPLETED',
            output: {
              stems: [
                { stem: 'vocal', filename: 'v.flac', url: 'https://r2/v' },
              ],
            },
          }),
      } as Response)
      .mockResolvedValueOnce(new Response('hello', { status: 200 }))
    const { request, url } = req('/api/uvr/output/rp_gpu_job-1/vocal')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      mockBucket(),
      'runpod',
      { inlineStems: true },
    )
    expect(res?.status).toBe(200)
    expect(res?.headers.get('content-type')).toBe('audio/flac')
    expect(await res?.text()).toBe('hello')
    expect(String(fetches.mock.calls[1]?.[0])).toBe('https://r2/v')
  })

  it('502s the native app when the stem cannot be fetched', async () => {
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            status: 'COMPLETED',
            output: {
              stems: [
                { stem: 'vocal', filename: 'v.flac', url: 'https://r2/v' },
              ],
            },
          }),
      } as Response)
      .mockResolvedValueOnce(new Response('gone', { status: 403 }))
    const { request, url } = req('/api/uvr/output/rp_gpu_job-1/vocal')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      null,
      'runpod',
      { inlineStems: true },
    )
    expect(res?.status).toBe(502)
  })

  it('still 404s from R2 when the wanted stem is not in the bucket', async () => {
    mockFetchOnce({}, false, 404)
    const bucket = mockBucket([
      { key: 'runpod/job-8/Song_(Instrumental)_roformer.flac', size: 10 },
    ])
    const { request, url } = req('/api/uvr/output/rp_gpu_job-8/vocal')
    const res = await handleRunpodRequest(
      request,
      url,
      'GET',
      CFG,
      null,
      bucket,
      'runpod',
    )
    expect(res?.status).toBe(404)
  })
})

// ── session (cancel) ────────────────────────────────────────────

describe('handleRunpodRequest — cancel', () => {
  it('cancels the job and reports success', async () => {
    const spy = mockFetchOnce({})
    const { request, url } = req('/api/uvr/session/rp_cpu_job-9', {
      method: 'DELETE',
    })
    const res = await handleRunpodRequest(request, url, 'DELETE', CFG)
    expect(res?.status).toBe(200)
    expect(spy.mock.calls[0][0]).toBe(
      'https://api.runpod.ai/v2/ep-cpu/cancel/job-9',
    )
  })
})

// ── pure helpers ────────────────────────────────────────────────

describe('decodeStemKey', () => {
  it('returns a bare stem key unchanged', () => {
    expect(decodeStemKey('vocal', 'rp_gpu_job-1')).toBe('vocal')
  })

  it('strips a client-double-prefixed, url-encoded path', () => {
    const doubled = encodeURIComponent('/api/uvr/output/rp_gpu_job-1/vocal')
    expect(decodeStemKey(doubled, 'rp_gpu_job-1')).toBe('vocal')
  })

  it('handles a missing rest segment', () => {
    expect(decodeStemKey(undefined, 'rp_gpu_job-1')).toBe('')
  })
})

describe('coerceFormString', () => {
  it('returns non-empty strings, else undefined', () => {
    expect(coerceFormString('x')).toBe('x')
    expect(coerceFormString('')).toBeUndefined()
    expect(coerceFormString(null)).toBeUndefined()
    expect(coerceFormString(new File([], 'a'))).toBeUndefined()
  })
})

describe('parseStems', () => {
  it('parses a JSON string array', () => {
    expect(parseStems('["vocal","instrumental"]')).toEqual([
      'vocal',
      'instrumental',
    ])
  })

  it('rejects non-arrays, non-string arrays, and junk', () => {
    expect(parseStems('')).toBeUndefined()
    expect(parseStems(null)).toBeUndefined()
    expect(parseStems('not json')).toBeUndefined()
    expect(parseStems('[1,2]')).toBeUndefined()
  })
})

// ── metering (debit on accept, refund on failure/cancel) ───────

describe('handleRunpodRequest — metering', () => {
  const METER = { baseUrl: 'https://db.test', serviceKey: 'svc' }

  /** Fetch mock dispatching by URL; records calls for assertions. */
  function mockRoutes(
    routes: Record<
      string,
      { body?: unknown; status?: number; headers?: HeadersInit; error?: Error }
    >,
  ) {
    const calls: { url: string; init?: RequestInit }[] = []
    vi.spyOn(global, 'fetch').mockImplementation((input, init) => {
      const url = String(input)
      calls.push({ url, init })
      const hit = Object.entries(routes).find(([k]) => url.includes(k))
      if (hit?.[1].error !== undefined) return Promise.reject(hit[1].error)
      const status = hit?.[1].status ?? 200
      return Promise.resolve(
        new Response(
          status === 204 ? null : JSON.stringify(hit?.[1].body ?? {}),
          {
            status,
            headers: hit?.[1].headers,
          },
        ),
      )
    })
    return calls
  }

  it('refuses admission before creating a RunPod job', async () => {
    const calls = mockRoutes({
      '/api/billing/uvr-admit': {
        body: { error: 'Too many server separations' },
        status: 429,
      },
      '/run': { body: { id: 'must-not-run' } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      file: smallFile(),
    })

    const response = await handleRunpodRequest(request, url, 'POST', CFG, METER)
    expect(response?.status).toBe(429)
    expect(request.formData).not.toHaveBeenCalled()
    expect(calls.some((call) => call.url.includes('/run'))).toBe(false)
  })

  it('debits the accepted job with the forwarded Authorization', async () => {
    const calls = mockRoutes({
      '/run': { body: { id: 'job-1' } },
      '/api/billing/debit': { body: { debited: 2, balance: 8 } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      file: smallFile(),
    })

    const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)
    expect(res?.status).toBe(200)
    const debit = calls.find((c) => c.url.includes('/api/billing/debit'))
    expect(debit).toBeDefined()
    expect((debit?.init?.headers as Record<string, string>).Authorization).toBe(
      'Bearer tok',
    )
    // The debit carries the model so the db-worker prices the job for what
    // actually runs (no model field sent → the handler default = roformer).
    expect(JSON.parse(debit?.init?.body as string)).toEqual({
      tier: 'gpu',
      jobRef: 'rp_gpu_job-1',
      model: 'roformer',
    })
  })

  it('splits a stem in place from R2 — no upload, no size cap', async () => {
    const calls = mockRoutes({
      '/api/billing/uvr-admit': { body: { allowed: true } },
      '/run': { body: { id: 'split-1' } },
      '/api/billing/debit': { body: { debited: 2, balance: 8 } },
    })
    const bucket = mockBucket([
      {
        key: 'runpod-dev/prev-job/Song_(Instrumental)_model.wav',
        size: 190 * 1024 * 1024,
      },
      {
        key: 'runpod-dev/prev-job/Song_(Vocals)_model.wav',
        size: 180 * 1024 * 1024,
      },
    ])
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      fields: {
        reuse_session: 'rp_gpu_prev-job',
        source_stem: 'instrumental',
        model: 'demucs-6s',
      },
      // Deliberately NO file: the whole point is that nothing is uploaded.
    })

    const res = await handleRunpodRequest(
      request,
      url,
      'POST',
      CFG,
      METER,
      bucket,
      'runpod-dev',
    )
    expect(res?.status).toBe(200)
    expect(bucket.put).not.toHaveBeenCalled()
    const run = calls.find((c) => c.url.includes('/run'))
    const input = JSON.parse(run?.init?.body as string).input
    expect(input.audio_s3_key).toBe(
      'runpod-dev/prev-job/Song_(Instrumental)_model.wav',
    )
    expect(input.source_stem).toBe('instrumental')
    // The reused stem's own "(Instrumental)" marker must not survive into
    // the name output files are based on — audio-separator appends the new
    // stem marker to it, and a leftover marker misclassifies every part.
    expect(input.filename).toBe('Song_Instrumental_model.wav')
  })

  it('strips parentheses from upload names so stray markers cannot misclassify stems', async () => {
    const spy = mockFetchOnce({ id: 'job-parens' })
    const file = smallFile()
    Object.defineProperty(file, 'name', { value: 'Love (Drums) Mix.mp3' })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file,
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(200)
    const sent = JSON.parse(spy.mock.calls.at(-1)?.[1]?.body as string) as {
      input: { filename: string }
    }
    expect(sent.input.filename).toBe('Love Drums Mix.mp3')
  })

  it('410s an expired reuse target so the client falls back to uploading', async () => {
    mockRoutes({
      '/api/billing/uvr-admit': { body: { allowed: true } },
      '/run': { body: { id: 'must-not-run' } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      fields: { reuse_session: 'rp_gpu_gone-job', source_stem: 'instrumental' },
    })
    const res = await handleRunpodRequest(
      request,
      url,
      'POST',
      CFG,
      METER,
      mockBucket([]),
      'runpod-dev',
    )
    expect(res?.status).toBe(410)
    const body = (await res?.json()) as { code?: string }
    expect(body.code).toBe('stem-expired')
  })

  it('still 400s a request with neither file nor reuse target', async () => {
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      fields: { model: 'roformer' },
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG, null)
    expect(res?.status).toBe(400)
  })

  it('400s a garbage duration header instead of silently base-billing', async () => {
    for (const bad of ['abc', '-5', '0', '999999']) {
      const { request, url } = processReq('/api/uvr/process', {
        headers: {
          'x-uvr-provider': 'runpod',
          'x-uvr-duration-seconds': bad,
        },
        file: smallFile(),
      })
      const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)
      expect(res?.status).toBe(400)
    }
  })

  it('prices the declared duration into the quote, the debit, and the job', async () => {
    const calls = mockRoutes({
      '/api/billing/uvr-admit': { body: { allowed: true } },
      '/run': { body: { id: 'job-long' } },
      '/api/billing/debit': { body: { debited: 2, balance: 8 } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: {
        'x-uvr-provider': 'runpod',
        Authorization: 'Bearer tok',
        'x-uvr-duration-seconds': '1080',
      },
      file: smallFile(),
    })

    const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)
    expect(res?.status).toBe(200)
    const admit = calls.find((c) => c.url.includes('/api/billing/uvr-admit'))
    expect(JSON.parse(admit?.init?.body as string).durationSeconds).toBe(1080)
    const debit = calls.find((c) => c.url.includes('/api/billing/debit'))
    expect(JSON.parse(debit?.init?.body as string).durationSeconds).toBe(1080)
    // The handler re-verifies the declared length against the probed one —
    // it must reach the job input.
    const run = calls.find((c) => c.url.includes('/run'))
    expect(
      JSON.parse(run?.init?.body as string).input.declared_duration_seconds,
    ).toBe(1080)
  })

  it('debits with the explicitly requested model', async () => {
    const calls = mockRoutes({
      '/run': { body: { id: 'job-2' } },
      '/api/billing/debit': { body: { debited: 1, balance: 9 } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      file: smallFile(),
      fields: { model: 'mdx' },
    })

    const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)
    expect(res?.status).toBe(200)
    const debit = calls.find((c) => c.url.includes('/api/billing/debit'))
    expect(
      (JSON.parse(debit?.init?.body as string) as { model: string }).model,
    ).toBe('mdx')
  })

  it('cancels the job and returns 402 when the debit is refused', async () => {
    const calls = mockRoutes({
      '/run': { body: { id: 'job-1' } },
      '/api/billing/debit': {
        body: { error: 'Insufficient credits', required: 2, balance: 0 },
        status: 402,
      },
      '/cancel/': { body: {} },
      '/api/billing/refund': { body: { refunded: 0 } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      file: smallFile(),
    })

    const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)
    expect(res?.status).toBe(402)
    const body = (await res?.json()) as { error: string; balance: number }
    expect(body.error).toBe('Insufficient credits')
    expect(body.balance).toBe(0)
    expect(calls.some((c) => c.url.includes('/cancel/job-1'))).toBe(true)
    expect(calls.some((c) => c.url.includes('/api/billing/refund'))).toBe(true)
  })

  it('does not meter when metering is off (null)', async () => {
    const calls = mockRoutes({ '/run': { body: { id: 'job-1' } } })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      file: smallFile(),
    })
    const res = await handleRunpodRequest(request, url, 'POST', CFG)
    expect(res?.status).toBe(200)
    expect(calls.some((c) => c.url.includes('/api/billing/'))).toBe(false)
  })

  it.each([
    {
      name: 'refused debit and HTTP cancellation failure',
      debitStatus: 402,
      cancelError: false,
    },
    {
      name: 'rate-limited debit and HTTP cancellation failure',
      debitStatus: 429,
      cancelError: false,
    },
    {
      name: 'lost debit response and cancellation connection failure',
      debitStatus: undefined,
      cancelError: true,
    },
  ])('still compensates after $name', async ({ debitStatus, cancelError }) => {
    const warnings = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const billingError =
      debitStatus === 402 ? 'Insufficient credits' : 'Billing busy'
    const calls = mockRoutes({
      '/api/billing/uvr-admit': { body: { allowed: true } },
      '/run': { body: { id: 'job-1' } },
      '/api/billing/debit':
        debitStatus === undefined
          ? { error: new Error('Debit response lost after commit') }
          : {
              status: debitStatus,
              body: { error: billingError, required: 2, balance: 0 },
              headers: debitStatus === 429 ? { 'Retry-After': '17' } : {},
            },
      '/cancel/': cancelError
        ? { error: new Error('Cancellation connection lost') }
        : { status: 503 },
      '/api/billing/refund': { body: { refunded: 2 } },
    })
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
      file: smallFile(),
    })

    const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)

    expect(res?.status).toBe(debitStatus ?? 503)
    expect(await res?.json()).toEqual(
      debitStatus === undefined
        ? { error: 'Server processing billing is unavailable' }
        : { error: billingError, required: 2, balance: 0 },
    )
    expect(res?.headers.get('Retry-After')).toBe(
      debitStatus === 429 ? '17' : null,
    )
    const cleanup = calls.filter(
      (c) =>
        c.url.includes('/cancel/') || c.url.endsWith('/api/billing/refund'),
    )
    expect(cleanup.map((c) => c.url)).toEqual([
      'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
      'https://db.test/api/billing/refund',
    ])
    expect(JSON.parse(cleanup[1].init?.body as string)).toEqual({
      jobRef: 'rp_gpu_job-1',
    })
    expect(cleanup[1].init?.headers).toMatchObject({ 'X-Service-Key': 'svc' })
    expect(warnings.mock.calls.flat().join(' ')).not.toContain(
      'cancelled: debit refused',
    )
    expect(errors.mock.calls.flat().join(' ')).toContain(
      'cancellation failed after debit refusal',
    )
  })

  it.each(['http', 'network'])(
    'preserves the billing refusal when cancellation and the refund both fail (%s)',
    async (failure) => {
      const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
      const calls = mockRoutes({
        '/api/billing/uvr-admit': { body: { allowed: true } },
        '/run': { body: { id: 'job-1' } },
        '/api/billing/debit': {
          status: 429,
          body: { error: 'Billing busy', required: 2, balance: 0 },
          headers: { 'Retry-After': '17' },
        },
        '/cancel/': { status: 503 },
        '/api/billing/refund':
          failure === 'http'
            ? { status: 503 }
            : { error: new Error('Refund connection lost') },
      })
      const { request, url } = processReq('/api/uvr/process', {
        headers: { 'x-uvr-provider': 'runpod', Authorization: 'Bearer tok' },
        file: smallFile(),
      })

      const res = await handleRunpodRequest(request, url, 'POST', CFG, METER)

      expect(res?.status).toBe(429)
      expect(res?.headers.get('Retry-After')).toBe('17')
      expect(await res?.json()).toEqual({
        error: 'Billing busy',
        required: 2,
        balance: 0,
      })
      expect(calls.map((call) => call.url)).toEqual([
        'https://db.test/api/billing/uvr-admit',
        'https://api.runpod.ai/v2/ep-gpu/run',
        'https://db.test/api/billing/debit',
        'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
        'https://db.test/api/billing/refund',
      ])
      const logged = errors.mock.calls.flat().join(' ')
      expect(logged).toContain('cancellation failed after debit refusal')
      expect(logged).toContain(
        failure === 'http' ? 'refund failed' : 'refund unreachable',
      )
    },
  )

  it('refunds a job whose status ends in error', async () => {
    const calls = mockRoutes({
      '/status/': { body: { status: 'FAILED', error: 'boom' } },
      '/api/billing/refund': { body: { refunded: 2 } },
    })
    const { request, url } = req('/api/uvr/status/rp_gpu_job-1')
    const res = await handleRunpodRequest(request, url, 'GET', CFG, METER)
    const body = (await res?.json()) as { status: string }
    expect(body.status).toBe('error')
    const refund = calls.find((c) => c.url.includes('/api/billing/refund'))
    expect(refund).toBeDefined()
    expect(
      (refund?.init?.headers as Record<string, string>)['X-Service-Key'],
    ).toBe('svc')
    expect(JSON.parse(refund?.init?.body as string)).toEqual({
      jobRef: 'rp_gpu_job-1',
    })
  })

  it('does not refund a completed status', async () => {
    const calls = mockRoutes({
      '/status/': {
        body: {
          status: 'COMPLETED',
          output: { stems: [{ stem: 'vocal', filename: 'v.flac', url: 'u' }] },
        },
      },
    })
    const { request, url } = req('/api/uvr/status/rp_gpu_job-1')
    await handleRunpodRequest(request, url, 'GET', CFG, METER)
    expect(calls.some((c) => c.url.includes('/api/billing/refund'))).toBe(false)
  })

  it.each([200, 204])(
    'refunds a queued job after cancellation returns HTTP %i',
    async (status) => {
      const calls = mockRoutes({
        '/status/': { body: { status: 'IN_QUEUE' } },
        '/cancel/': { body: { id: 'job-1', status: 'CANCELLED' }, status },
        '/api/billing/refund': { body: { refunded: 2 } },
      })
      const { request, url } = req('/api/uvr/session/rp_gpu_job-1')
      const res = await handleRunpodRequest(request, url, 'DELETE', CFG, METER)
      expect(res?.status).toBe(200)
      expect(await res?.json()).toMatchObject({ status: 'success' })
      expect(calls.map((call) => call.url)).toEqual([
        'https://api.runpod.ai/v2/ep-gpu/status/job-1',
        'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
        'https://db.test/api/billing/refund',
      ])
      expect(JSON.parse(calls[2].init?.body as string)).toEqual({
        jobRef: 'rp_gpu_job-1',
      })
    },
  )

  it('waits for cancellation acceptance before requesting the queued refund', async () => {
    const cancellation = Promise.withResolvers<Response>()
    const cancellationStarted = Promise.withResolvers<undefined>()
    const calls: string[] = []
    vi.spyOn(global, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      calls.push(url)
      if (url === 'https://api.runpod.ai/v2/ep-gpu/status/job-1') {
        return Response.json({ status: 'IN_QUEUE' })
      }
      if (url === 'https://api.runpod.ai/v2/ep-gpu/cancel/job-1') {
        cancellationStarted.resolve(undefined)
        return cancellation.promise
      }
      if (url === 'https://db.test/api/billing/refund') {
        return Response.json({ refunded: 2 })
      }
      throw new Error(`Unexpected request: ${url}`)
    })
    const { request, url } = req('/api/uvr/session/rp_gpu_job-1', {
      method: 'DELETE',
    })
    const pending = handleRunpodRequest(request, url, 'DELETE', CFG, METER)

    await cancellationStarted.promise
    expect(calls).toEqual([
      'https://api.runpod.ai/v2/ep-gpu/status/job-1',
      'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
    ])
    cancellation.resolve(Response.json({ id: 'job-1', status: 'CANCELLED' }))
    const res = await pending

    expect(res?.status).toBe(200)
    expect(calls).toEqual([
      'https://api.runpod.ai/v2/ep-gpu/status/job-1',
      'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
      'https://db.test/api/billing/refund',
    ])
  })

  it.each([
    { name: 'HTTP 401', status: 401 },
    { name: 'HTTP 404', status: 404 },
    { name: 'HTTP 429', status: 429 },
    { name: 'HTTP 503', status: 503 },
    {
      name: 'connection failure',
      error: new Error('Cancellation connection lost'),
    },
  ])(
    'does not refund or report success when queued cancellation fails with $name',
    async (failure) => {
      const logs = vi.spyOn(console, 'log').mockImplementation(() => {})
      const calls = mockRoutes({
        '/status/': { body: { status: 'IN_QUEUE' } },
        '/cancel/': failure,
        '/api/billing/refund': { body: { refunded: 2 } },
      })
      const { request, url } = req('/api/uvr/session/rp_gpu_job-1', {
        method: 'DELETE',
      })

      await expect(
        handleRunpodRequest(request, url, 'DELETE', CFG, METER),
      ).rejects.toThrow(
        failure.error?.message ?? `RunPod cancel failed: ${failure.status}`,
      )

      expect(calls.map((c) => c.url)).toEqual([
        'https://api.runpod.ai/v2/ep-gpu/status/job-1',
        'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
      ])
      expect(logs.mock.calls.flat().join(' ')).not.toContain('cancelled')
    },
  )

  it('rejects a failed cancellation when metering is off', async () => {
    const calls = mockRoutes({ '/cancel/': { status: 503 } })
    const { request, url } = req('/api/uvr/session/rp_cpu_job-1', {
      method: 'DELETE',
    })

    await expect(
      handleRunpodRequest(request, url, 'DELETE', CFG, null),
    ).rejects.toThrow('RunPod cancel failed: 503')
    expect(calls.map((c) => c.url)).toEqual([
      'https://api.runpod.ai/v2/ep-cpu/cancel/job-1',
    ])
  })

  it('keeps the debit when the pre-cancel status is unavailable', async () => {
    const calls = mockRoutes({
      '/status/': { status: 503 },
      '/cancel/': { body: { id: 'job-1', status: 'CANCELLED' } },
    })
    const { request, url } = req('/api/uvr/session/rp_gpu_job-1', {
      method: 'DELETE',
    })
    const res = await handleRunpodRequest(request, url, 'DELETE', CFG, METER)

    expect(res?.status).toBe(200)
    expect(await res?.json()).toMatchObject({ status: 'success' })
    expect(calls.map((c) => c.url)).toEqual([
      'https://api.runpod.ai/v2/ep-gpu/status/job-1',
      'https://api.runpod.ai/v2/ep-gpu/cancel/job-1',
    ])
  })

  it('keeps the debit when cancelling a RUNNING job (GPU time already spent)', async () => {
    const calls = mockRoutes({
      '/status/': { body: { status: 'IN_PROGRESS' } },
      '/cancel/': { body: {} },
      '/api/billing/refund': { body: { refunded: 2 } },
    })
    const { request, url } = req('/api/uvr/session/rp_gpu_job-1')
    const res = await handleRunpodRequest(request, url, 'DELETE', CFG, METER)
    expect(res?.status).toBe(200)
    expect(calls.some((c) => c.url.includes('/cancel/job-1'))).toBe(true)
    expect(calls.some((c) => c.url.includes('/api/billing/refund'))).toBe(false)
  })

  it('does not refund a CANCELLED job via the status route', async () => {
    // The cancel path already decided refundability; polling a cancelled
    // job must not claw the credit back.
    const calls = mockRoutes({
      '/status/': { body: { status: 'CANCELLED' } },
      '/api/billing/refund': { body: { refunded: 2 } },
    })
    const { request, url } = req('/api/uvr/status/rp_gpu_job-1')
    const res = await handleRunpodRequest(request, url, 'GET', CFG, METER)
    const body = (await res?.json()) as { status: string }
    expect(body.status).toBe('error')
    expect(calls.some((c) => c.url.includes('/api/billing/refund'))).toBe(false)
  })

  it('does not refund deleting an already-completed session', async () => {
    const calls = mockRoutes({
      '/status/': {
        body: {
          status: 'COMPLETED',
          output: { stems: [{ stem: 'vocal', filename: 'v.flac', url: 'u' }] },
        },
      },
      '/cancel/': { body: {} },
    })
    const { request, url } = req('/api/uvr/session/rp_gpu_job-1')
    const res = await handleRunpodRequest(request, url, 'DELETE', CFG, METER)
    expect(res?.status).toBe(200)
    expect(calls.some((c) => c.url.includes('/cancel/job-1'))).toBe(true)
    expect(calls.some((c) => c.url.includes('/api/billing/refund'))).toBe(false)
  })
})

// ── unconfigured RunPod guard (server mode is GPU-only) ────────

describe('rejectUnconfiguredRunpod', () => {
  it('503s an opted-in process request', async () => {
    const { request, url } = req('/api/uvr/process', {
      method: 'POST',
      headers: { 'x-uvr-provider': 'runpod' },
    })
    const res = rejectUnconfiguredRunpod(request, url, 'POST')
    expect(res?.status).toBe(503)
    const body = (await res?.json()) as { error: string }
    expect(body.error).toContain('Use Browser mode')
  })

  it('lets non-opted process requests fall through to the container', () => {
    const { request, url } = req('/api/uvr/process', { method: 'POST' })
    expect(rejectUnconfiguredRunpod(request, url, 'POST')).toBeNull()
  })

  it('503s follow-ups for rp_* sessions', () => {
    const { request, url } = req('/api/uvr/status/rp_gpu_job-1')
    expect(rejectUnconfiguredRunpod(request, url, 'GET')?.status).toBe(503)
  })

  it('lets container (UUID) sessions fall through', () => {
    const { request, url } = req(
      '/api/uvr/status/123e4567-e89b-12d3-a456-426614174000',
    )
    expect(rejectUnconfiguredRunpod(request, url, 'GET')).toBeNull()
  })
})

describe('extFromName', () => {
  it('keeps a sane lowercased extension', () => {
    expect(extFromName('My Song.MP3')).toBe('.mp3')
    expect(extFromName('track.flac')).toBe('.flac')
  })
  it('takes the last valid segment as the extension', () => {
    expect(extFromName('weird.name.with.wav')).toBe('.wav')
  })
  it('falls back to .mp3 for missing/odd extensions', () => {
    expect(extFromName('noext')).toBe('.mp3')
    expect(extFromName('bad.<script>')).toBe('.mp3')
    expect(extFromName('song.verylongext')).toBe('.mp3')
  })
})

// ── word times: lyrics in, times out ────────────────────────────

describe('a song sent with its lyrics', () => {
  const LYRICS = [['fusgul', 'bo'], ['kamitra']]

  async function sent(fields: Record<string, string>) {
    const spy = mockFetchOnce({ id: 'job-words' })
    const said = (['log', 'warn', 'error'] as const).map((level) =>
      vi.spyOn(console, level).mockImplementation(() => {}),
    )
    const bucket = mockBucket()
    const { request, url } = processReq('/api/uvr/process', {
      headers: { 'x-uvr-provider': 'runpod' },
      fields,
      file: smallFile(),
    })
    const res = await handleRunpodRequest(
      request,
      url,
      'POST',
      CFG,
      null,
      bucket,
    )
    const { input } = JSON.parse(spy.mock.calls[0][1]?.body as string) as {
      input: Record<string, unknown>
    }
    return { res, input, bucket, said: said.flatMap((s) => s.mock.calls) }
  }

  it('puts the words into the job, and nowhere else', async () => {
    const { res, input, bucket, said } = await sent({
      lyrics_lines: JSON.stringify(LYRICS),
    })
    expect(input.lyrics_lines).toEqual(LYRICS)
    expect(bucket.put).not.toHaveBeenCalled()
    const elsewhere = JSON.stringify([said, await res?.json()])
    expect(elsewhere).not.toContain('fusgul')
    expect(elsewhere).not.toContain('kamitra')
  })

  it.each([
    ['no lyrics', {}],
    ['lyrics it cannot read', { lyrics_lines: 'fusgul bo' }],
    [
      'more lyrics than a job takes',
      { lyrics_lines: JSON.stringify(Array(1_001).fill(['bo'])) },
    ],
    [
      'a second pass, which has no voice',
      { lyrics_lines: JSON.stringify(LYRICS), source_stem: 'instrumental' },
    ],
  ])('separates the song all the same with %s', async (_what, fields) => {
    const { res, input } = await sent(fields as Record<string, string>)
    expect(res?.status).toBe(200)
    expect(input).not.toHaveProperty('lyrics_lines')
  })

  async function finished(wordTimes: unknown) {
    mockFetchOnce({
      status: 'COMPLETED',
      output: {
        stems: [{ stem: 'vocal', filename: 'v.wav', url: 'https://r2.test/v' }],
        word_times: wordTimes,
      },
    })
    const { request, url } = req('/api/uvr/status/rp_gpu_job-words')
    const res = await handleRunpodRequest(request, url, 'GET', CFG)
    return (await res?.json()) as Record<string, unknown>
  }

  it('hands the times on with the finished song', async () => {
    const lines = [{ s: [1, 2], e: [1.5, 2.5], score: 0.9, sure: true }]
    const body = await finished({ lines })
    expect(body.status).toBe('completed')
    expect(body.word_times).toEqual({ lines })
  })

  it.each([
    ['could not time them', { error: 'took-too-long' }],
    ['sent something else', { lines: [{ s: ['x'] }] }],
  ])(
    'finishes the song without times when the worker %s',
    async (_w, times) => {
      const body = await finished(times)
      expect(body.status).toBe('completed')
      expect(body.files).toHaveLength(1)
      expect(body).not.toHaveProperty('word_times')
    },
  )
})
