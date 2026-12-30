// ============================================================
// Worker diagnostics unit tests — IP normalization, log masking, Axiom ingest
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { carriesAdminHeaderOrCookie, DEFAULT_AXIOM_EDGE_URL, diagnosticIpPrefix, ingestAxiomEvents, logDiagnosticEvent, recordAdminRequest, sanitizeDiagnosticPath, } from './worker-diagnostics'

const FIXED_NOW = Date.parse('2026-12-30T16:15:00.000Z')

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('diagnosticIpPrefix', () => {
  it('returns null for missing, blank, or invalid input', () => {
    expect(diagnosticIpPrefix(null)).toBeNull()
    expect(diagnosticIpPrefix(undefined)).toBeNull()
    expect(diagnosticIpPrefix('')).toBeNull()
    expect(diagnosticIpPrefix('   ')).toBeNull()
    expect(diagnosticIpPrefix('999.0.0.1')).toBeNull()
    expect(diagnosticIpPrefix('not-an-ip')).toBeNull()
  })

  it('anonymizes IPv4 addresses to their /24 prefix', () => {
    expect(diagnosticIpPrefix('203.0.113.42')).toBe('203.0.113.0/24')
    expect(diagnosticIpPrefix(' 198.51.100.9 ')).toBe('198.51.100.0/24')
    expect(diagnosticIpPrefix('127.0.0.1')).toBe('127.0.0.0/24')
  })

  it('normalizes IPv6 addresses to canonical /64 prefixes', () => {
    expect(diagnosticIpPrefix('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe(
      '2001:0db8:0001:0002::/64',
    )
    expect(diagnosticIpPrefix('2001:DB8:1:2::ffff')).toBe(
      '2001:0db8:0001:0002::/64',
    )
    expect(diagnosticIpPrefix('::1')).toBe('0000:0000:0000:0000::/64')
    expect(diagnosticIpPrefix('fe80::1%eth0')).toBe('fe80:0000:0000:0000::/64')
    expect(diagnosticIpPrefix('::ffff:192.0.2.1')).toBe(
      '0000:0000:0000:0000::/64',
    )
  })
})

describe('sanitizeDiagnosticPath', () => {
  it('masks both percent-encoded and literal emails in path segments and clamps length', () => {
    expect(
      sanitizeDiagnosticPath(
        '/api/admin/supporter-groups/g1/members/alice%40example.com',
      ),
    ).toBe('/api/admin/supporter-groups/g1/members/a***@***.com')
    expect(
      sanitizeDiagnosticPath(
        '/api/admin/supporter-groups/g1/members/alice@example.com',
      ),
    ).toBe('/api/admin/supporter-groups/g1/members/a***@***.com')
    expect(sanitizeDiagnosticPath('/api/admin/%ZZ/alice@example.org')).toBe(
      '/api/admin/%ZZ/a***@***.org',
    )
    expect(sanitizeDiagnosticPath(`/api/${'x'.repeat(400)}`)).toHaveLength(256)
  })
})

describe('logDiagnosticEvent', () => {
  it('masks emails in actorId, detail, and meta and attaches ISO timestamp', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const record = logDiagnosticEvent(
      {
        diagEvent: 'admin_request_refused',
        level: 'warn',
        actorType: 'access',
        actorId: 'operator@mercurypitch.com',
        method: 'POST',
        path: '/api/admin/diagnostics-sweep',
        status: 403,
        ip: '2001:db8:abcd:ef01:1:2:3:4',
        detail: 'rejected token for operator@mercurypitch.com',
        meta: { contact: 'alice@example.org', attempts: 3 },
      },
      FIXED_NOW,
    )

    expect(record).toEqual({
      ts: '2026-12-30T16:15:00.000Z',
      level: 'warn',
      diagEvent: 'admin_request_refused',
      actorType: 'access',
      actorId: 'o***@***.com',
      method: 'POST',
      path: '/api/admin/diagnostics-sweep',
      status: 403,
      ipPrefix: '2001:0db8:abcd:ef01::/64',
      detail: 'rejected token for o***@***.com',
      meta: { contact: 'a***@***.org', attempts: 3 },
    })
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(`[diagnostics] ${JSON.stringify(record)}`)
  })

  it('routes info and error levels to console.log and console.error', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})

    logDiagnosticEvent(
      {
        diagEvent: 'admin_mutation',
        level: 'info',
        actorId: 'ci-service-token',
      },
      FIXED_NOW,
    )
    logDiagnosticEvent(
      {
        diagEvent: 'diagnostics_error',
        level: 'error',
        detail: 'database timeout',
      },
      FIXED_NOW,
    )

    expect(log).toHaveBeenCalledTimes(1)
    expect(log.mock.calls[0]?.[0]).toContain('"actorId":"ci-service-token"')
    expect(err).toHaveBeenCalledTimes(1)
    expect(err.mock.calls[0]?.[0]).toContain('"level":"error"')
  })

  it('masks email addresses inside the path field before logging', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const record = logDiagnosticEvent(
      {
        diagEvent: 'admin_mutation',
        path: '/api/admin/supporter-groups/g1/members/alice%40example.com',
      },
      FIXED_NOW,
    )
    expect(record.path).toBe(
      '/api/admin/supporter-groups/g1/members/a***@***.com',
    )
    expect(log.mock.calls[0]?.[0]).not.toContain('alice')
  })
})

