// @vitest-environment node
//
// ── The confirm link: the account's owner, and everybody else ────────
//
// The page behind the mailed link has one button. It hands the link to the
// app, unused, and the app finishes: with the session it holds for that
// account, or after its owner signed in to it, with the password or with a
// mailed code. A password shown once keeps the password and every device. A
// mailed code starts the account afresh, as it does everywhere else: one way
// in, for whoever reads the inbox.
//
// Driven through the worker's own HTTP surface against real SQLite.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import { mintEmailVerification } from '../src/auth'
import worker from '../src/index'
import { applyMigrations, justBefore, SqliteD1Database } from './sqlite-d1'

const APP = 'http://localhost'
const API = 'https://api.test'
const ADDRESS = 'singer@example.com'
const PASSWORD = 'FirstChoice123'
const NEW_PASSWORD = 'SecondChoice456'

let sqlite: DatabaseSync
let database: SqliteD1Database
let env: Env
let logged: string[]
let waiting: Promise<unknown>[]

interface Account {
  token: string
  userId: string
}

function call(
  path: string,
  init: RequestInit & { token?: string } = {},
): Promise<Response> {
  const headers = new Headers(init.headers)
  if (!headers.has('Origin')) headers.set('Origin', APP)
  if (init.token !== undefined) {
    headers.set('Authorization', `Bearer ${init.token}`)
  }
  return worker.fetch(
    new Request(`${API}${path}`, { ...init, headers, redirect: 'manual' }),
    env,
    {
      waitUntil: (work: Promise<unknown>) => waiting.push(work),
    } as unknown as ExecutionContext,
  )
}

function post(path: string, body: unknown, token?: string): Promise<Response> {
  return call(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    token,
  })
}

async function register(email = ADDRESS): Promise<Account> {
  const made = await post('/api/auth/register', { email, password: PASSWORD })
  expect(made.status).toBe(200)
  return (await made.json()) as Account
}

async function mailedLink(userId: string, email = ADDRESS): Promise<string> {
  const { token } = await mintEmailVerification(env.DB, userId, email, 60_000)
  return token
}

/** The button on the confirm page: a plain form, from the worker's own page. */
async function pressConfirm(link: string): Promise<string> {
  const page = await call(
    `/api/auth/verify-email?token=${link}&returnTo=${encodeURIComponent(APP)}`,
  )
  expect(page.status).toBe(200)
  const pressed = await call('/api/auth/verify-email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Origin: API,
    },
    body: new URLSearchParams({ token: link, returnTo: APP }).toString(),
  })
  expect(pressed.status).toBe(303)
  return pressed.headers.get('Location') ?? ''
}

/** What the app does with the link it was handed. */
function finishInApp(link: string, token?: string): Promise<Response> {
  return post('/api/auth/verify-email', { token: link }, token)
}

function signIn(password: string, email = ADDRESS): Promise<Response> {
  return post('/api/auth/login', { email, password })
}

async function typeCode(email = ADDRESS): Promise<Account> {
  const asked = await post('/api/auth/email-code/request', { email })
  const { ceremony } = (await asked.json()) as { ceremony: string }
  await Promise.all(waiting)
  const code = logged
    .map((line) => /sign-in code \([^)]*\): (\d{6})/.exec(line)?.[1])
    .filter((found) => found !== undefined)
    .at(-1)
  const typed = await post('/api/auth/email-code/verify', { ceremony, code })
  expect(typed.status).toBe(200)
  return (await typed.json()) as Account
}

async function chooseNewPassword(email = ADDRESS): Promise<void> {
  await post('/api/auth/forgot-password', { email })
  await Promise.all(waiting)
  const token = logged
    .map((line) => /reset link.*token=([^&\s]+)/.exec(line)?.[1])
    .filter((found) => found !== undefined)
    .at(-1)
  const reset = await post('/api/auth/reset-password', {
    token: decodeURIComponent(token ?? ''),
    password: NEW_PASSWORD,
  })
  expect(reset.status).toBe(200)
}

async function signedIn(token: string): Promise<boolean> {
  return (await call('/api/auth/me', { token })).status === 200
}

function isConfirmed(userId: string): boolean {
  const row = sqlite
    .prepare('SELECT emailVerified FROM users WHERE id = ?')
    .get(userId) as { emailVerified: number }
  return row.emailVerified === 1
}

