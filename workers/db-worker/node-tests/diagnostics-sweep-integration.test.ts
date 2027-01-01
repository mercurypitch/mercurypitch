// @vitest-environment node
// ============================================================
// Diagnostics sweep integration — real SQLite migrations and Worker routes
// ============================================================

import { generateKeyPairSync, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import { ADMIN_KEY_UNDER_STRICT_SQL, ADMIN_REFUSED_BURST_SQL, ALERT_COOLDOWN_MS, DIAGNOSTICS_SWEEP_CRON, PURCHASE_WITHOUT_BILLING_EVENT_SQL, runDiagnosticsSweep, UNVERIFIED_MFA_ACCOUNTS_SQL, } from '../src/diagnostics-sweep'
import worker from '../src/index'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const ADMIN_KEY = 'diagnostics-integration-admin'
const TEAM = 'mercurypitch-diag.cloudflareaccess.com'
const AUD = 'aud-diag-test'

let sqlite: DatabaseSync
let env: Env
let privateKeyPem: string
let publicJwk: Record<string, unknown>

function b64u(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url')
}

function mintAccessJwt(email: string): string {
  const now = Math.floor(Date.now() / 1000)
  const header = b64u(
    JSON.stringify({ alg: 'RS256', kid: 'diag-kid', typ: 'JWT' }),
  )
  const payload = b64u(
    JSON.stringify({
      aud: [AUD],
      email,
      iss: `https://${TEAM}`,
      iat: now - 10,
      exp: now + 300,
    }),
  )
  const sig = sign(
    'RSA-SHA256',
    Buffer.from(`${header}.${payload}`),
    privateKeyPem,
  )
  return `${header}.${payload}.${b64u(sig)}`
}

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  const pair = generateKeyPairSync('rsa', { modulusLength: 2048 })
  privateKeyPem = pair.privateKey.export({
    type: 'pkcs8',
    format: 'pem',
  }) as string
  publicJwk = {
    ...(pair.publicKey.export({ format: 'jwk' }) as Record<string, unknown>),
    kid: 'diag-kid',
    alg: 'RS256',
    use: 'sig',
  }
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    JWT_SECRET: 'diagnostics-integration-jwt-secret',
    ADMIN_KEY,
    ALLOWED_ORIGINS: 'http://localhost',
  }
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('admin request diagnostics and complete route coverage', () => {
  it('writes no adminRequestLog rows for unauthenticated session probes or plain public GETs', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const probe = await worker.fetch(
      new Request('https://api.test/api/admin/session', { method: 'GET' }),
      env,
      {} as ExecutionContext,
    )
    expect(probe.status).toBe(403)

    const publicRes = await worker.fetch(
      new Request('https://api.test/api/demo-songs', { method: 'GET' }),
      env,
      {} as ExecutionContext,
    )
    expect(publicRes.status).toBe(200)

    const rows = sqlite
      .prepare('SELECT COUNT(*) AS n FROM adminRequestLog')
      .get() as { n: number }
    expect(rows.n).toBe(0)
    expect(warn).not.toHaveBeenCalled()
  })

  it('records refused admin headers with /64 IPv6 normalization and covers every admin-gated route', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await worker.fetch(
      new Request('https://api.test/api/demo-songs', {
        method: 'GET',
        headers: {
          'X-Admin-Key': 'wrong-key',
          'CF-Connecting-IP': '2001:db8:1:2:aaaa:bbbb:cccc:dddd',
        },
      }),
      env,
      {} as ExecutionContext,
    )
    await worker.fetch(
      new Request('https://api.test/api/admin/reports', {
        method: 'GET',
        headers: { 'CF-Connecting-IP': '203.0.113.11' },
      }),
      env,
      {} as ExecutionContext,
    )
    await worker.fetch(
      new Request('https://api.test/api/admin/report-digest', {
        method: 'POST',
        headers: { 'CF-Connecting-IP': '203.0.113.12' },
      }),
      env,
      {} as ExecutionContext,
    )
    await worker.fetch(
      new Request('https://api.test/api/admin/premium-backgrounds', {
        method: 'GET',
        headers: { 'CF-Connecting-IP': '203.0.113.13' },
      }),
      env,
      {} as ExecutionContext,
    )
    await worker.fetch(
      new Request('https://api.test/api/admin/supporter-groups', {
        method: 'GET',
        headers: { 'CF-Connecting-IP': '203.0.113.14' },
      }),
      env,
      {} as ExecutionContext,
    )

    const rows = sqlite
      .prepare(
        'SELECT actorType, method, path, status, ipPrefix FROM adminRequestLog ORDER BY rowid',
      )
      .all() as Array<{
      actorType: string
      method: string
      path: string
      status: number
      ipPrefix: string
    }>

    expect(rows).toEqual([
      {
        actorType: 'rejected',
        method: 'GET',
        path: '/api/demo-songs',
        status: 200,
        ipPrefix: '2001:0db8:0001:0002::/64',
      },
      {
        actorType: 'rejected',
        method: 'GET',
        path: '/api/admin/reports',
        status: 403,
        ipPrefix: '203.0.113.0/24',
      },
      {
        actorType: 'rejected',
        method: 'POST',
        path: '/api/admin/report-digest',
        status: 403,
        ipPrefix: '203.0.113.0/24',
      },
      {
        actorType: 'rejected',
        method: 'GET',
        path: '/api/admin/premium-backgrounds',
        status: 403,
        ipPrefix: '203.0.113.0/24',
      },
      {
        actorType: 'rejected',
        method: 'GET',
        path: '/api/admin/supporter-groups',
        status: 403,
        ipPrefix: '203.0.113.0/24',
      },
    ])
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"admin_request_refused"'),
    )
  })

  it('logs Cloudflare Access-authorized mutations after the handler finishes with the real HTTP status', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input) === `https://${TEAM}/cdn-cgi/access/certs`) {
          return Response.json({ keys: [publicJwk] })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const strictEnv: Env = {
      ...env,
      ACCESS_TEAM_DOMAIN: TEAM,
      ACCESS_AUD: AUD,
      ACCESS_STRICT: '1',
    }
    const jwt = mintAccessJwt('operator@mercurypitch.com')

    // Invalid body returns 400; adminRequestLog must record 400, not 200.
    const badRes = await worker.fetch(
      new Request('https://api.test/api/weekly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cf-Access-Jwt-Assertion': jwt,
          'CF-Connecting-IP': '198.51.100.77',
        },
        body: '{}',
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(badRes.status).toBe(400)

    const rows = sqlite
      .prepare(
        'SELECT actorType, actorId, method, path, status, ipPrefix FROM adminRequestLog',
      )
      .all() as Array<{
      actorType: string
      actorId: string | null
      method: string
      path: string
      status: number
      ipPrefix: string
    }>

    expect(rows).toEqual([
      {
        actorType: 'access',
        actorId: 'o***@***.com',
        method: 'POST',
        path: '/api/weekly',
        status: 400,
        ipPrefix: '198.51.100.0/24',
      },
    ])
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"admin_mutation"'),
    )

    // Authorized admin GET reads (including /api/admin/game-packs) must also land in adminRequestLog.
    const packsGet = await worker.fetch(
      new Request('https://api.test/api/admin/game-packs', {
        method: 'GET',
        headers: {
          'Cf-Access-Jwt-Assertion': jwt,
          'CF-Connecting-IP': '198.51.100.78',
        },
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(packsGet.status).toBe(200)

    const packsRefused = await worker.fetch(
      new Request('https://api.test/api/admin/game-packs', {
        method: 'GET',
        headers: { 'CF-Connecting-IP': '198.51.100.79' },
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(packsRefused.status).toBe(403)

    const allRows = sqlite
      .prepare(
        'SELECT actorType, actorId, method, path, status, ipPrefix FROM adminRequestLog ORDER BY rowid',
      )
      .all() as Array<{
      actorType: string
      actorId: string | null
      method: string
      path: string
      status: number
      ipPrefix: string
    }>

    expect(allRows).toEqual([
      {
        actorType: 'access',
        actorId: 'o***@***.com',
        method: 'POST',
        path: '/api/weekly',
        status: 400,
        ipPrefix: '198.51.100.0/24',
      },
      {
        actorType: 'access',
        actorId: 'o***@***.com',
        method: 'GET',
        path: '/api/admin/game-packs',
        status: 200,
        ipPrefix: '198.51.100.0/24',
      },
      {
        actorType: 'rejected',
        actorId: null,
        method: 'GET',
        path: '/api/admin/game-packs',
        status: 403,
        ipPrefix: '198.51.100.0/24',
      },
    ])
  })

  it('bounds refused adminRequestLog inserts to 10 per prefix per 15m via auth_ratelimit', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    for (let i = 0; i < 15; i += 1) {
      const res = await worker.fetch(
        new Request('https://api.test/api/admin/report-digest', {
          method: 'POST',
          headers: { 'CF-Connecting-IP': '203.0.113.88' },
        }),
        env,
        {} as ExecutionContext,
      )
      expect(res.status).toBe(403)
    }

    const row = sqlite
      .prepare('SELECT COUNT(*) AS n FROM adminRequestLog')
      .get() as { n: number }
    expect(row.n).toBe(10)
  })

  it('records rejected_strict_key when valid ADMIN_KEY is presented under ACCESS_STRICT=1 and triggers admin_key_under_strict', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})

    const strictEnv: Env = {
      ...env,
      ACCESS_TEAM_DOMAIN: TEAM,
      ACCESS_AUD: AUD,
      ACCESS_STRICT: '1',
    }

    const wrongRes = await worker.fetch(
      new Request('https://api.test/api/admin/session', {
        method: 'GET',
        headers: {
          'X-Admin-Key': 'wrong-key',
          'CF-Connecting-IP': '198.51.100.10',
        },
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(wrongRes.status).toBe(403)

    const validKeyRes = await worker.fetch(
      new Request('https://api.test/api/admin/session', {
        method: 'GET',
        headers: {
          'X-Admin-Key': ADMIN_KEY,
          'CF-Connecting-IP': '198.51.100.11',
        },
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(validKeyRes.status).toBe(403)

    const actors = sqlite
      .prepare('SELECT actorType FROM adminRequestLog ORDER BY rowid')
      .all() as Array<{ actorType: string }>
    expect(actors.map((r) => r.actorType)).toEqual([
      'rejected',
      'rejected_strict_key',
    ])

    const sweep = await runDiagnosticsSweep(strictEnv, Date.now())
    const strictCheck = sweep.checks.find(
      (c) => c.name === 'admin_key_under_strict',
    )
    expect(strictCheck).toMatchObject({
      status: 'issue',
      count: 1,
      notifyOwner: true,
    })
  })

  it('persists rejected_strict_key even after bad-key noise exhausts the global refusal cap', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})

    const strictEnv: Env = {
      ...env,
      ACCESS_TEAM_DOMAIN: TEAM,
      ACCESS_AUD: AUD,
      ACCESS_STRICT: '1',
    }

    // 100 bad-key requests across 10 IPv6 /64 prefixes fill the shared global refusal bucket.
    for (let net = 0; net < 10; net += 1) {
      const ip = `2001:db8:cafe:${net.toString(16)}::1`
      for (let i = 0; i < 10; i += 1) {
        const res = await worker.fetch(
          new Request('https://api.test/api/admin/session', {
            method: 'GET',
            headers: {
              'X-Admin-Key': 'wrong-key',
              'CF-Connecting-IP': ip,
            },
          }),
          strictEnv,
          {} as ExecutionContext,
        )
        expect(res.status).toBe(403)
      }
    }

    const afterNoise = sqlite
      .prepare(
        "SELECT COUNT(*) AS n FROM adminRequestLog WHERE actorType = 'rejected'",
      )
      .get() as { n: number }
    expect(afterNoise.n).toBe(100)

    // A 101st bad-key request from a fresh prefix is dropped by the shared global bucket.
    const extraBad = await worker.fetch(
      new Request('https://api.test/api/admin/session', {
        method: 'GET',
        headers: {
          'X-Admin-Key': 'wrong-key',
          'CF-Connecting-IP': '2001:db8:cafe:ff::1',
        },
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(extraBad.status).toBe(403)
    const afterExtraBad = sqlite
      .prepare(
        "SELECT COUNT(*) AS n FROM adminRequestLog WHERE actorType = 'rejected'",
      )
      .get() as { n: number }
    expect(afterExtraBad.n).toBe(100)

    // Presenting the real ADMIN_KEY under ACCESS_STRICT=1 uses its isolated bucket and still persists.
    const strictKeyRes = await worker.fetch(
      new Request('https://api.test/api/admin/session', {
        method: 'GET',
        headers: {
          'X-Admin-Key': ADMIN_KEY,
          'CF-Connecting-IP': '2001:db8:cafe:aa::1',
        },
      }),
      strictEnv,
      {} as ExecutionContext,
    )
    expect(strictKeyRes.status).toBe(403)

    const strictRows = sqlite
      .prepare(
        "SELECT COUNT(*) AS n FROM adminRequestLog WHERE actorType = 'rejected_strict_key'",
      )
      .get() as { n: number }
    expect(strictRows.n).toBe(1)

    const sweep = await runDiagnosticsSweep(strictEnv, Date.now())
    const strictCheck = sweep.checks.find(
      (c) => c.name === 'admin_key_under_strict',
    )
    expect(strictCheck).toMatchObject({
      status: 'issue',
      count: 1,
      notifyOwner: true,
    })
  })

  it('masks percent-encoded emails in direct supporter-group DELETE paths across D1 and logs', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const res = await worker.fetch(
      new Request(
        'https://api.test/api/admin/supporter-groups/group-1/members/alice%40example.com',
        {
          method: 'DELETE',
          headers: {
            'X-Admin-Key': 'wrong-key',
            'CF-Connecting-IP': '203.0.113.21',
          },
        },
      ),
      env,
      {} as ExecutionContext,
    )
    expect(res.status).toBe(403)

    const row = sqlite
      .prepare('SELECT path FROM adminRequestLog LIMIT 1')
      .get() as { path: string }
    expect(row.path).toBe(
      '/api/admin/supporter-groups/group-1/members/a***@***.com',
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        '"path":"/api/admin/supporter-groups/group-1/members/a***@***.com"',
      ),
    )
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('alice'))
  })
})

describe('diagnostics sweep against real migrations', () => {
  it('uses index range scans and avoids full-table scans on users, creditLedger, and adminRequestLog', () => {
    const mfaPlan = sqlite
      .prepare(`EXPLAIN QUERY PLAN ${UNVERIFIED_MFA_ACCOUNTS_SQL}`)
      .all('2026-12-29 00:00:00', '2026-12-29 00:00:00') as Array<{
      detail: string
    }>
    const mfaText = mfaPlan.map((row) => row.detail).join('\n')
    expect(mfaText).not.toMatch(/\bSCAN\s+users\b/i)
    expect(mfaText).not.toMatch(/\bSCAN\s+u\b/i)
    expect(mfaText).toMatch(/\bSEARCH\s+u\s+USING\b/i)

    const purchasePlan = sqlite
      .prepare(`EXPLAIN QUERY PLAN ${PURCHASE_WITHOUT_BILLING_EVENT_SQL}`)
      .all('2026-12-30T00:00:00.000Z', '2026-12-30T00:20:00.000Z') as Array<{
      detail: string
    }>
    const purchaseText = purchasePlan.map((row) => row.detail).join('\n')
    expect(purchaseText).not.toMatch(/\bSCAN\s+creditLedger\b/i)
    expect(purchaseText).not.toMatch(/\bSCAN\s+l\b/i)
    expect(purchaseText).toContain('idx_creditLedger_reason_createdAt')

    for (const sql of [ADMIN_KEY_UNDER_STRICT_SQL, ADMIN_REFUSED_BURST_SQL]) {
      const plan = sqlite
        .prepare(`EXPLAIN QUERY PLAN ${sql}`)
        .all('2026-12-30 00:00:00') as Array<{ detail: string }>
      const text = plan.map((row) => row.detail).join('\n')
      expect(text).toContain('idx_adminRequestLog_actorType_createdAt')
      expect(text).toMatch(/createdAt\s*>\s*\?/i)
    }
  })

  it('respects the 2-minute purchase settle grace period and 24-hour unverified MFA lookback', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    const nowMs = Date.parse('2026-12-30T16:15:00.000Z')
    const inFlightPurchaseIso = new Date(nowMs - 30_000).toISOString()
    const legacyUserIso = new Date(nowMs - 48 * 60 * 60 * 1000).toISOString()
    const legacyMfaSqlite = '2026-12-28 16:00:00'

    // In-flight purchase (30s old, inside 2m grace period) must not false-alarm.
    sqlite
      .prepare(
        `INSERT INTO creditLedger (id, createdAt, userId, delta, reason, idempotencyKey)
         VALUES ('l-inflight', ?, 'u1', 50, 'purchase', 'evt:evt_inflight')`,
      )
      .run(inFlightPurchaseIso)

    // Legacy unverified MFA credential older than 24h must not alert forever.
    sqlite
      .prepare(
        `INSERT INTO users (id, createdAt, updatedAt, authProvider, email, emailVerified)
         VALUES ('u-legacy', ?, ?, 'password', 'legacy@example.com', 0)`,
      )
      .run(legacyUserIso, legacyUserIso)
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter, createdAt)
         VALUES ('cred-legacy', 'u-legacy', 'AAAA', 0, ?)`,
      )
      .run(legacyMfaSqlite)
    sqlite
      .prepare(
        `INSERT INTO totpCredentials (userId, secretEnc, confirmedAt)
         VALUES ('u-legacy', 'enc', ?)`,
      )
      .run(legacyMfaSqlite)

    const report = await runDiagnosticsSweep(env, nowMs)
    const byName = new Map(report.checks.map((c) => [c.name, c]))
    expect(byName.get('purchase_without_billing_event')).toMatchObject({
      status: 'ok',
      count: 0,
    })
    expect(byName.get('unverified_mfa_accounts')).toMatchObject({
      status: 'ok',
      count: 0,
    })
    expect(report.issueCount).toBe(0)
  })

  it('releases diagnosticsAlertState claim when Resend fails with 500 and retries on the next sweep', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})

    let attempts = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('api.resend.com/emails')) {
          attempts += 1
          if (attempts === 1) {
            return new Response('resend down', { status: 500 })
          }
          return Response.json({ id: 'mail-recovered' })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const baseNow = Date.parse('2026-12-30T12:00:00.000Z')
    const createdIso = new Date(baseNow).toISOString()
    sqlite
      .prepare(
        `INSERT INTO users (id, createdAt, updatedAt, authProvider, email, emailVerified)
         VALUES ('u-retry', ?, ?, 'password', 'retry@example.com', 0)`,
      )
      .run(createdIso, createdIso)
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter, createdAt)
         VALUES ('cred-retry', 'u-retry', 'AAAA', 0, '2026-12-30 12:00:00')`,
      )
      .run()

    const mailEnv: Env = {
      ...env,
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
    }

    const first = await runDiagnosticsSweep(mailEnv, baseNow)
    expect(first.alertSent).toBe(false)
    const afterFailure = sqlite
      .prepare('SELECT COUNT(*) AS n FROM diagnosticsAlertState')
      .get() as { n: number }
    expect(afterFailure.n).toBe(0)

    const second = await runDiagnosticsSweep(mailEnv, baseNow + 15 * 60_000)
    expect(second.alertSent).toBe(true)
    expect(attempts).toBe(2)
    const afterSuccess = sqlite
      .prepare('SELECT COUNT(*) AS n FROM diagnosticsAlertState')
      .get() as { n: number }
    expect(afterSuccess.n).toBe(1)
  })

  it('keeps a row for a check Cloudflare did not answer, mails at the second such sweep, and drops the row once the check runs', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    let statisticsAnswer = false
    const mails: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.endsWith('/client/v4/graphql')) {
          if (!statisticsAnswer) return new Response('', { status: 502 })
          const groups = [{ sum: { rowsRead: 7, rowsWritten: 1 } }]
          const accounts = [{ d1AnalyticsAdaptiveGroups: groups }]
          return Response.json({ data: { viewer: { accounts } } })
        }
        if (url.includes('/audit_logs?')) {
          return Response.json({ success: true, result: [] })
        }
        if (url.includes('api.resend.com/emails')) {
          mails.push((JSON.parse(String(init?.body)) as { text: string }).text)
          return Response.json({ id: 'mail-statistics' })
        }
        throw new Error(`Unexpected fetch: ${url}`)
      }),
    )
    const mailEnv: Env = {
      ...env,
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
      CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
      CF_ACCOUNT_ID: 'acct-123',
      CF_D1_DATABASE_ID: 'db-456',
    }
    const midnight = Date.parse('2027-01-01T00:00:23.000Z')
    const sweep = (at: number) =>
      runDiagnosticsSweep(mailEnv, midnight + at * 15 * 60_000, async () => {})
    const rows = () =>
      sqlite
        .prepare(
          'SELECT checkName, lastAlertedAt FROM diagnosticsAlertState ORDER BY checkName',
        )
        .all()
        .map((row) => ({ ...row }))
    const mailed = {
      checkName: 'sweep_check_error:d1_rows_read_spike',
      lastAlertedAt: '2027-01-01T00:15:23.000Z',
    }
    const failing = {
      checkName: 'sweep_check_failing_since:d1_rows_read_spike',
      lastAlertedAt: '2027-01-01T00:00:23.000Z',
    }

    expect((await sweep(0)).alertSent).toBe(false)
    expect(rows()).toEqual([failing])
    expect((await sweep(1)).alertSent).toBe(true)
    expect(mails).toHaveLength(1)
    expect(rows()).toEqual([mailed, failing])

    statisticsAnswer = true
    expect((await sweep(2)).errorCount).toBe(0)
    expect(rows()).toEqual([mailed])
  })

  describe('a find in the minutes one sweep could not look at', () => {
    const NOON = Date.parse('2027-01-01T12:00:23.000Z')
    const MINUTE = 60_000
    const iso = (ms: number) => new Date(ms).toISOString()

    /** Each puts its find into the world at a time, and names the query or
     *  the address that has to fail for the sweep to miss it. */
    const finds = {
      audit_log_sensitive_actions: {
        failsOn: '/audit_logs?',
        happen: (at: number, exports: number[]) => void exports.push(at),
      },
      purchase_without_billing_event: {
        failsOn: 'FROM creditLedger l',
        happen: (at: number) =>
          sqlite
            .prepare(
              `INSERT INTO creditLedger (id, createdAt, userId, delta, reason, idempotencyKey)
               VALUES ('l-missed', ?, 'u1', 10, 'purchase', 'evt:evt_missed')`,
            )
            .run(iso(at)),
      },
      admin_key_under_strict: {
        failsOn: "'admin-key', 'rejected_strict_key'",
        happen: (at: number) =>
          sqlite
            .prepare(
              `INSERT INTO adminRequestLog (id, createdAt, actorType, method, path, status)
               VALUES ('a-missed', ?, 'rejected_strict_key', 'GET', '/api/admin/x', 403)`,
            )
            .run(iso(at).slice(0, 19).replace('T', ' ')),
      },
    } as const

    function sweeps(failsOn: string, failsAt: (sweep: number) => boolean) {
      vi.spyOn(console, 'log').mockImplementation(() => {})
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      sqlite.exec('PRAGMA foreign_keys = OFF')
      const exports: number[] = []
      const mails: string[] = []
      let sweep = 0
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = String(input)
          if (url.includes('/audit_logs?')) {
            if (url.includes(failsOn) && failsAt(sweep)) {
              return new Response('', { status: 503 })
            }
            const since = Date.parse(
              new URL(url).searchParams.get('since') ?? '',
            )
            const now = NOON + sweep * 15 * MINUTE
            const seen = exports.filter((at) => at >= since && at <= now)
            return Response.json({
              success: true,
              result: seen.map((at) => ({
                id: `evt-${at}`,
                when: iso(at),
                action: { type: 'd1.database.export' },
                resource: { type: 'd1', name: 'mercurypitch-db' },
              })),
            })
          }
          if (url.includes('api.resend.com/emails')) {
            mails.push(
              (JSON.parse(String(init?.body)) as { text: string }).text,
            )
            return Response.json({ id: 'mail-find' })
          }
          throw new Error(`Unexpected fetch: ${url}`)
        }),
      )
      const working = env.DB.prepare.bind(env.DB)
      env.DB.prepare = (sql: string) => {
        if (sql.includes(failsOn) && failsAt(sweep)) {
          throw new Error('D1_ERROR: Network connection lost')
        }
        return working(sql)
      }
      const mailEnv: Env = {
        ...env,
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
        CF_ACCOUNT_ID: 'acct-123',
        ACCESS_STRICT: '1',
      }
      return {
        exports,
        mails,
        async run(count: number) {
          for (sweep = 0; sweep < count; sweep += 1) {
            await runDiagnosticsSweep(
              mailEnv,
              NOON + sweep * 15 * MINUTE,
              async () => {},
            )
          }
        },
      }
    }

    it.each(Object.entries(finds))(
      'is mailed by the next sweep, once: %s',
      async (name, { failsOn, happen }) => {
        const world = sweeps(failsOn, (sweep) => sweep === 0)
        happen(NOON - 10 * MINUTE, world.exports)
        await world.run(4)
        expect(world.mails).toHaveLength(1)
        expect(world.mails[0]).toContain(`- ${name}`)
      },
    )

    it('is mailed every time when every other sweep fails', async () => {
      const world = sweeps('/audit_logs?', (sweep) => sweep % 2 === 0)
      for (const sweep of [0, 2, 4, 6]) {
        world.exports.push(NOON + (sweep * 15 - 10) * MINUTE)
      }
      await world.run(8)
      expect(world.mails).toHaveLength(4)
    })
  })

  it('flags D1 consistency issues and sends 1 email across 96 sweeps over 24 hours for a standing condition', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    let sentCount = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('api.resend.com/emails')) {
          sentCount += 1
          return Response.json({ id: `mail-${sentCount}` })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const baseNow = Date.parse('2026-12-30T00:00:00.000Z')
    const createdIso = new Date(baseNow).toISOString()
    const createdSqlite = '2026-12-30 00:00:00'

    sqlite
      .prepare(
        `INSERT INTO users (id, createdAt, updatedAt, authProvider, email, emailVerified)
         VALUES ('u-standing', ?, ?, 'password', 'standing@example.com', 0)`,
      )
      .run(createdIso, createdIso)
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter, createdAt)
         VALUES ('cred-standing', 'u-standing', 'AAAA', 0, ?)`,
      )
      .run(createdSqlite)

    const mailEnv: Env = {
      ...env,
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
    }

    // 96 sweeps spanning 23h45m (every 15 minutes): must email once.
    for (let i = 0; i < 96; i += 1) {
      const report = await runDiagnosticsSweep(
        mailEnv,
        baseNow + i * 15 * 60_000,
      )
      expect(report.issueCount).toBe(1)
      expect(report.alertSent).toBe(i === 0)
    }
    expect(sentCount).toBe(1)

    // At exactly 24h, cooldown expires and a second email may be sent.
    const nextDay = await runDiagnosticsSweep(
      mailEnv,
      baseNow + ALERT_COOLDOWN_MS,
    )
    expect(nextDay.alertSent).toBe(true)
    expect(sentCount).toBe(2)
  })

  it('flags unmatched purchases, unverified MFA accounts, strict-mode admin-key rows, refused bursts, and rate-limit surges', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    const nowMs = Date.now()
    const recentIso = new Date(nowMs - 5 * 60_000).toISOString()

    sqlite
      .prepare(
        `INSERT INTO billingEvents (id, createdAt, type)
         VALUES ('evt_matched', ?, 'checkout.session.completed')`,
      )
      .run(recentIso)
    sqlite
      .prepare(
        `INSERT INTO creditLedger (id, createdAt, userId, delta, reason, idempotencyKey)
         VALUES ('l1', ?, 'u1', 50, 'purchase', 'evt:evt_matched'),
                ('l2', ?, 'u2', 50, 'purchase', 'evt:evt_missing')`,
      )
      .run(recentIso, recentIso)

    sqlite
      .prepare(
        `INSERT INTO users (id, createdAt, updatedAt, authProvider, email, emailVerified)
         VALUES ('u-unverified', ?, ?, 'password', 'u1@example.com', 0),
                ('u-verified', ?, ?, 'password', 'u2@example.com', 1)`,
      )
      .run(recentIso, recentIso, recentIso, recentIso)
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials (id, userId, publicKey, counter)
         VALUES ('cred-unverified', 'u-unverified', 'AAAA', 0)`,
      )
      .run()
    sqlite
      .prepare(
        `INSERT INTO totpCredentials (userId, secretEnc, confirmedAt)
         VALUES ('u-verified', 'enc', ?)`,
      )
      .run(recentIso)

    sqlite
      .prepare(
        `INSERT INTO adminRequestLog (id, createdAt, actorType, method, path, status)
         VALUES ('a1', datetime('now'), 'rejected_strict_key', 'POST', '/api/weekly', 403),
                ('r1', datetime('now'), 'rejected', 'GET', '/api/admin/reports', 403),
                ('r2', datetime('now'), 'rejected', 'GET', '/api/admin/reports', 403),
                ('r3', datetime('now'), 'rejected', 'GET', '/api/admin/reports', 403),
                ('r4', datetime('now'), 'rejected', 'GET', '/api/admin/reports', 403)`,
      )
      .run()

    sqlite
      .prepare(
        `INSERT INTO auth_ratelimit (ip, endpoint, count, windowStart)
         VALUES ('2fa:u1', '2fa', 10, ?),
                ('2fa:u2', '2fa', 11, ?)`,
      )
      .run(nowMs - 60_000, nowMs - 30_000)

    const report = await runDiagnosticsSweep(
      { ...env, ACCESS_STRICT: '1' },
      nowMs,
    )

    expect(report.issueCount).toBe(5)
    expect(report.errorCount).toBe(0)
    const byName = new Map(report.checks.map((c) => [c.name, c]))
    expect(byName.get('purchase_without_billing_event')).toMatchObject({
      status: 'issue',
      count: 1,
    })
    expect(byName.get('unverified_mfa_accounts')).toMatchObject({
      status: 'issue',
      count: 1,
    })
    expect(byName.get('admin_key_under_strict')).toMatchObject({
      status: 'issue',
      count: 1,
    })
    expect(byName.get('admin_refused_burst')).toMatchObject({
      status: 'issue',
      count: 5,
    })
    expect(byName.get('auth_ratelimit_surge')).toMatchObject({
      status: 'issue',
      metrics: { twofaBuckets: 2, authBuckets: 0 },
    })
  })

  it('dispatches the 15-minute cron and exposes POST /api/admin/diagnostics-sweep', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    await expect(
      worker.scheduled(
        {
          cron: DIAGNOSTICS_SWEEP_CRON,
          scheduledTime: Date.now(),
          noRetry: () => {},
        },
        env,
        {} as ExecutionContext,
      ),
    ).resolves.toBeUndefined()

    const refused = await worker.fetch(
      new Request('https://api.test/api/admin/diagnostics-sweep', {
        method: 'POST',
      }),
      env,
      {} as ExecutionContext,
    )
    expect(refused.status).toBe(403)

    const ok = await worker.fetch(
      new Request('https://api.test/api/admin/diagnostics-sweep', {
        method: 'POST',
        headers: { 'X-Admin-Key': ADMIN_KEY },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(ok.status).toBe(200)
    const body = (await ok.json()) as { issueCount: number; checks: unknown[] }
    expect(body.issueCount).toBe(0)
    expect(body.checks).toHaveLength(7)
  })
})

