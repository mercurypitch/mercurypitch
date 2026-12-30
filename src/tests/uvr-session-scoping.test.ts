// ============================================================
// UVR session capability scoping, site header policy & preview config contracts
// ============================================================

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseSession, redactUvrPathname, sanitizeRunpodErrorForLog, UNSIGNED_READ_ROLLOUT_GRACE_MS, UNSIGNED_READ_ROLLOUT_KV_KEY, } from '@/lib/runpod'
import { getProcessStatus, TerminalPollError } from '@/lib/uvr-api'
import type { Env } from '@/worker'
import worker from '@/worker'

vi.mock('@cloudflare/containers', () => ({
  Container: class Container {
    readonly mock = true
  },
  ContainerProxy: class ContainerProxy {
    readonly mock = true
  },
}))

const JWT_SECRET = 'uvr-test-jwt-secret-0123456789abcdef'

function b64url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function signTestJwt(
  userId: string,
  expOffsetSeconds = 3600,
): Promise<string> {
  const enc = new TextEncoder()
  const header = b64url(
    enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
  )
  const payload = b64url(
    enc.encode(
      JSON.stringify({
        sub: userId,
        provider: 'email',
        exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
      }),
    ),
  )
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(JWT_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    enc.encode(`${header}.${payload}`),
  )
  return `${header}.${payload}.${b64url(new Uint8Array(sig))}`
}