function rows(table: string, userId: string): number {
  const { n } = sqlite
    .prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE userId = ?`)
    .get(userId) as { n: number }
  return n
}

beforeEach(() => {
  logged = []
  waiting = []
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    logged.push(args.map(String).join(' '))
  })
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  database = new SqliteD1Database(sqlite)
  env = {
    DB: database as unknown as D1Database,
    JWT_SECRET: 'confirm-link-integration-secret',
    ALLOWED_ORIGINS: APP,
    APP_ORIGINS: APP,
    GOOGLE_CLIENT_ID: 'client',
  }
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('the button on the confirm page', () => {
  it('hands the link to the app, unused', async () => {
    const { userId, token } = await register()
    const link = await mailedLink(userId)

    expect(await pressConfirm(link)).toBe(`${APP}/#everify=${link}`)

    expect(isConfirmed(userId)).toBe(false)
    expect(rows('emailVerifications', userId)).toBe(1)
    expect((await signIn(PASSWORD)).status).toBe(200)
    expect(await signedIn(token)).toBe(true)
  })

  it('says it is done for an address confirmed before', async () => {
    const { userId, token } = await register()
    const link = await mailedLink(userId)
    await finishInApp(await mailedLink(userId), token)

    expect(await pressConfirm(link)).toBe(`${APP}/#everified=1`)
    expect((await signIn(PASSWORD)).status).toBe(200)
    expect(await signedIn(token)).toBe(true)
  })

  it('says so when the link is too old', async () => {
    const { userId } = await register()
    const link = await mailedLink(userId)
    sqlite
      .prepare('UPDATE emailVerifications SET expiresAt = ?')
      .run('2026-01-01T00:00:00.000Z')
    const pressed = await call('/api/auth/verify-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Origin: API,
      },
      body: new URLSearchParams({ token: link, returnTo: APP }).toString(),
    })
    expect(pressed.headers.get('Location')).toBe(
      `${APP}/#everified_error=expired`,
    )
  })
})

describe('the app finishes', () => {
  it('in the browser that signed up, and nothing changes there', async () => {
    const { userId, token } = await register()
    const link = await mailedLink(userId)

    const done = await finishInApp(link, token)
    expect(done.status).toBe(200)
    expect(await done.json()).toEqual({ ok: true })

    expect(isConfirmed(userId)).toBe(true)
    expect(rows('emailVerifications', userId)).toBe(0)
    expect(await signedIn(token)).toBe(true)
    expect((await signIn(PASSWORD)).status).toBe(200)
  })

  it('on another device, once the password was typed there', async () => {
    const desk = await register()
    const link = await mailedLink(desk.userId)

    const asked = await finishInApp(link)
    expect(asked.status).toBe(409)
    expect(await asked.json()).toEqual({
      error: 'sign_in_first',
      email: ADDRESS,
      password: true,
    })
    expect(isConfirmed(desk.userId)).toBe(false)

    const phone = (await (await signIn(PASSWORD)).json()) as Account
    expect((await finishInApp(link, phone.token)).status).toBe(200)

    expect(isConfirmed(desk.userId)).toBe(true)
    expect(await signedIn(desk.token)).toBe(true)
    expect(await signedIn(phone.token)).toBe(true)
    expect((await signIn(PASSWORD)).status).toBe(200)
  })

  it('not for a browser signed in to something else', async () => {
    const { userId } = await register()
    const link = await mailedLink(userId)
    const other = await register('another@example.com')
    const device = (await (
      await post('/api/auth/anonymous', {
        deviceId: crypto.randomUUID(),
        deviceSecret: 'a'.repeat(43),
      })
    ).json()) as Account

    for (const token of [other.token, device.token, 'no-session']) {
      expect((await finishInApp(link, token)).status).toBe(409)
    }
    expect(isConfirmed(userId)).toBe(false)
    expect(isConfirmed(other.userId)).toBe(false)
    expect(rows('emailVerifications', userId)).toBe(1)
  })

  it('by a mailed code, which leaves the one way in', async () => {
    const before = await register()
    const link = await mailedLink(before.userId)
    expect((await finishInApp(link)).status).toBe(409)

    const owner = await typeCode()
    expect(owner.userId).toBe(before.userId)
    expect((await finishInApp(link, owner.token)).status).toBe(200)

    expect(isConfirmed(before.userId)).toBe(true)
    expect(await signedIn(owner.token)).toBe(true)
    expect(await signedIn(before.token)).toBe(false)
    expect((await signIn(PASSWORD)).status).toBe(401)
  })

  it('says which account has no password to ask for', async () => {
    const { userId } = await register()
    sqlite.prepare('UPDATE users SET passwordHash = NULL').run()
    const asked = await finishInApp(await mailedLink(userId))
    expect(await asked.json()).toMatchObject({ password: false })
  })

  it('once, and only while the link is good', async () => {
    const { userId, token } = await register()
    const link = await mailedLink(userId)
    expect((await finishInApp(link, token)).status).toBe(200)

    const again = await finishInApp(link, token)
    expect(again.status).toBe(410)
    expect(await again.json()).toEqual({ error: 'invalid_or_used' })

    const late = await mailedLink(userId)
    sqlite
      .prepare('UPDATE emailVerifications SET expiresAt = ?')
      .run('2026-01-01T00:00:00.000Z')
    const expired = await finishInApp(late, token)
    expect(expired.status).toBe(410)
    expect(await expired.json()).toEqual({ error: 'expired' })
  })
})

