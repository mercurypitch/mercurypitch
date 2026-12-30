// ============================================================
// phone-answers: the refusals a phone's calls can meet, staged
// ============================================================
//
// One entry for each place in the worker that builds such an answer: what has
// to stand in the database, and who then asks. Every entry drives the worker
// over HTTP, on the real migrations, and hands back what came.
//
// What the answers say is held by the tests that read this and not here, so
// the stage stays as it is when something is added beside an answer. The
// clock stands still: the seconds a full bucket still has to run are the
// same on every run, and stand in the sentence the singer reads.

import { DatabaseSync } from 'node:sqlite'
import { vi } from 'vitest'
import type { Env } from '../src/auth'
import { MAX_BLOCKS } from '../src/blocks'
import worker from '../src/index'
import { totpCode } from '../src/totp'
import { applyMigrations, heldUntil, justBefore, SqliteD1Database, } from './sqlite-d1'

/** The address every request comes from (one kept for documentation). */
const ADDRESS = '203.0.113.9'
const PASSWORD = 'Staged123pass'
const DEVICE = '3f1b9c22-7a44-4f0e-9a1e-2c6d8b5e4a10'

export interface World {
  sqlite: DatabaseSync
  db: SqliteD1Database
  env: Env
}

interface Account {
  token: string
  userId: string
}

/**
 * The worker on an empty database, set up as a laptop runs it. The clock
 * stands still, no other host can be asked, and the worker's own notes on
 * what it refused stay out of the test's output.
 */
export function openWorld(): World {
  vi.useFakeTimers({
    toFake: ['Date'],
    now: new Date('2026-03-04T05:06:07.000Z'),
  })
  vi.stubGlobal('fetch', async () => {
    throw new Error('no other host is asked in these tests')
  })
  for (const method of ['log', 'warn', 'error'] as const) {
    vi.spyOn(console, method).mockImplementation(() => undefined)
  }
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  const db = new SqliteD1Database(sqlite)
  const env: Env = {
    DB: db as unknown as D1Database,
    JWT_SECRET: 'phone-answers-secret',
    TOTP_KEK: 'phone-answers-kek',
    ALLOWED_ORIGINS: 'http://localhost',
    ADMIN_KEY: 'phone-answers-admin',
  }
  return { sqlite, db, env }
}

export function closeWorld({ sqlite }: World): void {
  sqlite.close()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

interface Asked {
  token?: string
  body?: unknown
  origin?: string
}

function ask(
  env: Env,
  method: string,
  path: string,
  { token, body, origin }: Asked = {},
): Promise<Response> {
  const headers = new Headers({ 'CF-Connecting-IP': ADDRESS })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (token !== undefined) headers.set('Authorization', `Bearer ${token}`)
  if (origin !== undefined) headers.set('Origin', origin)
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
    {} as ExecutionContext,
  )
}

/** What a step on the way answers, which has to be a yes. */
async function granted<T>(response: Response): Promise<T> {
  const text = await response.text()
  if (!response.ok) throw new Error(`staging failed: ${text}`)
  return JSON.parse(text) as T
}

async function register(world: World, name: string): Promise<Account> {
  const response = await ask(world.env, 'POST', '/api/auth/register', {
    body: {
      email: `${name}@example.com`,
      password: PASSWORD,
      displayName: 'Staged Singer',
    },
  })
  return granted<Account>(response)
}

/** This device's own account, before anybody signs in. */
async function anonymous(world: World): Promise<Account> {
  const response = await ask(world.env, 'POST', '/api/auth/anonymous', {
    body: { deviceId: DEVICE, deviceSecret: 'staged-device-secret-0123456789' },
  })
  return granted<Account>(response)
}

/** A bucket past its cap, its window opened `openedAgo` seconds ago. */
function spend(
  world: World,
  subject: string,
  endpoint: string,
  openedAgo: number,
): void {
  world.sqlite
    .prepare(
      `INSERT OR REPLACE INTO auth_ratelimit (ip, endpoint, count, windowStart)
       VALUES (?, ?, 1000, ?)`,
    )
    .run(subject, endpoint, Date.now() - openedAgo * 1000)
}