describe('auth route diagnostic telemetry', () => {
  it('emits webauthn_counter_mismatch when passkey verification rejects a regressed counter', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const passkeyEnv: Env = {
      ...env,
      PASSKEY_RP_ID: 'localhost',
      ALLOWED_ORIGINS: 'http://localhost:3000',
    }

    const reg = await worker.fetch(
      new Request('https://api.test/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'passkey-diag@example.com',
          password: 'Password1234',
          displayName: 'Diag Singer',
        }),
      }),
      passkeyEnv,
      {} as ExecutionContext,
    )
    expect(reg.status).toBe(200)
    const account = (await reg.json()) as { userId: string }

    const keyPair = (await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify'],
    )) as CryptoKeyPair
    const jwk = (await crypto.subtle.exportKey(
      'jwk',
      keyPair.publicKey,
    )) as JsonWebKey
    const cose = Buffer.concat([
      Buffer.from([0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20]),
      Buffer.from(jwk.x!, 'base64url'),
      Buffer.from([0x22, 0x58, 0x20]),
      Buffer.from(jwk.y!, 'base64url'),
    ]).toString('base64url')
    const credId = Buffer.from('diag-cred-counter').toString('base64url')

    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials
           (id, userId, publicKey, counter, deviceName, backedUp, createdAt)
         VALUES (?, ?, ?, 5, 'Hardware Key', 0, datetime('now'))`,
      )
      .run(credId, account.userId, cose)

    const start = await worker.fetch(
      new Request('https://api.test/api/auth/passkey/login/options', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
        },
        body: '{}',
      }),
      passkeyEnv,
      {} as ExecutionContext,
    )
    expect(start.status).toBe(200)
    const { options, ceremony } = (await start.json()) as {
      options: { challenge: string }
      ceremony: string
    }

    const rpIdHash = new Uint8Array(
      await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode('localhost'),
      ),
    )
    const authData = Buffer.concat([
      Buffer.from(rpIdHash),
      Buffer.from([0x05, 0x00, 0x00, 0x00, 0x02]),
    ])
    const clientDataJSON = Buffer.from(
      JSON.stringify({
        type: 'webauthn.get',
        challenge: options.challenge,
        origin: 'http://localhost:3000',
        crossOrigin: false,
      }),
    )
    const clientHash = new Uint8Array(
      await crypto.subtle.digest('SHA-256', clientDataJSON),
    )
    const rawSig = new Uint8Array(
      await crypto.subtle.sign(
        { name: 'ECDSA', hash: 'SHA-256' },
        keyPair.privateKey,
        Buffer.concat([authData, Buffer.from(clientHash)]),
      ),
    )
    const derInt = (part: Uint8Array): Buffer => {
      let idx = 0
      while (idx < part.length - 1 && part[idx] === 0) idx += 1
      const trimmed = part.slice(idx)
      const body =
        (trimmed[0]! & 0x80) !== 0
          ? Buffer.concat([Buffer.from([0x00]), Buffer.from(trimmed)])
          : Buffer.from(trimmed)
      return Buffer.concat([Buffer.from([0x02, body.length]), body])
    }
    const r = derInt(rawSig.slice(0, 32))
    const s = derInt(rawSig.slice(32, 64))
    const derSig = Buffer.concat([
      Buffer.from([0x30, r.length + s.length]),
      r,
      s,
    ])

    const verify = await worker.fetch(
      new Request('https://api.test/api/auth/passkey/login/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:3000',
          'CF-Connecting-IP': '203.0.113.55',
        },
        body: JSON.stringify({
          ceremony,
          response: {
            id: credId,
            rawId: credId,
            type: 'public-key',
            authenticatorAttachment: 'cross-platform',
            clientExtensionResults: {},
            response: {
              authenticatorData: authData.toString('base64url'),
              clientDataJSON: clientDataJSON.toString('base64url'),
              signature: derSig.toString('base64url'),
              userHandle: Buffer.from(account.userId).toString('base64url'),
            },
          },
        }),
      }),
      passkeyEnv,
      {} as ExecutionContext,
    )

    expect(verify.status).toBe(401)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"webauthn_counter_mismatch"'),
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"ipPrefix":"203.0.113.0/24"'),
    )
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining(credId))
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining('"credentialId"'),
    )
  })

  it('emits twofa_throttle_reached on both /api/auth/2fa/enable and /api/auth/2fa/disable', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const twofaEnv: Env = {
      ...env,
      TOTP_KEK: 'diagnostics-totp-kek-test-value',
    }

    const reg = await worker.fetch(
      new Request('https://api.test/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'twofa-diag@example.com',
          password: 'Password1234',
          displayName: 'Twofa Diag',
        }),
      }),
      twofaEnv,
      {} as ExecutionContext,
    )
    expect(reg.status).toBe(200)
    const account = (await reg.json()) as { userId: string; token: string }

    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(account.userId)

    const setupRes = await worker.fetch(
      new Request('https://api.test/api/auth/2fa/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${account.token}`,
        },
        body: JSON.stringify({ proof: 'Password1234' }),
      }),
      twofaEnv,
      {} as ExecutionContext,
    )
    expect(setupRes.status).toBe(200)
    const { ceremony } = (await setupRes.json()) as { ceremony: string }

    sqlite
      .prepare(
        `INSERT INTO auth_ratelimit (ip, endpoint, count, windowStart)
         VALUES (?, '2fa', 10, ?)`,
      )
      .run(`2fa:${account.userId}`, Date.now())

    const enableRes = await worker.fetch(
      new Request('https://api.test/api/auth/2fa/enable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${account.token}`,
          'CF-Connecting-IP': '203.0.113.77',
        },
        body: JSON.stringify({ code: '000000', ceremony }),
      }),
      twofaEnv,
      {} as ExecutionContext,
    )
    expect(enableRes.status).toBe(429)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"path":"/api/auth/2fa/enable"'),
    )

    sqlite
      .prepare(
        `UPDATE totpCredentials SET confirmedAt = datetime('now') WHERE userId = ?`,
      )
      .run(account.userId)

    const disableRes = await worker.fetch(
      new Request('https://api.test/api/auth/2fa/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${account.token}`,
          'CF-Connecting-IP': '203.0.113.77',
        },
        body: JSON.stringify({ code: '000000' }),
      }),
      twofaEnv,
      {} as ExecutionContext,
    )
    expect(disableRes.status).toBe(429)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"twofa_throttle_reached"'),
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"path":"/api/auth/2fa/disable"'),
    )
  })

  it('applies a 30-attempt ceiling threshold to email-code/verify rate-limit surge checks', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    const nowMs = Date.now()
    const insert = sqlite.prepare(
      `INSERT INTO auth_ratelimit (ip, endpoint, count, windowStart)
       VALUES (?, 'email-code/verify', ?, ?)`,
    )
    for (let i = 0; i < 15; i += 1) {
      insert.run(`203.0.113.${i}`, 15, nowMs - 60_000)
    }

    const below = await runDiagnosticsSweep(env, nowMs)
    expect(
      below.checks.find((c) => c.name === 'auth_ratelimit_surge'),
    ).toMatchObject({
      status: 'ok',
      metrics: { twofaBuckets: 0, authBuckets: 0 },
    })

    sqlite
      .prepare(
        "UPDATE auth_ratelimit SET count = 30 WHERE endpoint = 'email-code/verify'",
      )
      .run()

    const atCeiling = await runDiagnosticsSweep(env, nowMs)
    expect(
      atCeiling.checks.find((c) => c.name === 'auth_ratelimit_surge'),
    ).toMatchObject({
      status: 'issue',
      metrics: { twofaBuckets: 0, authBuckets: 15 },
    })
  })
})

