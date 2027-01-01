// @vitest-environment node
//
// ── Who asked for practice mails, and how they stop ──────────────────
//
// Migration 0080 and the routes against real SQLite: off for everybody, a yes
// with its time, place and words, a stop link that works signed out, and
// nothing left of any of it once the account is gone.

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import { resolveFederatedUser } from '../src/auth'
import worker from '../src/index'
import { unsubscribeToken } from '../src/newsletter'
import { practiceMailStopToken, practiceMailStopUrl, } from '../src/practice-mails'
import { applyMigration, applyMigrations, applyMigrationsAfter, SqliteD1Database, } from './sqlite-d1'

const PASSWORD = 'Practice123pass'
const LINK_SECRET = 'practice-mail-link-secret'

let sqlite: DatabaseSync
let env: Env

interface Account {
  token: string
  userId: string
}

interface ChoiceRow {
  newsletterOptIn: number
  practiceMailOptIn: number
  practiceMailOptInAt: string | null
  practiceMailOptOutAt: string | null
  practiceMailOptInSource: string | null
  practiceMailOptInWords: string | null
  practiceMailPromptedAt: string | null
}

function workerRequest(path: string, init?: RequestInit): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, init),
    env,
    {} as ExecutionContext,
  )
}

function post(path: string, body: unknown, token?: string): Promise<Response> {
  return workerRequest(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'user-agent': 'Mozilla/5.0 (Macintosh) Chrome/140.0 Safari/537.36',
      ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  })
}

function authedPost(
  token: string,
  path: string,
  body: unknown,
): Promise<Response> {
  return workerRequest(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })
}

async function register(
  email: string,
  extra: Record<string, unknown> = {},
): Promise<Account> {
  const response = await post('/api/auth/register', {
    email,
    password: PASSWORD,
    displayName: 'Practice Singer',
    ...extra,
  })
  expect(response.status).toBe(200)
  return (await response.json()) as Account
}

function choiceOf(userId: string): ChoiceRow {
  return sqlite
    .prepare(
      `SELECT newsletterOptIn,
              practiceMailOptIn,
              practiceMailOptInAt,
              practiceMailOptOutAt,
              practiceMailOptInSource,
              practiceMailOptInWords,
              practiceMailPromptedAt
         FROM users WHERE id = ?`,
    )
    .get(userId) as unknown as ChoiceRow
}

function freshDatabase(): void {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    JWT_SECRET: 'practice-mail-consent-secret',
    ALLOWED_ORIGINS: 'http://localhost',
    NEWSLETTER_LINK_SECRET: LINK_SECRET,
  }
}

beforeEach(() => {
  freshDatabase()
})

afterEach(() => {
  sqlite.close()
})

const WORDS = 'Mail me: my practice week'
const PREFERENCE = '/api/practice-mails/preference'
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/

const NOTHING_SAID = {
  practiceMailOptIn: 0,
  practiceMailOptInAt: null,
  practiceMailOptOutAt: null,
  practiceMailOptInSource: null,
  practiceMailOptInWords: null,
  practiceMailPromptedAt: null,
}

describe('migration 0080', () => {
  const FILE = '0080_practice_mails.sql'

  it('leaves every account it finds off, with everything else as it was', () => {
    const existing = new DatabaseSync(':memory:')
    existing.exec('PRAGMA foreign_keys = ON')
    applyMigrations(existing, FILE)
    const add = existing.prepare(
      `INSERT INTO users (id, createdAt, updatedAt, authProvider, email, emailVerified, newsletterOptIn)
       VALUES (?, ?, ?, 'password', ?, ?, ?)`,
    )
    for (let i = 0; i < 40; i += 1) {
      const at = new Date(Date.UTC(2026, 0, 1 + i)).toISOString()
      add.run(
        `u-${i}`,
        at,
        at,
        `u-${i}@example.com`,
        i % 2,
        i % 3 === 0 ? 1 : 0,
      )
    }
    const before = existing.prepare('SELECT * FROM users ORDER BY id').all()

    applyMigration(existing, FILE)
    applyMigrationsAfter(existing, FILE)

    const after = existing.prepare('SELECT * FROM users ORDER BY id').all()
    expect(after).toHaveLength(40)
    for (const [index, row] of after.entries()) {
      expect(row).toMatchObject({
        ...before[index],
        ...NOTHING_SAID,
        emailVerifiedAt: null,
      })
    }
    existing.close()
  })
})

