// @vitest-environment node
//
// ── A deletion does not wait on another service forever ──────────────
//
// Deleting an account hands its grants back first: Sign in with Apple's
// refresh token to Apple, the Drive refresh token to Google. A deletion that
// a withdrawal holds mails the owner instead, before it answers 409. Each of
// these used to wait as long as the other side took, so a service that never
// answered held the deletion's answer with it. Each now has the deadline
// every outside call of a deletion has (deadline.ts): past it a grant counts
// as not revoked and the mail as not sent, and the deletion answers all the
// same. The RevenueCat step's call and mail are covered in
// account-erasure-revenuecat-integration.test.ts.
//
// Real SQLite with every migration, through the worker's own fetch. Apple,
// Google and the mail service are stubbed at the network edge, and the clock
// is fake, so the deadline passes without the test waiting for it.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { storeAppleRefreshToken } from '../src/apple-auth'
import type { Env } from '../src/auth'
import { OUTBOUND_DEADLINE_MS } from '../src/deadline'
import worker from '../src/index'
import { applyMigrations, justBefore, SqliteD1Database } from './sqlite-d1'

const APPLE_REVOKE = 'https://appleid.apple.com/auth/revoke'
const GOOGLE_REVOKE = 'https://oauth2.googleapis.com/revoke'
const RESEND = 'https://api.resend.com/emails'
const GOOGLE_CLIENT = 'erasure-revoke.apps.googleusercontent.com'

let sqlite: DatabaseSync
let d1: SqliteD1Database
let env: Env
let appleSigningKey: string

function request(path: string, init?: RequestInit): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, init),
    env,
    {} as ExecutionContext,
  )
}

function urlOf(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input
  return input instanceof URL ? input.href : input.url
}

/** An endpoint that never answers: its call settles only when the deadline
 *  aborts it. Resolves `reached` once the call is made. */
function neverAnswers(endpoint: string): Promise<void> {
  return new Promise((reached) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlOf(input)
        if (url !== endpoint) throw new Error(`unexpected fetch: ${url}`)
        reached()
        return new Promise<never>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'))
          })
        })
      }),
    )
  })
}

async function signUp(
  email: string,
): Promise<{ token: string; userId: string }> {
  const response = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password: 'Revoked123pass',
      displayName: 'Revoked',
    }),
  })
  expect(response.status).toBe(200)
  return (await response.json()) as { token: string; userId: string }
}

/** Connect Drive the way the app does, Google stubbed: start, callback,
 *  finish. Leaves a sealed refresh token on the account. */
async function connectDrive(token: string): Promise<void> {
  const started = await request('/api/auth/drive/start', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ returnTo: 'http://localhost:3000/' }),
  })
  expect(started.status).toBe(200)
  const { url } = (await started.json()) as { url: string }
  const state = new URL(url).searchParams.get('state') ?? ''

  vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
    const href = urlOf(input)
    if (href.includes('oauth2.googleapis.com/token')) {
      return Response.json({
        id_token: 'stub-id-token',
        access_token: 'stub-access',
        refresh_token: 'stub-refresh-token',
        scope: 'https://www.googleapis.com/auth/drive.file',
      })
    }
    if (href.includes('oauth2/v3/tokeninfo')) {
      return Response.json({
        aud: GOOGLE_CLIENT,
        sub: 'google-sub',
        email: 'drive@example.test',
      })
    }
    throw new Error(`unexpected fetch: ${href}`)
  })
  const callback = await request(
    `/api/auth/google/callback?code=auth-code&state=${encodeURIComponent(state)}`,
  )
  vi.unstubAllGlobals()
  expect(callback.status).toBe(302)
  const hash = new URL(callback.headers.get('Location') ?? '').hash.replace(
    /^#/,
    '',
  )
  const pending = new URLSearchParams(hash).get('gdrive_pending') ?? ''

  const finished = await request('/api/auth/drive/finish', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pending }),
  })
  expect(finished.status).toBe(200)
}

function count(sql: string, ...values: string[]): number {
  return Number((sqlite.prepare(sql).get(...values) as { n: number }).n)
}

/** A credit-pack withdrawal whose refund has not gone through yet: what
 *  holds a deletion (withdrawal-hold.ts). */
function oweARefund(userId: string): void {
  const now = new Date().toISOString()
  sqlite
    .prepare(
      `INSERT INTO withdrawals (id, userId, purchaseId, submittedAt, name, email,
         packLabel, purchasedAt, paidCredits, unusedCredits, bonusCredits,
         amountMinor, refundMinor, currency, refundStatus)
       VALUES ('wd-owed', ?, 'purchase-owed', ?, 'Held Singer', 'held@example.test',
         'Plus', ?, 100, 100, 0, 999, 999, 'eur', 'pending')`,
    )
    .run(userId, now, now)
}

