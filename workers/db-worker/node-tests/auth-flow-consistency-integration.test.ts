// @vitest-environment node
//
// ── Auth, confirmation, OAuth origin, rate-budget & perks deletion contracts ──
//
// Driven through the DB Worker's HTTP surface against real in-memory SQLite.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import { isAllowedReturnTo, mintEmailVerification } from '../src/auth'
import worker from '../src/index'
import type { PerkGrantSnapshotRow } from '../src/perks'
import { totpCode } from '../src/totp'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const ACCOUNT_PASSWORD = 'ValidPassword123!'
const SECOND_PASSWORD = 'SecondPassword456!'
const APP_ORIGIN = 'http://localhost'
const TOTP_KEK = 'test-totp-kek-material-0123456789'

let sqlite: DatabaseSync
let perksSqlite: DatabaseSync
let env: Env
const pendingTasks: Promise<unknown>[] = []

function post(
  path: string,
  body: unknown,
  opts: { token?: string; ip?: string; origin?: string } = {},
): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: opts.origin ?? APP_ORIGIN,
        'CF-Connecting-IP': opts.ip ?? '198.51.100.10',
        'user-agent': 'Mozilla/5.0 Chrome/140.0',
        ...(opts.token === undefined
          ? {}
          : { Authorization: `Bearer ${opts.token}` }),
      },
      body: JSON.stringify(body),
    }),
    env,
    {
      waitUntil: (p: Promise<unknown>) => pendingTasks.push(p),
    } as unknown as ExecutionContext,
  )
}

async function registerVerifiedWith2fa(email: string): Promise<{
  userId: string
  token: string
  totpSecret: string
}> {
  const reg = await post('/api/auth/register', {
    email,
    password: ACCOUNT_PASSWORD,
    displayName: 'Singer One',
  })
  expect(reg.status).toBe(200)
  const { token, userId } = (await reg.json()) as {
    token: string
    userId: string
  }
  sqlite.prepare('UPDATE users SET emailVerified = 1 WHERE id = ?').run(userId)

  const setup = await post('/api/auth/2fa/setup', {}, { token })
  expect(setup.status).toBe(200)
  const { secret } = (await setup.json()) as { secret: string }
  const step = Math.floor(Date.now() / 1000 / 30)
  const enable = await post(
    '/api/auth/2fa/enable',
    { code: await totpCode(secret, step) },
    { token },
  )
  expect(enable.status).toBe(200)

  return { userId, token, totpSecret: secret }
}

async function createDeviceLinkedSession(
  approverToken: string,
): Promise<string> {
  const started = await post('/api/auth/device/start', {
    deviceLabel: 'Studio TV',
  })
  expect(started.status).toBe(200)
  const { code: deviceCode, pollToken } = (await started.json()) as {
    code: string
    pollToken: string
  }
  const approved = await post(
    '/api/auth/device/approve',
    { code: deviceCode },
    { token: approverToken },
  )
  expect(approved.status).toBe(200)
  const polled = await post('/api/auth/device/poll', {
    code: deviceCode,
    pollToken,
  })
  expect(polled.status).toBe(200)
  const { status, token } = (await polled.json()) as {
    status: string
    token: string
  }
  expect(status).toBe('linked')
  return token
}

beforeEach(() => {
  pendingTasks.length = 0
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)

  perksSqlite = new DatabaseSync(':memory:')
  perksSqlite.exec(`
    CREATE TABLE perkGrants (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL COLLATE NOCASE,
      perkId TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'manual',
      note TEXT,
      grantedAt TEXT NOT NULL,
      revokedAt TEXT,
      UNIQUE (email, perkId)
    );
  `)

  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    PERKS_DB: new SqliteD1Database(perksSqlite) as unknown as D1Database,
    JWT_SECRET: 'test-jwt-secret-0123456789abcdef',
    TOTP_KEK,
    PASSKEY_RP_ID: 'localhost',
    ALLOWED_ORIGINS: APP_ORIGIN,
    APP_ORIGINS: APP_ORIGIN,
    APP_FALLBACK_ORIGIN: APP_ORIGIN,
    PUBLIC_API_ORIGIN: 'https://api-dev.mercurypitch.com',
  }
})

afterEach(() => {
  vi.restoreAllMocks()
  sqlite.close()
  perksSqlite.close()
})