describe('the answer at sign-up', () => {
  it('is no unless the box came ticked, with its words', async () => {
    const plain = await register('plain@example.com')
    expect(choiceOf(plain.userId)).toMatchObject(NOTHING_SAID)

    for (const [index, practiceMailOptIn] of ['true', 1, null].entries()) {
      const account = await register(`odd${index}@example.com`, {
        practiceMailOptIn,
        practiceMailWords: WORDS,
      })
      expect(choiceOf(account.userId)).toMatchObject(NOTHING_SAID)
    }
    const wordless = await register('wordless@example.com', {
      practiceMailOptIn: true,
    })
    expect(choiceOf(wordless.userId)).toMatchObject(NOTHING_SAID)
  })

  it('keeps a yes with its time, its place and its words, on a device account too', async () => {
    const deviceId = crypto.randomUUID()
    const anon = (await (
      await post('/api/auth/anonymous', { deviceId })
    ).json()) as Account
    const upgraded = await register('signup-yes@example.com', {
      deviceId,
      practiceMailOptIn: true,
      practiceMailWords: `  ${WORDS}\n`,
    })
    expect(upgraded.userId).toBe(anon.userId)
    expect(choiceOf(upgraded.userId)).toEqual({
      newsletterOptIn: 0,
      practiceMailOptIn: 1,
      practiceMailOptInAt: expect.stringMatching(ISO) as string,
      practiceMailOptOutAt: null,
      practiceMailOptInSource: 'signup',
      practiceMailOptInWords: WORDS,
      practiceMailPromptedAt: expect.stringMatching(ISO) as string,
    })
  })

  it('left empty, is no question for Home any more', async () => {
    const account = await register('unticked@example.com', {
      newsletterOptIn: true,
      practiceMailOptIn: false,
      practiceMailWords: WORDS,
    })
    expect(choiceOf(account.userId)).toEqual({
      ...NOTHING_SAID,
      newsletterOptIn: 1,
      practiceMailPromptedAt: expect.stringMatching(ISO) as string,
    })
  })
})

describe('the switch in Settings and the question on Home', () => {
  const flagsOf = async (token: string): Promise<unknown> => {
    const response = await workerRequest('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const { user } = (await response.json()) as {
      user: { practiceMailOptIn: boolean; practiceMailPrompted: boolean }
    }
    return [user.practiceMailOptIn, user.practiceMailPrompted]
  }

  it('turn them on and off, and leave product updates alone', async () => {
    const { token, userId } = await register('both@example.com', {
      newsletterOptIn: true,
    })
    expect(await flagsOf(token)).toEqual([false, false])

    const yes = { optIn: true, source: 'settings', words: 'Practice mails' }
    expect((await authedPost(token, PREFERENCE, yes)).status).toBe(200)
    expect(await flagsOf(token)).toEqual([true, true])
    const on = choiceOf(userId)
    expect(on).toMatchObject({
      newsletterOptIn: 1,
      practiceMailOptInSource: 'settings',
      practiceMailOptInWords: 'Practice mails',
    })

    expect((await authedPost(token, PREFERENCE, { optIn: false })).status).toBe(
      200,
    )
    expect(await flagsOf(token)).toEqual([false, true])
    // The yes is still on record, and now the no is too.
    expect(choiceOf(userId)).toEqual({
      ...on,
      practiceMailOptIn: 0,
      practiceMailOptOutAt: expect.stringMatching(ISO) as string,
    })
  })

  it('ask once: a no on Home settles it', async () => {
    const { token } = await register('home-ask@example.com')
    await authedPost(token, PREFERENCE, { optIn: false })
    expect(await flagsOf(token)).toEqual([false, true])
  })

  it('refuse a stranger, a device account, and a yes without its words', async () => {
    const yes = { optIn: true, source: 'home', words: 'Yes, please' }
    expect((await post(PREFERENCE, yes)).status).toBe(401)
    const anon = (await (
      await post('/api/auth/anonymous', { deviceId: crypto.randomUUID() })
    ).json()) as Account
    expect((await authedPost(anon.token, PREFERENCE, yes)).status).toBe(401)

    const account = await register('invalid-pref@example.com')
    for (const body of [
      {},
      { ...yes, optIn: 'true' },
      { ...yes, optIn: 1 },
      { ...yes, source: 'signup' },
      { ...yes, source: undefined },
      { ...yes, words: undefined },
      { ...yes, words: '  ' },
    ]) {
      const response = await authedPost(account.token, PREFERENCE, body)
      expect(response.status, JSON.stringify(body)).toBe(400)
    }
    expect(choiceOf(account.userId)).toMatchObject(NOTHING_SAID)
  })
})