function login(world: World, name: string): Promise<Response> {
  return ask(world.env, 'POST', '/api/auth/login', {
    body: { email: `${name}@example.com`, password: PASSWORD },
  })
}

/** An account with a second factor on, asked for it as it signs in. */
async function owingSecondFactor(
  world: World,
): Promise<{ userId: string; ceremony: string; recoveryCodes: string[] }> {
  const { token, userId } = await register(world, 'both')
  world.sqlite
    .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
    .run(userId)
  const { secret } = await granted<{ secret: string }>(
    await ask(world.env, 'POST', '/api/auth/2fa/setup', { token, body: {} }),
  )
  const step = Math.floor(Date.now() / 1000 / 30)
  const { recoveryCodes } = await granted<{ recoveryCodes: string[] }>(
    await ask(world.env, 'POST', '/api/auth/2fa/enable', {
      token,
      body: { code: await totpCode(secret, step) },
    }),
  )
  const { ceremony } = await granted<{ ceremony: string }>(
    await login(world, 'both'),
  )
  return { userId, ceremony, recoveryCodes }
}

/** Ask as an account that is erased between the check of its token and the
 *  read of its row, the one moment the row can be missing. */
async function erasedMeanwhile(
  world: World,
  method: string,
  path: string,
): Promise<Response> {
  const { token, userId } = await register(world, 'erased')
  const { d1, arrived } = heldUntil(
    world.db,
    /^SELECT \* FROM users WHERE id/,
    /^DELETE FROM users/,
  )
  const answer = ask({ ...world.env, DB: d1 }, method, path, { token })
  await arrived
  world.sqlite.exec('PRAGMA foreign_keys = OFF')
  await d1.prepare('DELETE FROM users WHERE id = ?').bind(userId).run()
  return answer
}

/** A canceled credit pack that still owes its buyer a refund or its mail. */
function oweWithdrawal(
  world: World,
  userId: string,
  owed: 'refund' | 'mail',
): void {
  const now = new Date().toISOString()
  world.sqlite
    .prepare(
      `INSERT INTO withdrawals
         (id, userId, purchaseId, submittedAt, name, email, packLabel,
          purchasedAt, paidCredits, unusedCredits, bonusCredits, amountMinor,
          refundMinor, currency, refundStatus, mailStatus)
       VALUES ('w1', ?, 'p1', ?, 'Staged Singer', 'staged@example.com',
               '10 credits', ?, 10, 10, 0, 500, 500, 'eur', ?, ?)`,
    )
    .run(
      userId,
      now,
      now,
      owed === 'refund' ? 'pending' : 'none',
      owed === 'refund' ? 'sent' : null,
    )
}

function deleteMe(world: World, token: string): Promise<Response> {
  return ask(world.env, 'DELETE', '/api/auth/me', { token })
}

/** A testing account whose time is up, or that was taken back. */
async function endedTestAccount(
  world: World,
  ended: 'expired' | 'revoked',
): Promise<Response> {
  const { token, userId } = await register(world, 'tester')
  const past = '2020-01-01T00:00:00.000Z'
  const later = '2999-01-01T00:00:00.000Z'
  world.sqlite
    .prepare('UPDATE users SET email = ? WHERE id = ?')
    .run('tester@testing.mercurypitch.com', userId)
  world.sqlite
    .prepare(
      `INSERT INTO managedTestAccounts
         (userId, campaignId, testerId, createdAt, updatedAt, expiresAt, revokedAt)
       VALUES (?, 'staged', 'one', ?, ?, ?, ?)`,
    )
    .run(
      userId,
      past,
      past,
      ended === 'expired' ? past : later,
      ended === 'revoked' ? past : null,
    )
  return ask(world.env, 'GET', '/api/auth/me', { token })
}

/** What the one call out of the worker is answered: no other host is asked. */
function theOtherHostSays(response: () => Response): void {
  vi.stubGlobal('fetch', async () => response())
}

const signedOut =
  (method: string, path: string, body?: unknown) =>
  (world: World): Promise<Response> =>
    ask(world.env, method, path, { token: 'not.a.token', body })