function directive(policy: string, name: string): string[] {
  const found = policy
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name} `))
  if (found === undefined) throw new Error(`missing CSP directive ${name}`)
  return found.split(/\s+/).slice(1)
}

describe('UVR session capability & site configuration contracts', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('enforces capability MACs on reads, owner checks on cancel and reuse, refuses dot-stripped cancel/reuse ids, and scrubs filenames and MACs from logs', async () => {
    expect(parseSession('rp_gpu_../other/job')).toBeNull()
    expect(parseSession('rp_gpu_bad/slash')).toBeNull()

    const tokenA = await signTestJwt('singer-a')
    const tokenB = await signTestJwt('singer-b')
    const expiredToken = await signTestJwt('singer-a', -3600)
    const loggedLines: string[] = []
    vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      loggedLines.push(args.map(String).join(' '))
    })

    let cancelCalls = 0
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url
      if (url.endsWith('/api/auth/me')) {
        return new Response(JSON.stringify({ user: { id: 'ok' } }), {
          status: 200,
        })
      }
      if (url.endsWith('/api/billing/uvr-admit')) {
        return new Response(JSON.stringify({ allowed: true }), { status: 200 })
      }
      if (url.endsWith('/api/billing/debit')) {
        return new Response(JSON.stringify({ allowed: true }), { status: 200 })
      }
      if (url.endsWith('/ep-gpu/run')) {
        return new Response(
          JSON.stringify({ id: 'job-abc-12345', status: 'IN_QUEUE' }),
          { status: 200 },
        )
      }
      if (url.includes('/status/job-abc-12345')) {
        return new Response(
          JSON.stringify({
            id: 'job-abc-12345',
            status: 'COMPLETED',
            output: {
              stems: [
                {
                  stem: 'vocal',
                  filename: 'song_(Vocals).wav',
                  data_base64: btoa('RIFF'),
                },
              ],
            },
          }),
          { status: 200 },
        )
      }
      if (url.includes('/cancel/job-abc-12345')) {
        cancelCalls += 1
        return new Response(JSON.stringify({ status: 'CANCELLED' }), {
          status: 200,
        })
      }
      return new Response('not mocked', { status: 500 })
    })

    const kvMap = new Map<string, string>()
    const mockShareStore = {
      get: vi.fn(async (key: string) => kvMap.get(key) ?? null),
      put: vi.fn(async (key: string, val: string) => {
        kvMap.set(key, val)
      }),
    } as unknown as Env['SHARE_STORE']

    const env: Env = {
      ASSETS: { fetch: vi.fn(async () => new Response('ok')) },
      SHARE_STORE: mockShareStore,
      JWT_SECRET,
      DB_API_URL: 'https://api.mercurypitch.test',
      BILLING_SERVICE_KEY: 'svc-key-123',
      RUNPOD_API_KEY: 'rp-key-123',
      RUNPOD_ENDPOINT_ID_GPU: 'ep-gpu',
    }

    const fd = new FormData()
    const bytes = new Uint8Array([1, 2, 3, 4])
    const file = new File([bytes], 'Private_Voice_Memo.mp3', {
      type: 'audio/mpeg',
    })
    if (typeof file.arrayBuffer !== 'function') {
      Object.defineProperty(file, 'arrayBuffer', {
        value: () => Promise.resolve(bytes.buffer),
      })
    }
    fd.append('file', file)
    fd.append('model', 'roformer')

    const startReq = {
      method: 'POST',
      url: 'https://mercurypitch.test/api/uvr/process',
      headers: new Headers({
        Authorization: `Bearer ${tokenA}`,
        'X-UVR-Provider': 'runpod',
        'X-UVR-Model': 'roformer',
      }),
      formData: () => Promise.resolve(fd),
    } as unknown as Request

    const startRes = await worker.fetch(startReq, env)
    expect(startRes.status).toBe(200)
    const { session_id: sessionId } = (await startRes.json()) as {
      session_id: string
    }
    const parts = sessionId.split('.')
    expect(parts.length).toBe(3)
    const cutId = parts[0]!
    const capabilitySuffix = `.${parts[1]}.${parts[2]}`

    // Headerless GET, expired-token GET, and post-sign-in account-switch GET all succeed with the valid capability URL.
    const capStatus = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/status/${sessionId}`),
      env,
    )
    expect(capStatus.status).toBe(200)

    const expiredAuthGet = await worker.fetch(
      new Request(
        `https://mercurypitch.test/api/uvr/output/${sessionId}/vocal`,
        {
          headers: { Authorization: `Bearer ${expiredToken}` },
        },
      ),
      env,
    )
    expect(expiredAuthGet.status).toBe(200)

    const postSwitchGet = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/status/${sessionId}`, {
        headers: { Authorization: `Bearer ${tokenB}` },
      }),
      env,
    )
    expect(postSwitchGet.status).toBe(200)

    // Tampered capability MAC is rejected with 403 on status and output.
    const tamperedId = `${sessionId.slice(0, -2)}${sessionId.endsWith('AA') ? 'BB' : 'AA'}`
    const tamperedStatus = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/status/${tamperedId}`),
      env,
    )
    expect(tamperedStatus.status).toBe(403)

    const tamperedOutput = await worker.fetch(
      new Request(
        `https://mercurypitch.test/api/uvr/output/${tamperedId}/vocal`,
      ),
      env,
    )
    expect(tamperedOutput.status).toBe(403)

    // Another account cannot cancel Singer A's job with the signed ID OR by stripping it at the first dot.
    const otherDelete = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/session/${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenB}` },
      }),
      env,
    )
    expect(otherDelete.status).toBe(403)

    const cutDelete = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/session/${cutId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenB}` },
      }),
      env,
    )
    expect(cutDelete.status).toBe(403)
    expect(cancelCalls).toBe(0)

    // Singer A can cancel their own signed session.
    const ownerDelete = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/session/${sessionId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenA}` },
      }),
      env,
    )
    expect(ownerDelete.status).toBe(200)
    expect(cancelCalls).toBe(1)

    // Second-pass reuse_session answers 410 stem-expired for foreign or dot-stripped unsigned ids.
    const makeReuseReq = (reuseId: string, bearer: string): Request => {
      const reuseFd = new FormData()
      reuseFd.append('model', 'demucs')
      reuseFd.append('reuse_session', reuseId)
      reuseFd.append('source_stem', 'instrumental')
      return {
        method: 'POST',
        url: 'https://mercurypitch.test/api/uvr/process',
        headers: new Headers({
          Authorization: `Bearer ${bearer}`,
          'X-UVR-Provider': 'runpod',
          'X-UVR-Model': 'demucs',
        }),
        formData: () => Promise.resolve(reuseFd),
      } as unknown as Request
    }

    const foreignReuse = await worker.fetch(
      makeReuseReq(sessionId, tokenB),
      env,
    )
    expect(foreignReuse.status).toBe(410)
    expect(((await foreignReuse.json()) as { code?: string }).code).toBe(
      'stem-expired',
    )

    const cutReuse = await worker.fetch(makeReuseReq(cutId, tokenB), env)
    expect(cutReuse.status).toBe(410)
    expect(((await cutReuse.json()) as { code?: string }).code).toBe(
      'stem-expired',
    )

    // Double-prefixed normal client download url also scrubs the inner capability id and filenames.
    const doublePrefixedOutput = await worker.fetch(
      new Request(
        `https://mercurypitch.test/api/uvr/output/${sessionId}/${encodeURIComponent(`/api/uvr/output/${sessionId}/vocal`)}`,
      ),
      env,
    )
    expect(doublePrefixedOutput.status).toBe(200)
    expect(
      redactUvrPathname(
        `/api/uvr/output/${sessionId}/${encodeURIComponent('Private_Voice_Memo_(Vocals).flac')}`,
      ),
    ).toBe(`/api/uvr/output/${cutId}/[stem]`)
    expect(
      redactUvrPathname(
        '/api/admin-proxy/admin/supporter-groups/grp-1/members/alice%40example.com',
      ),
    ).toBe(
      '/api/admin-proxy/admin/supporter-groups/grp-1/members/a***@example.com',
    )
    expect(
      sanitizeRunpodErrorForLog(
        'Separation produced no output stems (Failed to open /tmp/uvr_99/Private_Voice_Memo.mp3)',
      ),
    ).not.toContain('Private_Voice_Memo')

    // Unsigned read grace window is anchored once in KV on first UVR traffic and closes after 36 h,
    // without reopening on a fresh Worker isolate / subsequent deploy.
    const recordedRolloutAt = Number(kvMap.get(UNSIGNED_READ_ROLLOUT_KV_KEY))
    expect(Number.isFinite(recordedRolloutAt)).toBe(true)

    const preSunsetUnsignedGet = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/status/${cutId}`),
      env,
    )
    expect(preSunsetUnsignedGet.status).toBe(200)

    vi.useFakeTimers()
    vi.setSystemTime(
      new Date(recordedRolloutAt + UNSIGNED_READ_ROLLOUT_GRACE_MS + 1000),
    )
    const postSunsetUnsignedGet = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/status/${cutId}`),
      env,
    )
    expect(postSunsetUnsignedGet.status).toBe(403)

    // Simulate a fresh Worker isolate / later deploy reading the same KV namespace after sunset.
    const freshIsolateStore = {
      get: vi.fn(async (key: string) => kvMap.get(key) ?? null),
      put: vi.fn(async (key: string, val: string) => {
        kvMap.set(key, val)
      }),
    } as unknown as Env['SHARE_STORE']
    const laterDeployUnsignedGet = await worker.fetch(
      new Request(`https://mercurypitch.test/api/uvr/status/${cutId}`),
      { ...env, SHARE_STORE: freshIsolateStore },
    )
    expect(laterDeployUnsignedGet.status).toBe(403)
    vi.useRealTimers()

    // Client treats a JSON 403 status answer as a terminal poll rejection so stale ids are cleared.
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    await expect(getProcessStatus(cutId)).rejects.toBeInstanceOf(
      TerminalPollError,
    )

    // Worker console logs never record uploaded song filenames or signed capability suffixes.
    const combinedLogs = loggedLines.join('\n')
    expect(combinedLogs).not.toContain('Private_Voice_Memo.mp3')
    expect(combinedLogs).not.toContain(capabilitySuffix)
  })

  it('omits unsafe-eval from script-src and scopes connect-src to explicit service, wss, and measurement origins in public/_headers', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/_headers'), 'utf8')
    const cspLine = raw
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line.startsWith('Content-Security-Policy:'))
    expect(cspLine).toBeDefined()
    const policy = (cspLine ?? '')
      .slice('Content-Security-Policy:'.length)
      .trim()

    const scripts = directive(policy, 'script-src')
    expect(scripts).toContain("'wasm-unsafe-eval'")
    expect(scripts).toContain('https://pagead2.googlesyndication.com')
    expect(scripts).not.toContain("'unsafe-eval'")

    const connects = directive(policy, 'connect-src')
    expect(connects).not.toContain('https:')
    expect(connects).not.toContain('wss:')
    expect(connects).toContain('https://*.mercurypitch.com')
    expect(connects).toContain('wss://mercurypitch.com')
    expect(connects).toContain('https://pagead2.googlesyndication.com')
    expect(connects).toContain('https://*.g.doubleclick.net')
    expect(connects).toContain('https://*.google.com')
    expect(connects).toContain('https://ad.doubleclick.net')
    expect(connects).toContain('https://td.doubleclick.net')
  })

  it('prefers a dedicated preview API token in build.yml and keeps top-level db-worker and local helper scripts pointed at dev', () => {
    const workflow = readFileSync(
      resolve(process.cwd(), '.github/workflows/build.yml'),
      'utf8',
    )
    expect(workflow).toContain('secrets.CLOUDFLARE_PREVIEW_API_TOKEN')
    expect(workflow).toContain(
      'env -u CLOUDFLARE_API_TOKEN node scripts/gen-preview-definitions-sql.mjs',
    )

    const dbWranglerPath = resolve(
      process.cwd(),
      'workers/db-worker/wrangler.jsonc',
    )
    const { config, error } = ts.parseConfigFileTextToJson(
      dbWranglerPath,
      readFileSync(dbWranglerPath, 'utf8'),
    )
    expect(error).toBeUndefined()
    expect(config.name).not.toBe('mercury-pitch-db')
    expect(config.d1_databases[0].database_name).toBe('mercurypitch-db-dev')

    const initScript = readFileSync(
      resolve(process.cwd(), 'scripts/init-cloudflare-db.sh'),
      'utf8',
    )
    expect(initScript).toContain('DB_NAME="mercurypitch-db-dev"')

    const seedScript = readFileSync(
      resolve(process.cwd(), 'scripts/seed-dev-league.mjs'),
      'utf8',
    )
    expect(seedScript).toContain('mercurypitch-db-dev')
  })
})