// The first two mails count their days from it.
describe('the day an address was first confirmed', () => {
  const dayOf = (userId: string): unknown =>
    sqlite
      .prepare('SELECT emailVerified, emailVerifiedAt FROM users WHERE id = ?')
      .get(userId)

  const keepToken = (table: string, userId: string, email: string): void => {
    sqlite
      .prepare(
        `INSERT INTO ${table} (tokenHash, userId, email, createdAt, expiresAt)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        createHash('sha256').update('mailed-token').digest('base64url'),
        userId,
        email,
        new Date().toISOString(),
        new Date(Date.now() + 60_000).toISOString(),
      )
  }

  /** Type the code the worker logs where there is no Resend. */
  const typeCode = async (email: string, device = {}): Promise<Account> => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const asked = await post('/api/auth/email-code/request', {
      email,
      signUp: 'deviceId' in device,
    })
    const { ceremony } = (await asked.json()) as { ceremony: unknown }
    const code = /code \(email skipped[^)]*\): (\d{6})/.exec(
      log.mock.calls.flat().join('\n'),
    )?.[1]
    log.mockRestore()
    const typed = await post('/api/auth/email-code/verify', {
      ceremony,
      code,
      ...device,
    })
    expect(typed.status).toBe(200)
    return (await typed.json()) as Account
  }

  const WAYS = {
    'the link in the mail': async (userId: string, email: string) => {
      keepToken('emailVerifications', userId, email)
      const signedIn = await post('/api/auth/login', {
        email,
        password: PASSWORD,
      })
      const { token } = (await signedIn.json()) as Account
      const link = { token: 'mailed-token' }
      expect((await post('/api/auth/verify-email', link, token)).status).toBe(
        200,
      )
    },
    'a new password': async (userId: string, email: string) => {
      keepToken('passwordResets', userId, email)
      const reset = { token: 'mailed-token', password: `${PASSWORD}2` }
      expect((await post('/api/auth/reset-password', reset)).status).toBe(200)
    },
    'a mailed code': async (_: string, email: string) => {
      await typeCode(email)
    },
  }

  it.each(Object.entries(WAYS))('is kept by %s, and once', async (_, prove) => {
    const email = 'first@example.com'
    const { userId } = await register(email)
    expect(dayOf(userId)).toEqual({ emailVerified: 0, emailVerifiedAt: null })

    await prove(userId, email)
    expect(dayOf(userId)).toEqual({
      emailVerified: 1,
      emailVerifiedAt: expect.stringMatching(ISO) as string,
    })

    const day = '2026-12-20T08:00:00.000Z'
    sqlite.prepare('UPDATE users SET emailVerifiedAt = ?').run(day)
    await prove(userId, email)
    expect(dayOf(userId)).toEqual({ emailVerified: 1, emailVerifiedAt: day })

    // Apple's "email disabled" notice takes the proof back, not the day.
    sqlite.exec('UPDATE users SET emailVerified = 0')
    await prove(userId, email)
    expect(dayOf(userId)).toEqual({ emailVerified: 1, emailVerifiedAt: day })
  })

  it.each(Object.entries(WAYS))(
    'is not made up by %s for an account confirmed before days were kept',
    async (_, prove) => {
      const email = 'old@example.com'
      const { userId } = await register(email)
      sqlite.exec('UPDATE users SET emailVerified = 1')
      await prove(userId, email)
      expect(dayOf(userId)).toEqual({ emailVerified: 1, emailVerifiedAt: null })
    },
  )

  const KEPT = {
    emailVerified: 1,
    emailVerifiedAt: expect.stringMatching(ISO) as string,
  }
  const deviceAccount = async (deviceId: string): Promise<Account> =>
    (await (await post('/api/auth/anonymous', { deviceId })).json()) as Account

  it('is kept when a mailed code turns a device account into a real one', async () => {
    const deviceId = crypto.randomUUID()
    const anon = await deviceAccount(deviceId)
    const { userId } = await typeCode('code@example.com', { deviceId })
    expect(userId).toBe(anon.userId)
    expect(dayOf(userId)).toEqual(KEPT)
  })

  it.each([
    [true, KEPT],
    [false, { emailVerified: 0, emailVerifiedAt: null }],
  ])(
    'follows Google, when it turns a device account into a real one: proven %s',
    async (emailVerified, day) => {
      const anon = await deviceAccount(crypto.randomUUID())
      const google = {
        provider: 'google',
        sub: 'made-up-sub',
        email: 'google@example.com',
        emailVerified,
        linkableByEmail: true,
      } as const
      const mail = {
        appOrigin: 'https://app.test',
        voiceprint: null,
        signupSource: null,
      }
      const { row } = await resolveFederatedUser(google, anon.userId, env, mail)
      expect(row.id).toBe(anon.userId)
      expect(dayOf(anon.userId)).toEqual(day)
    },
  )
})

describe('the stop link', () => {
  const YES = { practiceMailOptIn: true, practiceMailWords: WORDS }

  const linkFor = async (userId: string): Promise<string> => {
    const url = await practiceMailStopUrl(
      'https://api.test',
      LINK_SECRET,
      userId,
    )
    return url.slice('https://api.test'.length)
  }

  const press = (link: string): Promise<Response> =>
    workerRequest(link, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: 'List-Unsubscribe=One-Click',
    })

  it('asks when it is opened, and stops them on the press, signed out', async () => {
    const { userId } = await register('stop-link@example.com', {
      ...YES,
      newsletterOptIn: true,
    })
    const link = await linkFor(userId)

    // A mail program or a scanner opens it by itself, more than once.
    for (let i = 0; i < 3; i += 1) {
      const page = await workerRequest(link)
      expect(page.status).toBe(200)
      expect(await page.text()).toContain('<form method="post">')
    }
    expect(choiceOf(userId).practiceMailOptIn).toBe(1)

    for (let i = 0; i < 2; i += 1) {
      const page = await press(link)
      expect(page.status).toBe(200)
      expect(await page.text()).toContain('Practice mails stopped')
    }
    expect(choiceOf(userId)).toMatchObject({
      newsletterOptIn: 1,
      practiceMailOptIn: 0,
      practiceMailOptInWords: WORDS,
      practiceMailOptOutAt: expect.stringMatching(ISO) as string,
    })
  })

  // A browser names the page's own origin when its button is pressed, and the
  // API's origin is not one of the apps the list lets in.
  it.each([
    ['the page itself', 'https://api.test'],
    ['a page that hides its origin', 'null'],
    ["a mail program's own button", 'https://mail.example'],
  ])('works on production pressed from %s', async (_, origin) => {
    const { token, userId } = await register('browser@example.com', YES)
    const config = readFileSync(
      new URL('../wrangler.jsonc', import.meta.url),
      'utf8',
    )
    const apps = /"ALLOWED_ORIGINS": "(https:\/\/mercurypitch\.com,[^"]+)"/
    env.ALLOWED_ORIGINS = apps.exec(config)?.[1]
    expect(env.ALLOWED_ORIGINS).not.toContain('api.')

    const headers = { Origin: origin }
    const page = await workerRequest(await linkFor(userId), {
      method: 'POST',
      headers,
    })
    expect(page.status).toBe(200)
    expect(choiceOf(userId).practiceMailOptIn).toBe(0)

    // The stop link alone: the switch in Settings belongs to the apps.
    const settings = await workerRequest(PREFERENCE, {
      method: 'POST',
      headers: { ...headers, Authorization: `Bearer ${token}` },
      body: JSON.stringify({ optIn: false }),
    })
    expect(settings.status).toBe(403)
  })

  it('in an old mail still stops them after a fresh yes', async () => {
    const { token, userId } = await register('again@example.com', YES)
    const old = await linkFor(userId)
    await press(old)
    await authedPost(token, PREFERENCE, {
      optIn: true,
      source: 'settings',
      words: 'Practice mails',
    })
    await press(old)
    expect(choiceOf(userId).practiceMailOptIn).toBe(0)
  })

  it('works for many people behind one address', async () => {
    const { userId } = await register('crowd@example.com', YES)
    const link = await linkFor(userId)
    for (let i = 0; i < 40; i += 1) expect((await press(link)).status).toBe(200)
  })

  it('cannot be made up, and says the same of an account that is not there', async () => {
    const { userId } = await register('target@example.com', YES)
    const other = await register('other@example.com', YES)
    const signature = (await practiceMailStopToken(LINK_SECRET, other.userId))
      .split('.')
      .at(-1)
    const forged = [
      '',
      userId,
      `${userId}.`,
      `${userId}.${signature}`,
      `nobody.${signature}`,
      await practiceMailStopToken('another secret', userId),
      await unsubscribeToken(LINK_SECRET, userId, null),
    ]
    const pages = new Set<string>()
    for (const token of forged) {
      const link = `/api/practice-mails/unsubscribe?t=${encodeURIComponent(token)}`
      for (const response of [await workerRequest(link), await press(link)]) {
        expect(response.status).toBe(400)
        pages.add(await response.text())
      }
    }
    expect(pages.size).toBe(1)
    expect([...pages][0]).toContain('nothing has changed')
    expect(choiceOf(userId).practiceMailOptIn).toBe(1)
  })
})

describe('a deleted account', () => {
  it('leaves no answer and no mail behind', async () => {
    const { token, userId } = await register('leaving@example.com', {
      practiceMailOptIn: true,
      practiceMailWords: WORDS,
    })
    sqlite
      .prepare(
        `INSERT INTO practiceMailSends (userId, mailKey, kind, sentAt)
         VALUES (?, 'day2', 'day2', '2026-12-03T07:17:00.000Z')`,
      )
      .run(userId)
    const response = await workerRequest('/api/auth/me', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(response.status).toBe(200)
    expect(choiceOf(userId)).toBeUndefined()
    expect(sqlite.prepare('SELECT * FROM practiceMailSends').all()).toEqual([])
  })
})