describe('auth flow and session consistency contracts', () => {
  it('requires a 2FA code for passkey enrollment and deletion past the fresh-session window and on device-linked sessions', async () => {
    const { userId, token, totpSecret } = await registerVerifiedWith2fa(
      'twofa-passkey@example.com',
    )
    sqlite
      .prepare(
        `INSERT INTO webauthnCredentials
           (id, userId, publicKey, counter, deviceName, backedUp, createdAt)
         VALUES ('cred-existing-1', ?, 'AAAA', 0, 'Passkey on Phone', 1, datetime('now'))`,
      )
      .run(userId)
    sqlite
      .prepare(
        "UPDATE authSessions SET createdAt = '2020-01-01 00:00:00' WHERE userId = ?",
      )
      .run(userId)

    const passwordOnly = await post(
      '/api/auth/passkey/register/options',
      { proof: ACCOUNT_PASSWORD },
      { token },
    )
    expect(passwordOnly.status).toBe(403)
    const refusal = (await passwordOnly.json()) as {
      reauth?: boolean
      accepts?: string[]
    }
    expect(refusal.reauth).toBe(true)
    expect(refusal.accepts).toEqual(['code'])

    const linkedToken = await createDeviceLinkedSession(token)
    const fromDeviceLink = await post(
      '/api/auth/passkey/register/options',
      {},
      { token: linkedToken },
    )
    expect(fromDeviceLink.status).toBe(403)
    const linkedRefusal = (await fromDeviceLink.json()) as {
      reauth?: boolean
      accepts?: string[]
    }
    expect(linkedRefusal.reauth).toBe(true)
    expect(linkedRefusal.accepts).toEqual(['code'])

    // Deleting an existing passkey from a device-linked or aged session also requires a 2FA code.
    const deleteWithoutProof = await post(
      '/api/auth/passkey/delete',
      { id: 'cred-existing-1' },
      { token: linkedToken },
    )
    expect(deleteWithoutProof.status).toBe(403)

    const nextStep = Math.floor(Date.now() / 1000 / 30) + 1
    const withCode = await post(
      '/api/auth/passkey/register/options',
      { proof: await totpCode(totpSecret, nextStep) },
      { token: linkedToken },
    )
    expect(withCode.status).toBe(200)
  })

  it('requires password re-verification on 2fa/setup and 2fa/enable for stale or device-linked sessions on non-2FA accounts', async () => {
    const reg = await post('/api/auth/register', {
      email: 'non-twofa-sudo@example.com',
      password: ACCOUNT_PASSWORD,
      displayName: 'Password Singer',
    })
    expect(reg.status).toBe(200)
    const { token, userId } = (await reg.json()) as {
      token: string
      userId: string
    }
    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(userId)

    // Seed an unconfirmed pending setup while fresh, then age the session and link a TV.
    const initialSetup = await post('/api/auth/2fa/setup', {}, { token })
    expect(initialSetup.status).toBe(200)
    const { secret: abandonedSecret } = (await initialSetup.json()) as {
      secret: string
    }

    sqlite
      .prepare(
        "UPDATE authSessions SET createdAt = '2020-01-01 00:00:00' WHERE userId = ?",
      )
      .run(userId)
    const linkedToken = await createDeviceLinkedSession(token)

    // Neither the aged session nor the device-linked session can start 2fa/setup or complete an older 2fa/enable without password proof.
    for (const candidateToken of [token, linkedToken]) {
      const setupRefused = await post(
        '/api/auth/2fa/setup',
        {},
        { token: candidateToken },
      )
      expect(setupRefused.status).toBe(403)
      const setupBody = (await setupRefused.json()) as {
        reauth?: boolean
        accepts?: string[]
      }
      expect(setupBody.reauth).toBe(true)
      expect(setupBody.accepts).toEqual(['password'])

      const step = Math.floor(Date.now() / 1000 / 30)
      const enableRefused = await post(
        '/api/auth/2fa/enable',
        { code: await totpCode(abandonedSecret, step) },
        { token: candidateToken },
      )
      expect(enableRefused.status).toBe(403)
    }

    // Presenting the account password on 2fa/setup mints a session-bound enrollment ceremony for 2fa/enable.
    const provedSetup = await post(
      '/api/auth/2fa/setup',
      { proof: ACCOUNT_PASSWORD },
      { token },
    )
    expect(provedSetup.status).toBe(200)
    const { secret, ceremony } = (await provedSetup.json()) as {
      secret: string
      ceremony: string
    }
    expect(typeof ceremony).toBe('string')

    // Another session (linkedToken) cannot spend token's enrollment ceremony.
    const step = Math.floor(Date.now() / 1000 / 30)
    const crossSessionEnable = await post(
      '/api/auth/2fa/enable',
      { code: await totpCode(secret, step), ceremony },
      { token: linkedToken },
    )
    expect(crossSessionEnable.status).toBe(403)

    // The proving session completes 2fa/enable cleanly with its ceremony.
    const validEnable = await post(
      '/api/auth/2fa/enable',
      { code: await totpCode(secret, step), ceremony },
      { token },
    )
    expect(validEnable.status).toBe(200)
  })

  it('shares the 2FA verification rate budget across 2FA routes and passkey re-checks while refunding valid codes', async () => {
    const first = await registerVerifiedWith2fa('twofa-cap@example.com')
    sqlite
      .prepare(
        "UPDATE authSessions SET createdAt = '2020-01-01 00:00:00' WHERE userId = ?",
      )
      .run(first.userId)

    for (let i = 0; i < 9; i++) {
      const bad = await post(
        '/api/auth/2fa/disable',
        { code: '000000' },
        { token: first.token },
      )
      expect(bad.status).toBe(401)
    }

    const tenthOnPasskey = await post(
      '/api/auth/passkey/register/options',
      { proof: '000000' },
      { token: first.token },
    )
    expect(tenthOnPasskey.status).toBe(403)

    const eleventhOnPasskey = await post(
      '/api/auth/passkey/register/options',
      { proof: '000000' },
      { token: first.token },
    )
    expect(eleventhOnPasskey.status).toBe(429)

    const second = await registerVerifiedWith2fa('twofa-refund@example.com')
    sqlite
      .prepare(
        "UPDATE authSessions SET createdAt = '2020-01-01 00:00:00' WHERE userId = ?",
      )
      .run(second.userId)

    for (let i = 0; i < 9; i++) {
      const bad = await post(
        '/api/auth/2fa/disable',
        { code: '000000' },
        { token: second.token },
      )
      expect(bad.status).toBe(401)
    }

    const validStep = Math.floor(Date.now() / 1000 / 30) + 1
    const passkeyOpt = await post(
      '/api/auth/passkey/register/options',
      { proof: await totpCode(second.totpSecret, validStep) },
      { token: second.token },
    )
    expect(passkeyOpt.status).toBe(200)

    const tenth = await post(
      '/api/auth/2fa/disable',
      { code: '000000' },
      { token: second.token },
    )
    expect(tenth.status).toBe(401)
    const eleventh = await post(
      '/api/auth/2fa/disable',
      { code: '000000' },
      { token: second.token },
    )
    expect(eleventh.status).toBe(429)
  })

  it('renders a framed-protected confirmation step on GET and hands bounded POST forms to the app, including Origin: null', async () => {
    const reg = await post('/api/auth/register', {
      email: 'confirm-step@example.com',
      password: ACCOUNT_PASSWORD,
      displayName: 'Confirm Tester',
    })
    expect(reg.status).toBe(200)
    const { userId, token: session } = (await reg.json()) as {
      userId: string
      token: string
    }

    const { token: verifyToken } = await mintEmailVerification(
      env.DB,
      userId,
      'confirm-step@example.com',
      86_400_000,
    )

    const previewGet = await worker.fetch(
      new Request(
        `https://api.test/api/auth/verify-email?token=${encodeURIComponent(verifyToken)}&returnTo=${encodeURIComponent(APP_ORIGIN)}`,
      ),
      env,
      {} as ExecutionContext,
    )
    expect(previewGet.status).toBe(200)
    expect(previewGet.headers.get('Content-Type')).toContain('text/html')
    expect(previewGet.headers.get('Referrer-Policy')).toBe('same-origin')
    expect(previewGet.headers.get('X-Frame-Options')).toBe('DENY')
    const verifyCsp = previewGet.headers.get('Content-Security-Policy') ?? ''
    expect(verifyCsp).toContain("frame-ancestors 'none'")
    expect(verifyCsp).toContain(`form-action 'self' ${APP_ORIGIN}`)
    const html = await previewGet.text()
    expect(html).not.toContain('\u2014')

    const afterGet = sqlite
      .prepare('SELECT emailVerified FROM users WHERE id = ?')
      .get(userId) as { emailVerified: number }
    expect(afterGet.emailVerified).toBe(0)

    const foreignPost = await worker.fetch(
      new Request('https://api.test/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Origin: 'https://unrelated.example',
          'CF-Connecting-IP': '198.51.100.11',
        },
        body: new URLSearchParams({
          token: verifyToken,
          returnTo: APP_ORIGIN,
        }).toString(),
      }),
      env,
      {} as ExecutionContext,
    )
    expect(foreignPost.status).toBe(403)

    // Oversized POST body is refused cleanly without consuming the valid token.
    const oversizedPost = await worker.fetch(
      new Request('https://api.test/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Origin: 'https://api.test',
          'CF-Connecting-IP': '198.51.100.12',
        },
        body: `token=${encodeURIComponent(verifyToken)}&padding=${'x'.repeat(9000)}`,
      }),
      env,
      {} as ExecutionContext,
    )
    expect(oversizedPost.status).toBe(303)
    expect(oversizedPost.headers.get('Location')).toContain('missing_token')

    const nullOriginPost = await worker.fetch(
      new Request('https://api.test/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Origin: 'null',
          'CF-Connecting-IP': '198.51.100.12',
        },
        body: new URLSearchParams({
          token: verifyToken,
          returnTo: APP_ORIGIN,
        }).toString(),
      }),
      env,
      {} as ExecutionContext,
    )
    expect([302, 303]).toContain(nullOriginPost.status)
    expect(nullOriginPost.headers.get('Location')).toBe(
      `${APP_ORIGIN}/#everify=${verifyToken}`,
    )

    const fromApp = await post(
      '/api/auth/verify-email',
      { token: verifyToken },
      { token: session },
    )
    expect(fromApp.status).toBe(200)

    const afterPost = sqlite
      .prepare('SELECT emailVerified FROM users WHERE id = ?')
      .get(userId) as { emailVerified: number }
    expect(afterPost.emailVerified).toBe(1)
  })

  it('restricts returnTo origins on prod and excludes Android https://localhost WebView origin on dev', () => {
    const prodEnv: Env = {
      ...env,
      APP_FALLBACK_ORIGIN: 'https://mercurypitch.com',
      ALLOWED_ORIGINS:
        'https://mercurypitch.com,https://www.mercurypitch.com,https://about.mercurypitch.com,https://localhost,capacitor://localhost',
      APP_ORIGINS: '',
      PUBLIC_API_ORIGIN: 'https://api.mercurypitch.com',
    }
    expect(isAllowedReturnTo('https://mercurypitch.com', prodEnv)).toBe(true)
    expect(isAllowedReturnTo('http://localhost:3000', prodEnv)).toBe(false)
    expect(isAllowedReturnTo('https://localhost:3000', prodEnv)).toBe(false)
    expect(isAllowedReturnTo('https://localhost', prodEnv)).toBe(false)
    expect(isAllowedReturnTo('https://dev.mercurypitch.com', prodEnv)).toBe(
      false,
    )

    const devEnv: Env = {
      ...env,
      APP_FALLBACK_ORIGIN: 'https://dev.mercurypitch.com',
      ALLOWED_ORIGINS:
        'https://dev.mercurypitch.com,localhost,https://localhost,capacitor://localhost',
      APP_ORIGINS: '',
      PUBLIC_API_ORIGIN: 'https://api-dev.mercurypitch.com',
    }
    expect(isAllowedReturnTo('https://dev.mercurypitch.com', devEnv)).toBe(true)
    expect(isAllowedReturnTo('http://localhost:5173', devEnv)).toBe(true)
    expect(isAllowedReturnTo('https://localhost:5173', devEnv)).toBe(true)
    // Portless https://localhost is Android Capacitor's internal WebView origin and must fall back to dev.mercurypitch.com.
    expect(isAllowedReturnTo('https://localhost', devEnv)).toBe(false)
    expect(isAllowedReturnTo('capacitor://localhost', devEnv)).toBe(false)
  })

  it('refunds one request from the shared address counter on valid sign-in while clearing the account bucket', async () => {
    await post(
      '/api/auth/register',
      {
        email: 'known-account@example.com',
        password: SECOND_PASSWORD,
        displayName: 'Known Singer',
      },
      { ip: '198.51.100.50' },
    )

    const sharedIp = '203.0.113.88'
    for (let i = 0; i < 9; i++) {
      const failRes = await post(
        '/api/auth/login',
        {
          email: `other-${i}@example.com`,
          password: 'WrongPassword999',
        },
        { ip: sharedIp },
      )
      expect(failRes.status).toBe(401)
    }

    const validLogin = await post(
      '/api/auth/login',
      {
        email: 'known-account@example.com',
        password: SECOND_PASSWORD,
      },
      { ip: sharedIp },
    )
    expect(validLogin.status).toBe(200)

    const tenthFailure = await post(
      '/api/auth/login',
      {
        email: 'another-target-1@example.com',
        password: 'WrongPassword999',
      },
      { ip: sharedIp },
    )
    expect(tenthFailure.status).toBe(401)

    const eleventhFailure = await post(
      '/api/auth/login',
      {
        email: 'another-target-2@example.com',
        password: 'WrongPassword999',
      },
      { ip: sharedIp },
    )
    expect(eleventhFailure.status).toBe(429)
  })

  it('preserves all perkGrants columns across non-production or unset origins, snapshot read errors, holds, batch errors, and concurrent deletions', async () => {
    const expectedGrant: PerkGrantSnapshotRow = {
      id: 'grant-founder-1',
      email: 'donor@example.com',
      perkId: 'mercury-rooms-founders',
      source: 'stripe',
      note: 'Founder supporter',
      grantedAt: '2026-06-01T00:00:00.000Z',
      revokedAt: null,
    }
    perksSqlite
      .prepare(
        'INSERT INTO perkGrants (id, email, perkId, source, note, grantedAt, revokedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        expectedGrant.id,
        expectedGrant.email,
        expectedGrant.perkId,
        expectedGrant.source,
        expectedGrant.note,
        expectedGrant.grantedAt,
        expectedGrant.revokedAt,
      )

    const readGrant = (): PerkGrantSnapshotRow | undefined =>
      perksSqlite
        .prepare(
          'SELECT id, email, perkId, source, note, grantedAt, revokedAt FROM perkGrants WHERE email = ?',
        )
        .get('donor@example.com') as PerkGrantSnapshotRow | undefined

    // 1a. Dev deletion leaves shared perks untouched.
    const devReg = await post('/api/auth/register', {
      email: 'donor@example.com',
      password: ACCOUNT_PASSWORD,
      displayName: 'Supporter Dev',
    })
    expect(devReg.status).toBe(200)
    const devAccount = (await devReg.json()) as {
      token: string
      userId: string
    }
    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(devAccount.userId)

    const devDel = await worker.fetch(
      new Request('https://api-dev.mercurypitch.com/api/auth/me', {
        method: 'DELETE',
        headers: {
          Origin: APP_ORIGIN,
          Authorization: `Bearer ${devAccount.token}`,
        },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(devDel.status).toBe(200)
    expect(readGrant()).toEqual(expectedGrant)

    // 1b. Unset PUBLIC_API_ORIGIN defaults safely to skipping shared perks purge regardless of PASSKEY_RP_ID.
    env = {
      ...env,
      PUBLIC_API_ORIGIN: '',
      PASSKEY_RP_ID: 'mercurypitch.com',
    }
    const unsetReg = await post('/api/auth/register', {
      email: 'donor@example.com',
      password: ACCOUNT_PASSWORD,
      displayName: 'Supporter Unset',
    })
    expect(unsetReg.status).toBe(200)
    const unsetAccount = (await unsetReg.json()) as {
      token: string
      userId: string
    }
    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(unsetAccount.userId)

    const unsetDel = await worker.fetch(
      new Request('http://localhost:8787/api/auth/me', {
        method: 'DELETE',
        headers: {
          Origin: APP_ORIGIN,
          Authorization: `Bearer ${unsetAccount.token}`,
        },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(unsetDel.status).toBe(200)
    expect(readGrant()).toEqual(expectedGrant)

    // 2. On production, a failed snapshot SELECT on PERKS_DB answers 503 before deleting either perkGrants or users.
    env = {
      ...env,
      PUBLIC_API_ORIGIN: 'https://api.mercurypitch.com',
      PASSKEY_RP_ID: 'mercurypitch.com',
    }
    const prodReg = await post('/api/auth/register', {
      email: 'donor@example.com',
      password: ACCOUNT_PASSWORD,
      displayName: 'Supporter Prod',
    })
    expect(prodReg.status).toBe(200)
    const prodAccount = (await prodReg.json()) as {
      token: string
      userId: string
    }
    sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(prodAccount.userId)

    const origPerksPrepare = env.PERKS_DB!.prepare.bind(env.PERKS_DB!)
    const selectFailSpy = vi
      .spyOn(env.PERKS_DB!, 'prepare')
      .mockImplementation((sql: string) => {
        if (sql.startsWith('DELETE FROM perkGrants')) {
          throw new Error('PERKS_DB snapshot purge failed')
        }
        return origPerksPrepare(sql)
      })
    const snapshotFailDel = await worker.fetch(
      new Request('https://api.mercurypitch.com/api/auth/me', {
        method: 'DELETE',
        headers: {
          Origin: APP_ORIGIN,
          Authorization: `Bearer ${prodAccount.token}`,
          'CF-Connecting-IP': '198.51.100.76',
        },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(snapshotFailDel.status).toBe(503)
    selectFailSpy.mockRestore()
    expect(readGrant()).toEqual(expectedGrant)

    // 3. Production withdrawal hold (409) restores every column losslessly.
    const now = new Date().toISOString()
    sqlite
      .prepare(
        `INSERT INTO withdrawals (id, userId, purchaseId, submittedAt, name, email,
           packLabel, purchasedAt, paidCredits, unusedCredits, bonusCredits,
           amountMinor, refundMinor, currency, refundStatus)
         VALUES ('wd-hold-1', ?, 'purchase-1', ?, 'Supporter Prod', 'donor@example.com',
           'Plus', ?, 100, 100, 0, 999, 999, 'eur', 'pending')`,
      )
      .run(prodAccount.userId, now, now)

    const heldDel = await worker.fetch(
      new Request('https://api.mercurypitch.com/api/auth/me', {
        method: 'DELETE',
        headers: {
          Origin: APP_ORIGIN,
          Authorization: `Bearer ${prodAccount.token}`,
          'CF-Connecting-IP': '198.51.100.77',
        },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(heldDel.status).toBe(409)
    expect(readGrant()).toEqual(expectedGrant)

    // 4. A D1 batch error during production deletion restores every column losslessly.
    sqlite.prepare("DELETE FROM withdrawals WHERE id = 'wd-hold-1'").run()
    const batchSpy = vi
      .spyOn(env.DB, 'batch')
      .mockRejectedValueOnce(new Error('D1 transient write error'))
    const failedDel = await worker.fetch(
      new Request('https://api.mercurypitch.com/api/auth/me', {
        method: 'DELETE',
        headers: {
          Origin: APP_ORIGIN,
          Authorization: `Bearer ${prodAccount.token}`,
          'CF-Connecting-IP': '198.51.100.78',
        },
      }),
      env,
      {} as ExecutionContext,
    )
    expect(failedDel.status).toBe(500)
    batchSpy.mockRestore()
    expect(readGrant()).toEqual(expectedGrant)

    // 5. Two concurrent production DELETE calls erase the account and never re-insert the grant.
    const makeProdDelete = (ip: string): Promise<Response> =>
      worker.fetch(
        new Request('https://api.mercurypitch.com/api/auth/me', {
          method: 'DELETE',
          headers: {
            Origin: APP_ORIGIN,
            Authorization: `Bearer ${prodAccount.token}`,
            'CF-Connecting-IP': ip,
          },
        }),
        env,
        {} as ExecutionContext,
      )
    const [delA, delB] = await Promise.all([
      makeProdDelete('198.51.100.79'),
      makeProdDelete('198.51.100.80'),
    ])
    expect([delA.status, delB.status]).toContain(200)
    expect(readGrant()).toBeUndefined()
  })
})
