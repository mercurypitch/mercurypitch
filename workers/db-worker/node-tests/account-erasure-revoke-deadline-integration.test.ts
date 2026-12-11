// @vitest-environment node
//
// ── A deletion does not wait on Apple or Google forever ──────────────
//
// Deleting an account hands its grants back first: Sign in with Apple's
// refresh token to Apple, the Drive refresh token to Google. Both are best
// effort, and both used to wait as long as the other side took, so a revoke
// endpoint that never answered held the deletion's answer with it. Each now
// has the deadline every outside call of a deletion has (deadline.ts); past
// it the grant counts as not revoked, and the account is erased all the same.
//
// Real SQLite with every migration, through the worker's own fetch. Apple
// and Google are stubbed at the network edge, and the clock is fake, so the
// deadline passes without the test waiting for it.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { storeAppleRefreshToken } from '../src/apple-auth'
import type { Env } from '../src/auth'
import { OUTBOUND_DEADLINE_MS } from '../src/deadline'
import worker from '../src/index'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const APPLE_REVOKE = 'https://appleid.apple.com/auth/revoke'
const GOOGLE_REVOKE = 'https://oauth2.googleapis.com/revoke'
const GOOGLE_CLIENT = 'erasure-revoke.apps.googleusercontent.com'

let sqlite: DatabaseSync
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

/** A revoke endpoint that never answers: its call settles only when the
 *  deadline aborts it. Resolves `reached` once the call is made. */
function revokeNeverAnswers(endpoint: string): Promise<void> {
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

/** Delete the account with the clock stopped, wait for the revoke to go out,
 *  then let the deadline pass. */
async function deleteWhileRevokeHangs(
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
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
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
    const reached = revokeNeverAnswers(APPLE_REVOKE)

    const response = await deleteWhileRevokeHangs(singer.token, reached)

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
    const reached = revokeNeverAnswers(GOOGLE_REVOKE)

    const response = await deleteWhileRevokeHangs(singer.token, reached)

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
})