/** Every answer, by who asks and what stands in the way. */
export const STAGED = {
  // ── Asked too often ────────────────────────────────────────────────
  'a sign-in code asked for too often': (world: World) => {
    spend(world, ADDRESS, 'email-code/request', 123)
    return ask(world.env, 'POST', '/api/auth/email-code/request', {
      body: { email: 'often@example.com' },
    })
  },
  'a sign-in code typed too often': (world: World) => {
    spend(world, ADDRESS, 'email-code/verify', 1)
    return ask(world.env, 'POST', '/api/auth/email-code/verify', {
      body: { ceremony: 'x', code: '123456' },
    })
  },
  'a password typed too often from one address': (world: World) => {
    spend(world, ADDRESS, 'login', 100)
    return login(world, 'often')
  },
  'a password typed too often for one account': (world: World) => {
    spend(world, 'email:often@example.com', 'login-email', 300)
    return login(world, 'often')
  },
  'Google signed in with too often': (world: World) => {
    spend(world, ADDRESS, 'google', 11)
    return ask(world.env, 'POST', '/api/auth/google', {
      body: { idToken: 'x' },
    })
  },
  'Apple signed in with too often': (world: World) => {
    spend(world, ADDRESS, 'apple', 12)
    return ask(world.env, 'POST', '/api/auth/apple', {
      body: { identityToken: 'x' },
    })
  },
  'a second factor typed too often': async (world: World) => {
    const { userId, ceremony } = await owingSecondFactor(world)
    spend(world, `2fa:${userId}`, '2fa', 200)
    return ask(world.env, 'POST', '/api/auth/2fa/verify', {
      body: { ceremony, code: '000000' },
    })
  },
  'a device made an account too often today': (world: World) => {
    spend(world, ADDRESS, 'anonymous-day', 400)
    return ask(world.env, 'POST', '/api/auth/anonymous', {
      body: { deviceId: DEVICE },
    })
  },
  'a confirm link asked for too often from one address': (world: World) => {
    spend(world, ADDRESS, 'resend-verification', 13)
    return ask(world.env, 'POST', '/api/auth/resend-verification')
  },
  'a confirm link asked for too often for one account': async (
    world: World,
  ) => {
    world.env.RESEND_API_KEY = 'staged-key'
    const { token } = await register(world, 'often')
    spend(world, 'often@example.com', 'resend-email', 600)
    return ask(world.env, 'POST', '/api/auth/resend-verification', { token })
  },
  'the devices asked for too often': (world: World) => {
    spend(world, ADDRESS, 'sessions', 14)
    return ask(world.env, 'GET', '/api/auth/sessions')
  },
  'a device signed out too often': (world: World) => {
    spend(world, ADDRESS, 'sessions', 15)
    return ask(world.env, 'DELETE', '/api/auth/sessions/some-device')
  },
  'an account deleted too often': (world: World) => {
    spend(world, ADDRESS, 'delete-account', 16)
    return ask(world.env, 'DELETE', '/api/auth/me')
  },
  'product updates turned on or off too often': async (world: World) => {
    const { token } = await register(world, 'often')
    spend(world, ADDRESS, 'newsletter-preference', 17)
    return ask(world.env, 'POST', '/api/newsletter/preference', {
      token,
      body: { optIn: true },
    })
  },
  // The mail's and the website's, from the same builder.
  'a confirm link opened too often': (world: World) => {
    spend(world, ADDRESS, 'verify-email', 18)
    return ask(world.env, 'GET', '/api/auth/verify-email?token=x')
  },
  'a reset link checked too often': (world: World) => {
    spend(world, ADDRESS, 'reset-password', 19)
    return ask(world.env, 'GET', '/api/auth/reset-password?token=x')
  },
  'an unsubscribe link opened too often': (world: World) => {
    world.env.NEWSLETTER_LINK_SECRET = 'staged-link-secret'
    spend(world, ADDRESS, 'newsletter-unsubscribe', 20)
    return ask(world.env, 'GET', '/api/newsletter/unsubscribe?t=x')
  },

  // ── Signing in ─────────────────────────────────────────────────────
  'a sign-in code for something that is no address': (world: World) =>
    ask(world.env, 'POST', '/api/auth/email-code/request', {
      body: { email: 'nobody' },
    }),
  'a sign-in code for a reserved address': (world: World) =>
    ask(world.env, 'POST', '/api/auth/email-code/request', {
      body: { email: 'somebody@testing.mercurypitch.com' },
    }),
  'a sign-in code asked for without the CAPTCHA': (world: World) => {
    world.env.TURNSTILE_SECRET = 'staged-turnstile'
    return ask(world.env, 'POST', '/api/auth/email-code/request', {
      body: { email: 'human@example.com' },
    })
  },
  'a CAPTCHA refused on a phone': (world: World) => {
    world.env.TURNSTILE_SECRET = 'staged-turnstile'
    world.env.ALLOWED_ORIGINS = 'http://localhost,capacitor://localhost'
    theOtherHostSays(() =>
      Response.json({ success: false, hostname: 'localhost' }),
    )
    return ask(world.env, 'POST', '/api/auth/login', {
      origin: 'capacitor://localhost',
      body: {
        email: 'human@example.com',
        password: PASSWORD,
        cfTurnstileToken: 'refused',
      },
    })
  },
  'a sign-in code nobody asked for': (world: World) =>
    ask(world.env, 'POST', '/api/auth/email-code/verify', {
      body: { ceremony: 'not.a.token', code: '123456' },
    }),
  'a sign-in code past its time': async (world: World) => {
    await register(world, 'late')
    const { ceremony } = await granted<{ ceremony: string }>(
      await ask(world.env, 'POST', '/api/auth/email-code/request', {
        body: { email: 'late@example.com' },
      }),
    )
    world.sqlite.exec(
      `UPDATE loginCodes SET expiresAt = '2020-01-01T00:00:00.000Z'`,
    )
    return ask(world.env, 'POST', '/api/auth/email-code/verify', {
      body: { ceremony, code: '123456' },
    })
  },
  'a wrong password': async (world: World) => {
    await register(world, 'wrong')
    return ask(world.env, 'POST', '/api/auth/login', {
      body: { email: 'wrong@example.com', password: 'Another123pass' },
    })
  },
  'Google where it is not set up': (world: World) =>
    ask(world.env, 'POST', '/api/auth/google', { body: { idToken: 'x' } }),
  'Google with a token that is not its own': (world: World) => {
    world.env.GOOGLE_CLIENT_ID = 'staged-client'
    theOtherHostSays(() => new Response('', { status: 400 }))
    return ask(world.env, 'POST', '/api/auth/google', {
      body: { idToken: 'not-a-token' },
    })
  },
  'Apple where it is not set up': (world: World) =>
    ask(world.env, 'POST', '/api/auth/apple', { body: { identityToken: 'x' } }),
  'a device that belongs to an account': async (world: World) => {
    const { userId } = await register(world, 'held')
    return ask(world.env, 'POST', '/api/auth/anonymous', {
      body: { deviceId: userId },
    })
  },
  'a device that cannot prove itself': async (world: World) => {
    await anonymous(world)
    return ask(world.env, 'POST', '/api/auth/anonymous', {
      body: { deviceId: DEVICE, deviceSecret: 'another-secret-0123456789abc' },
    })
  },

  // ── The second factor ──────────────────────────────────────────────
  'a second factor where there is none to be had': (world: World) => {
    world.env.TOTP_KEK = undefined
    return ask(world.env, 'POST', '/api/auth/2fa/verify', {
      body: { ceremony: 'x', code: '000000' },
    })
  },
  'a second factor for a sign-in that ran out': (world: World) =>
    ask(world.env, 'POST', '/api/auth/2fa/verify', {
      body: { ceremony: 'not.a.token', code: '000000' },
    }),
  'a wrong second factor': async (world: World) => {
    const { ceremony } = await owingSecondFactor(world)
    return ask(world.env, 'POST', '/api/auth/2fa/verify', {
      body: { ceremony, code: 'no-such-code' },
    })
  },
  'a second factor of an account erased meanwhile': async (world: World) => {
    const { userId, ceremony, recoveryCodes } = await owingSecondFactor(world)
    world.sqlite.exec('PRAGMA foreign_keys = OFF')
    world.sqlite.prepare('DELETE FROM users WHERE id = ?').run(userId)
    return ask(world.env, 'POST', '/api/auth/2fa/verify', {
      body: { ceremony, code: recoveryCodes[0] },
    })
  },

  // ── Nobody signed in ───────────────────────────────────────────────
  'the account of nobody': signedOut('GET', '/api/auth/me'),
  'the deletion of nobody': signedOut('DELETE', '/api/auth/me'),
  'a session renewed by nobody': signedOut('POST', '/api/auth/refresh'),
  'a sign-out of nobody': signedOut('POST', '/api/auth/logout'),
  'the devices of nobody': signedOut('GET', '/api/auth/sessions'),
  'a device signed out by nobody': signedOut('DELETE', '/api/auth/sessions/x'),
  'a confirm link asked for by nobody': signedOut(
    'POST',
    '/api/auth/resend-verification',
  ),
  'the second factor of nobody': signedOut('GET', '/api/auth/2fa/status'),
  'product updates for nobody': signedOut(
    'POST',
    '/api/newsletter/preference',
    {
      optIn: true,
    },
  ),
  'the blocked singers of nobody': signedOut('GET', '/api/blocks'),
  'a singer blocked by nobody': signedOut('POST', '/api/blocks', {
    userId: DEVICE,
  }),
  'a block lifted by nobody': signedOut('DELETE', `/api/blocks/${DEVICE}`),
  'a singer reported by nobody': signedOut('POST', '/api/reports', {}),
  'a session too old to renew': async (world: World) => {
    const { token } = await register(world, 'old')
    world.sqlite.exec(
      `UPDATE authSessions SET createdAt = '2020-01-01T00:00:00.000Z'`,
    )
    return ask(world.env, 'POST', '/api/auth/refresh', { token })
  },
  'a session of an account erased meanwhile': (world: World) =>
    erasedMeanwhile(world, 'POST', '/api/auth/refresh'),

  // ── The account ────────────────────────────────────────────────────
  'an account erased while it is read': (world: World) =>
    erasedMeanwhile(world, 'GET', '/api/auth/me'),
  'a confirm link for an account erased meanwhile': (world: World) =>
    erasedMeanwhile(world, 'POST', '/api/auth/resend-verification'),
  'a confirm link for an account with no address': async (world: World) => {
    const { token } = await anonymous(world)
    return ask(world.env, 'POST', '/api/auth/resend-verification', { token })
  },
  'a confirm link where no mail is sent': async (world: World) => {
    const { token } = await register(world, 'unsent')
    return ask(world.env, 'POST', '/api/auth/resend-verification', { token })
  },
  'a device that is not on the list': async (world: World) => {
    const { token } = await register(world, 'devices')
    return ask(world.env, 'DELETE', '/api/auth/sessions/no-such-device', {
      token,
    })
  },
  'a suspended account': async (world: World) => {
    const { token, userId } = await register(world, 'suspended')
    world.sqlite
      .prepare('UPDATE users SET suspendedAt = ? WHERE id = ?')
      .run('2026-01-01T00:00:00.000Z', userId)
    return ask(world.env, 'GET', '/api/auth/me', { token })
  },
  'a testing account whose time is up': (world: World) =>
    endedTestAccount(world, 'expired'),
  'a testing account taken back': (world: World) =>
    endedTestAccount(world, 'revoked'),
  'a name that is refused': (world: World) =>
    ask(world.env, 'POST', '/api/auth/register', {
      body: {
        email: 'named@example.com',
        password: PASSWORD,
        displayName: 'sh1t singer',
      },
    }),

  // ── Deleting the account ───────────────────────────────────────────
  'a deletion while a refund is owed': async (world: World) => {
    const { token, userId } = await register(world, 'owed')
    oweWithdrawal(world, userId, 'refund')
    return deleteMe(world, token)
  },
  'a deletion while a mail is owed': async (world: World) => {
    const { token, userId } = await register(world, 'owed')
    oweWithdrawal(world, userId, 'mail')
    return deleteMe(world, token)
  },
  'a deletion a refund overtakes': async (world: World) => {
    const { token, userId } = await register(world, 'owed')
    justBefore(world.db, /^DELETE FROM users WHERE/, async () => {
      oweWithdrawal(world, userId, 'refund')
    })
    return deleteMe(world, token)
  },
  'a deletion when what is owed cannot be read': async (world: World) => {
    const { token } = await register(world, 'unread')
    world.sqlite.exec('DROP TABLE withdrawals')
    return deleteMe(world, token)
  },
  'a deletion when the shared gifts cannot be reached': async (
    world: World,
  ) => {
    world.env.PUBLIC_API_ORIGIN = 'https://api.mercurypitch.com'
    const { token, userId } = await register(world, 'gifted')
    world.sqlite
      .prepare('UPDATE users SET emailVerified = 1 WHERE id = ?')
      .run(userId)
    return deleteMe(world, token)
  },
  'a deletion overtaken, and what is owed cannot be read': async (
    world: World,
  ) => {
    const { token, userId } = await register(world, 'unread')
    justBefore(world.db, /^DELETE FROM users WHERE/, async () => {
      oweWithdrawal(world, userId, 'refund')
      const prepare = world.db.prepare.bind(world.db)
      world.db.prepare = (sql: string) => {
        if (/FROM withdrawals/.test(sql)) throw new Error('unreadable')
        return prepare(sql)
      }
    })
    return deleteMe(world, token)
  },

  // ── Blocking and reporting ─────────────────────────────────────────
  'a singer blocked without an account': async (world: World) => {
    const { token } = await anonymous(world)
    return ask(world.env, 'POST', '/api/blocks', {
      token,
      body: { userId: DEVICE },
    })
  },
  'oneself blocked': async (world: World) => {
    const { token, userId } = await register(world, 'self')
    return ask(world.env, 'POST', '/api/blocks', { token, body: { userId } })
  },
  'a singer blocked who is gone': async (world: World) => {
    const { token } = await register(world, 'blocker')
    return ask(world.env, 'POST', '/api/blocks', {
      token,
      body: { userId: DEVICE },
    })
  },
  'one singer blocked too many': async (world: World) => {
    const { token, userId } = await register(world, 'blocker')
    const other = await anonymous(world)
    world.sqlite.exec('PRAGMA foreign_keys = OFF')
    world.sqlite
      .prepare(
        `WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ?)
         INSERT INTO userBlocks (blockerId, blockedId, createdAt)
         SELECT ?, 'blocked-' || i, '2026-01-01T00:00:00.000Z' FROM n`,
      )
      .run(MAX_BLOCKS, userId)
    return ask(world.env, 'POST', '/api/blocks', {
      token,
      body: { userId: other.userId },
    })
  },
  'a singer reported without an account': async (world: World) => {
    const { token } = await anonymous(world)
    return ask(world.env, 'POST', '/api/reports', { token, body: {} })
  },
  'a singer reported who is gone': async (world: World) => {
    const { token } = await register(world, 'reporter')
    return ask(world.env, 'POST', '/api/reports', {
      token,
      body: { targetKind: 'user', targetId: DEVICE, reason: 'spam' },
    })
  },
  'oneself reported': async (world: World) => {
    const { token, userId } = await register(world, 'reporter')
    return ask(world.env, 'POST', '/api/reports', {
      token,
      body: { targetKind: 'user', targetId: userId, reason: 'spam' },
    })
  },
} satisfies Record<string, (world: World) => Promise<Response>>

export type StagedAnswer = keyof typeof STAGED

export const STAGED_ANSWERS = Object.keys(STAGED) as StagedAnswer[]

/**
 * Two refusals of the data routes, which are to stay as they are, field for
 * field: an app that is out already draws the whole body of such an answer
 * in the line it shows, so a field beside the sentence would be read there.
 */
export const DATA_ROUTES = {
  'a name the word filter refuses': async (world: World) => {
    const { token, userId } = await register(world, 'named')
    return ask(world.env, 'PATCH', `/api/userProfiles/${userId}`, {
      token,
      body: { displayName: 'sh1t singer' },
    })
  },
  'a name saved too often': async (world: World) => {
    const { token, userId } = await register(world, 'busy')
    spend(world, `user:${userId}`, 'crud-write', 10)
    return ask(world.env, 'PATCH', `/api/userProfiles/${userId}`, {
      token,
      body: { displayName: 'Another Singer' },
    })
  },
}