/** The mail service, from here on: the sign-up's own mail is not wanted. */
function withMail(): void {
  env = {
    ...env,
    RESEND_API_KEY: 're_deletion_deadline',
    BILLING_ALERT_EMAIL: 'owner-alerts@example.test',
  }
}

/** Delete the account with the clock stopped, wait for the call to go out,
 *  then let the deadline pass. */
async function deleteWhileItHangs(
  token: string,
  reached: Promise<void>,
): Promise<Response> {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const answer = request('/api/auth/me', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
  await reached
  await vi.advanceTimersByTimeAsync(OUTBOUND_DEADLINE_MS)
  return answer
}

beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair
  const pkcs8 = (await crypto.subtle.exportKey(
    'pkcs8',
    pair.privateKey,
  )) as ArrayBuffer
  appleSigningKey = `-----BEGIN PRIVATE KEY-----\n${Buffer.from(pkcs8).toString('base64')}\n-----END PRIVATE KEY-----\n`
})

beforeEach(() => {
  for (const level of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, level).mockImplementation(() => {})
  }
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  d1 = new SqliteD1Database(sqlite)
  env = {
    DB: d1 as unknown as D1Database,
    PERKS_DB: new SqliteD1Database(
      new DatabaseSync(':memory:'),
    ) as unknown as D1Database,
    JWT_SECRET: 'erasure-revoke-deadline-secret',
    ALLOWED_ORIGINS: 'http://localhost',
    GOOGLE_CLIENT_ID: GOOGLE_CLIENT,
    GOOGLE_CLIENT_SECRET: 'stub-google-secret',
    APPLE_SIGNIN_PRIVATE_KEY: appleSigningKey,
    APPLE_SIGNIN_KEY_ID: 'KEY1234567',
    APPLE_TEAM_ID: 'TEAM123456',
  }
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('deleting an account', () => {
  it('completes when Apple never answers the revoke', async () => {
    const singer = await signUp('apple-revoke@example.test')
    await storeAppleRefreshToken(
      env,
      singer.userId,
      'com.example.signin',
      'apple-refresh-token',
    )
    const reached = neverAnswers(APPLE_REVOKE)

    const response = await deleteWhileItHangs(singer.token, reached)

    expect(response.status).toBe(200)
    expect(
      count('SELECT COUNT(*) AS n FROM users WHERE id = ?', singer.userId),
    ).toBe(0)
  })

  it('completes when Google never answers the Drive revoke', async () => {
    const singer = await signUp('drive-revoke@example.test')
    await connectDrive(singer.token)
    expect(
      count(
        'SELECT COUNT(*) AS n FROM googleDriveTokens WHERE userId = ?',
        singer.userId,
      ),
    ).toBe(1)
    const reached = neverAnswers(GOOGLE_REVOKE)

    const response = await deleteWhileItHangs(singer.token, reached)

    expect(response.status).toBe(200)
    expect(
      count('SELECT COUNT(*) AS n FROM users WHERE id = ?', singer.userId),
    ).toBe(0)
    expect(
      count(
        'SELECT COUNT(*) AS n FROM googleDriveTokens WHERE userId = ?',
        singer.userId,
      ),
    ).toBe(0)
  })

  it('a held deletion answers 409 once the deadline passes when the owner mail never goes out', async () => {
    const singer = await signUp('held@example.test')
    oweARefund(singer.userId)
    withMail()
    const reached = neverAnswers(RESEND)

    const response = await deleteWhileItHangs(singer.token, reached)

    expect(response.status).toBe(409)
    expect(
      count('SELECT COUNT(*) AS n FROM users WHERE id = ?', singer.userId),
    ).toBe(1)
  })

  it('a deletion refused late answers 409 once the deadline passes when the owner mail never goes out', async () => {
    const singer = await signUp('refused-late@example.test')
    withMail()
    justBefore(d1, /DELETE FROM users WHERE/, async () => {
      oweARefund(singer.userId)
    })
    const reached = neverAnswers(RESEND)

    const response = await deleteWhileItHangs(singer.token, reached)

    expect(response.status).toBe(409)
    expect(
      count('SELECT COUNT(*) AS n FROM users WHERE id = ?', singer.userId),
    ).toBe(1)
  })
})