function parseJsonc(raw: string): Record<string, unknown> {
  const withoutComments = raw.replace(
    /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (match) => (match.startsWith('"') ? match : ''),
  )
  const clean = withoutComments.replace(/,\s*([}\]])/g, '$1')
  return JSON.parse(clean) as Record<string, unknown>
}

interface WranglerObservability {
  enabled?: boolean
  redact_query_string?: boolean
  logs?: {
    enabled?: boolean
    invocation_logs?: boolean
    destinations?: string[]
  }
  traces?: {
    enabled?: boolean
  }
}

describe('wrangler observability privacy settings', () => {
  it('enforces redact_query_string, disables invocation_logs and traces, and configures axiom-logs on dev and prod', () => {
    for (const rel of [
      '../../../wrangler.jsonc',
      '../wrangler.jsonc',
      '../../jam-worker/wrangler.jsonc',
    ]) {
      const text = readFileSync(new URL(rel, import.meta.url), 'utf8')
      const config = parseJsonc(text) as {
        observability?: WranglerObservability
        env?: Record<string, { observability?: WranglerObservability }>
      }

      expect(config.observability?.redact_query_string, `${rel} top`).toBe(true)
      expect(config.observability?.logs?.invocation_logs, `${rel} top`).toBe(
        false,
      )
      expect(config.observability?.traces?.enabled, `${rel} top`).toBe(false)

      for (const envName of ['dev', 'prod'] as const) {
        const obs = config.env?.[envName]?.observability
        expect(obs?.enabled, `${rel} env.${envName}`).toBe(true)
        expect(obs?.redact_query_string, `${rel} env.${envName}`).toBe(true)
        expect(obs?.logs?.enabled, `${rel} env.${envName}`).toBe(true)
        expect(obs?.logs?.invocation_logs, `${rel} env.${envName}`).toBe(false)
        expect(obs?.logs?.destinations, `${rel} env.${envName}`).toEqual([
          'axiom-logs',
        ])
        expect(obs?.traces?.enabled, `${rel} env.${envName}`).toBe(false)
      }
    }
  })
})