describe('an address proved by a code or a new password', () => {
  const WAYS = {
    'a mailed code': async () => void (await typeCode()),
    'a new password': () => chooseNewPassword(),
  }

  it.each(Object.entries(WAYS))(
    '%s voids a television code nobody has collected',
    async (_, prove) => {
      const before = await register()
      const started = await askForTv()
      expect((await approveTv(started, before.token)).status).toBe(200)

      await prove()

      const collected = await post('/api/auth/device/poll', started)
      expect(await collected.json()).toEqual({ status: 'expired' })
    },
  )

  it.each(Object.entries(WAYS))(
    '%s ends a television session whose code it overtakes',
    async (_, prove) => {
      const before = await register()
      const started = await askForTv()
      await approveTv(started, before.token)
      justBefore(database, /^\s*UPDATE deviceLinkCodes SET claimedAt/u, prove)

      const collected = await post('/api/auth/device/poll', started)
      const { token } = (await collected.json()) as Partial<Account>
      expect(token !== undefined && (await signedIn(token))).toBe(false)
    },
  )

  it.each(Object.entries(WAYS))(
    '%s refuses an approval it overtakes',
    async (_, prove) => {
      const before = await register()
      const started = await askForTv()
      justBefore(database, /UPDATE deviceLinkCodes\s+SET userId/u, prove)

      expect((await approveTv(started, before.token)).status).toBe(409)
      const collected = await post('/api/auth/device/poll', started)
      expect(await collected.json()).toEqual({ status: 'pending' })
    },
  )

  it.each(Object.entries(WAYS))(
    '%s forgets a Google Drive connected before it',
    async (_, prove) => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => new Response('{}')),
      )
      const { userId } = await register()
      connectDrive(userId)
      await prove()
      expect(rows('googleDriveTokens', userId)).toBe(0)
    },
  )

  it.each(Object.entries(WAYS))(
    '%s leaves the Drive of a confirmed account alone',
    async (_, prove) => {
      const { userId, token } = await register()
      await finishInApp(await mailedLink(userId), token)
      connectDrive(userId)
      await prove()
      expect(rows('googleDriveTokens', userId)).toBe(1)
    },
  )
})

describe('an address a provider has not verified', () => {
  it('is not stored, and stays free', async () => {
    googleSays({ sub: 'g-1', email: ADDRESS, email_verified: 'false' })
    const google = await withGoogle()
    const owner = await register()

    expect(owner.userId).not.toBe(google.userId)
    expect(await signedIn(google.token)).toBe(true)
    expect((await withGoogle()).userId).toBe(google.userId)
  })
})

interface TvCode {
  code: string
  pollToken: string
}

async function askForTv(): Promise<TvCode> {
  const started = await post('/api/auth/device/start', {
    deviceLabel: 'Living room',
  })
  return (await started.json()) as TvCode
}

function approveTv({ code }: TvCode, token: string): Promise<Response> {
  return post('/api/auth/device/approve', { code }, token)
}

/** What Google answers when the worker asks it about a token. */
function googleSays(claims: Record<string, string>): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({ aud: 'client', exp: '4102444800', ...claims }),
    ),
  )
}

async function withGoogle(): Promise<Account> {
  const signed = await post('/api/auth/google', { idToken: 'from-google' })
  expect(signed.status).toBe(200)
  return (await signed.json()) as Account
}

function connectDrive(userId: string): void {
  sqlite
    .prepare(
      `INSERT INTO googleDriveTokens (userId, refreshToken, scope, email, createdAt, updatedAt)
       VALUES (?, 'sealed', 'drive.file', NULL, ?, ?)`,
    )
    .run(userId, '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z')
}