describe('ingestAxiomEvents', () => {
  it('skips cleanly unless both AXIOM_API_TOKEN and AXIOM_DATASET are set', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    expect(await ingestAxiomEvents({}, [{ check: 'heartbeat' }])).toEqual({
      ok: false,
      skipped: true,
    })
    expect(
      await ingestAxiomEvents({ AXIOM_API_TOKEN: 'xaat-test' }, [
        { check: 'heartbeat' },
      ]),
    ).toEqual({
      ok: false,
      skipped: true,
    })
    expect(
      await ingestAxiomEvents({ AXIOM_DATASET: 'ops-dataset' }, [
        { check: 'heartbeat' },
      ]),
    ).toEqual({
      ok: false,
      skipped: true,
    })
    expect(
      await ingestAxiomEvents(
        { AXIOM_API_TOKEN: 'xaat-test', AXIOM_DATASET: 'ops-dataset' },
        [],
      ),
    ).toEqual({
      ok: false,
      skipped: true,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('posts batch JSON to the configured dataset at the default EU Central 1 edge', async () => {
    const fetchMock = vi.fn(async () => new Response('', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const events = [
      {
        _time: '2026-12-30T16:15:00.000Z',
        checkedAt: '2026-12-30T16:15:00.000Z',
        check: 'diagnostics_heartbeat',
        ok: true,
        count: 7,
      },
    ]
    const result = await ingestAxiomEvents(
      { AXIOM_API_TOKEN: 'xaat-secret-token', AXIOM_DATASET: 'ops-dataset' },
      events,
    )

    expect(result).toEqual({ ok: true, status: 200 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ]
    expect(url).toBe(`${DEFAULT_AXIOM_EDGE_URL}/v1/ingest/ops-dataset`)
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({
      Authorization: 'Bearer xaat-secret-token',
      'Content-Type': 'application/json',
    })
    expect(init.body).toBe(JSON.stringify(events))
    expect(init.signal).toBeDefined()
  })

  it('supports custom AXIOM_EDGE_URL and never throws on errors', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('bad gateway', { status: 502 }))
      .mockRejectedValueOnce(new TypeError('network down'))
    vi.stubGlobal('fetch', fetchMock)

    const env = {
      AXIOM_API_TOKEN: 'xaat-token',
      AXIOM_EDGE_URL: 'https://custom.axiom.test/',
      AXIOM_DATASET: 'ops-custom',
    }
    const first = await ingestAxiomEvents(env, [{ check: 'a' }])
    expect(first).toEqual({ ok: false, status: 502 })
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe(
      'https://custom.axiom.test/v1/ingest/ops-custom',
    )

    const second = await ingestAxiomEvents(env, [{ check: 'b' }])
    expect(second).toEqual({ ok: false })
    expect(errSpy).toHaveBeenCalledTimes(2)
  })
})

describe('carriesAdminHeaderOrCookie', () => {
  it('returns false for plain public requests and blank values', () => {
    expect(
      carriesAdminHeaderOrCookie(new Request('https://api.test/api/songs')),
    ).toBe(false)
    expect(
      carriesAdminHeaderOrCookie(
        new Request('https://api.test/api/songs', {
          headers: {
            'X-Admin-Key': '   ',
            'Cf-Access-Jwt-Assertion': '',
            Cookie: 'theme=dark; CF_Authorization= ; other=1',
          },
        }),
      ),
    ).toBe(false)
  })

  it('returns true when X-Admin-Key, Cf-Access-Jwt-Assertion, or CF_Authorization cookie is non-empty', () => {
    expect(
      carriesAdminHeaderOrCookie(
        new Request('https://api.test/api/songs', {
          headers: { 'X-Admin-Key': 'abc' },
        }),
      ),
    ).toBe(true)
    expect(
      carriesAdminHeaderOrCookie(
        new Request('https://api.test/api/songs', {
          headers: { 'Cf-Access-Jwt-Assertion': 'jwt.value.here' },
        }),
      ),
    ).toBe(true)
    expect(
      carriesAdminHeaderOrCookie(
        new Request('https://api.test/api/songs', {
          headers: { Cookie: 'a=1; CF_Authorization=token123; b=2' },
        }),
      ),
    ).toBe(true)
  })
})

describe('recordAdminRequest', () => {
  function fakeDb(options: { throwMissingTable?: boolean } = {}) {
    const inserted: unknown[][] = []
    const db = {
      prepare: vi.fn(() => ({
        bind: (...values: unknown[]) => ({
          run: async () => {
            if (options.throwMissingTable) {
              throw new Error('D1_ERROR: no such table: adminRequestLog')
            }
            inserted.push(values)
            return { success: true, meta: { changes: 1 } }
          },
        }),
      })),
    } as unknown as D1Database
    return { db, inserted }
  }

  it('persists refused requests with /24 IPv4 anonymization and clamps oversized fields', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db, inserted } = fakeDb()
    const longPath = `/api/admin/${'a'.repeat(500)}`
    const longDetail = 'd'.repeat(500)

    await recordAdminRequest(
      { DB: db },
      {
        request: new Request(`https://api.test${longPath}?foo=bar`, {
          method: 'GET',
          headers: { 'CF-Connecting-IP': '203.0.113.8' },
        }),
        authorized: false,
        accessIdentity: null,
        accessIsConfigured: true,
        status: 403,
        detail: longDetail,
        nowMs: FIXED_NOW,
      },
    )

    expect(inserted).toHaveLength(1)
    expect(inserted[0]?.slice(1)).toEqual([
      '2026-12-30 16:15:00',
      'rejected',
      null,
      'GET',
      longPath.slice(0, 256),
      403,
      '203.0.113.0/24',
      longDetail.slice(0, 256),
    ])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toContain(
      '"diagEvent":"admin_request_refused"',
    )
  })

  it('records rejected_strict_key when a valid static key is refused under ACCESS_STRICT=1', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db, inserted } = fakeDb()
    await recordAdminRequest(
      { DB: db },
      {
        request: new Request('https://api.test/api/admin/session', {
          method: 'GET',
          headers: { 'CF-Connecting-IP': '203.0.113.99' },
        }),
        authorized: false,
        accessIdentity: null,
        accessIsConfigured: true,
        strictKeyRejected: true,
        status: 403,
        nowMs: FIXED_NOW,
      },
    )

    expect(inserted).toHaveLength(1)
    expect(inserted[0]?.[2]).toBe('rejected_strict_key')
    expect(warn.mock.calls[0]?.[0]).toContain(
      '"actorType":"rejected_strict_key"',
    )
  })

  it('masks emails embedded in request URLs before persisting or logging', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const { db, inserted } = fakeDb()
    await recordAdminRequest(
      { DB: db },
      {
        request: new Request(
          'https://api.test/api/admin/supporter-groups/g1/members/alice%40example.com',
          { method: 'DELETE' },
        ),
        authorized: true,
        accessIdentity: { subject: 'owner@mercurypitch.com', kind: 'user' },
        accessIsConfigured: true,
        status: 200,
        nowMs: FIXED_NOW,
      },
    )

    expect(inserted).toHaveLength(1)
    expect(inserted[0]?.[5]).toBe(
      '/api/admin/supporter-groups/g1/members/a***@***.com',
    )
    expect(log.mock.calls[0]?.[0]).toContain(
      '/api/admin/supporter-groups/g1/members/a***@***.com',
    )
    expect(log.mock.calls[0]?.[0]).not.toContain('alice')
  })

  it('skips D1 inserts for rejected requests when rate-limited without burning global on per-prefix denial', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db, inserted } = fakeDb()
    const calls: Array<[string, string]> = []
    const checkRateLimit = vi.fn(
      async (_db: D1Database, key: string, endpoint: string) => {
        calls.push([key, endpoint])
        return { allowed: endpoint !== 'admin-log-ip' }
      },
    )

    await recordAdminRequest(
      { DB: db },
      {
        request: new Request('https://api.test/api/admin/reports', {
          method: 'POST',
          headers: { 'CF-Connecting-IP': '198.51.100.44' },
        }),
        authorized: false,
        accessIdentity: null,
        accessIsConfigured: true,
        status: 403,
        nowMs: FIXED_NOW,
        checkRateLimit,
      },
    )

    expect(calls).toEqual([['198.51.100.0/24', 'admin-log-ip']])
    expect(inserted).toHaveLength(0)
  })

  it('uses the dedicated admin-log-strict bucket for strictKeyRejected without touching admin-log-global', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db, inserted } = fakeDb()
    const calls: Array<[string, string]> = []
    const checkRateLimit = vi.fn(
      async (_db: D1Database, key: string, endpoint: string) => {
        calls.push([key, endpoint])
        return { allowed: endpoint === 'admin-log-strict' }
      },
    )

    await recordAdminRequest(
      { DB: db },
      {
        request: new Request('https://api.test/api/admin/session', {
          method: 'GET',
          headers: { 'CF-Connecting-IP': '2001:db8:cafe:babe::1' },
        }),
        authorized: false,
        accessIdentity: null,
        accessIsConfigured: true,
        strictKeyRejected: true,
        status: 403,
        nowMs: FIXED_NOW,
        checkRateLimit,
      },
    )

    expect(calls).toEqual([['2001:0db8:cafe:babe::/64', 'admin-log-strict']])
    expect(inserted).toHaveLength(1)
    expect(inserted[0]?.[2]).toBe('rejected_strict_key')
  })

  it('emits admin_key_fallback warning when static key is used while Access is configured', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db, inserted } = fakeDb()
    await recordAdminRequest(
      { DB: db },
      {
        request: new Request('https://api.test/api/weekly', {
          method: 'POST',
          headers: { 'CF-Connecting-IP': '2001:db8:1:2::9' },
        }),
        authorized: true,
        accessIdentity: null,
        accessIsConfigured: true,
        status: 201,
        nowMs: FIXED_NOW,
      },
    )

    expect(inserted).toHaveLength(1)
    expect(inserted[0]?.[2]).toBe('admin_key')
    expect(inserted[0]?.[6]).toBe(201)
    expect(inserted[0]?.[7]).toBe('2001:0db8:0001:0002::/64')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toContain(
      '"diagEvent":"admin_key_fallback"',
    )
  })

  it('emits admin_mutation info on non-GET authorized requests and stays silent on authorized GET via Access', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db, inserted } = fakeDb()

    await recordAdminRequest(
      { DB: db },
      {
        request: new Request('https://api.test/api/admin/session', {
          method: 'GET',
        }),
        authorized: true,
        accessIdentity: { subject: 'owner@mercurypitch.com', kind: 'user' },
        accessIsConfigured: true,
        nowMs: FIXED_NOW,
      },
    )
    expect(inserted).toHaveLength(1)
    expect(inserted[0]?.[2]).toBe('access')
    expect(inserted[0]?.[3]).toBe('o***@***.com')
    expect(log).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()

    await recordAdminRequest(
      { DB: db },
      {
        request: new Request('https://api.test/api/admin/diagnostics-sweep', {
          method: 'POST',
        }),
        authorized: true,
        accessIdentity: { subject: 'owner@mercurypitch.com', kind: 'user' },
        accessIsConfigured: true,
        status: 400,
        nowMs: FIXED_NOW,
      },
    )
    expect(inserted).toHaveLength(2)
    expect(inserted[1]?.[6]).toBe(400)
    expect(log).toHaveBeenCalledTimes(1)
    expect(log.mock.calls[0]?.[0]).toContain('"diagEvent":"admin_mutation"')
    expect(log.mock.calls[0]?.[0]).toContain('"status":400')
    expect(log.mock.calls[0]?.[0]).toContain('"actorId":"o***@***.com"')
  })

  it('ignores missing adminRequestLog table errors gracefully', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { db } = fakeDb({ throwMissingTable: true })
    await expect(
      recordAdminRequest(
        { DB: db },
        {
          request: new Request('https://api.test/api/admin/session'),
          authorized: false,
          accessIdentity: null,
          accessIsConfigured: false,
          nowMs: FIXED_NOW,
        },
      ),
    ).resolves.toBeUndefined()
    expect(warn).toHaveBeenCalledTimes(1)
  })
})
