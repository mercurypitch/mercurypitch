// @vitest-environment node
//
// ── The daily mail of open reports, on the real migrations ───────────
//
// The first open report on a target mails the owner once (reports.ts). This
// is the net under it: once a day the scheduled run mails every report still
// open, so a report whose single mail was lost, or that arrived behind
// another on the same target, still reaches the owner within a day. Real
// accounts, real reports through the real route, the worker's own
// scheduled() with the cron that Cloudflare passes it.

import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { expectSenderLast, SENDER_VARS } from './mail-sender.fixture'
import { applyMigrations, SqliteD1Database } from './sqlite-d1'

const ADMIN_KEY = 'report-digest-test-admin'
const FIFTEEN_MIN = '*/15 * * * *'
const DAILY = '17 7 * * *'
const SIX_HOURLY = '17 */6 * * *'
const HOUR = 60 * 60 * 1000

let sqlite: DatabaseSync
let env: Env

interface Account {
  userId: string
  token: string
}

interface SentMail {
  to: string[]
  subject: string
  text: string
  html: string
}

let sent: SentMail[] = []
let resendAnswer: () => Promise<Response> = async () =>
  new Response(JSON.stringify({ id: 'mail' }), { status: 200 })
const realFetch = globalThis.fetch

function workerRequest(path: string, init?: RequestInit): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, init),
    env,
    {} as ExecutionContext,
  )
}

function post(
  account: Account,
  path: string,
  body: unknown,
): Promise<Response> {
  return workerRequest(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${account.token}`,
    },
    body: JSON.stringify(body),
  })
}

function admin(path: string, init: RequestInit = {}): Promise<Response> {
  return workerRequest(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', 'X-Admin-Key': ADMIN_KEY },
  })
}

async function register(displayName: string): Promise<Account> {
  const response = await workerRequest('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `${displayName.toLowerCase().replace(/\s+/g, '-')}@example.com`,
      password: 'secret123',
      displayName,
    }),
  })
  expect(response.status).toBe(200)
  return (await response.json()) as Account
}

async function share(account: Account, melodyName: string): Promise<string> {
  const response = await post(account, '/api/sharedMelodies', {
    melodyId: '',
    melodyName,
    author: 'x',
    tags: ['my-melody'],
    itemsJson: JSON.stringify([
      {
        id: 1,
        note: { name: 'C', octave: 4, midi: 60, freq: 261.63 },
        startBeat: 0,
        duration: 1,
        lyricText: 'la',
      },
    ]),
    isPublic: true,
  })
  expect(response.status).toBe(201)
  return ((await response.json()) as { id: string }).id
}

/** A report through the route, then dated `hoursAgo` back. */
async function reported(
  by: Account,
  body: { targetKind: string; targetId: string; reason: string },
  hoursAgo: number,
): Promise<string> {
  const response = await post(by, '/api/reports', body)
  expect(response.status).toBe(201)
  const { id } = (await response.json()) as { id: string }
  sqlite
    .prepare('UPDATE contentReports SET createdAt = ? WHERE id = ?')
    .run(new Date(Date.now() - hoursAgo * HOUR).toISOString(), id)
  return id
}

function runCron(cron: string): Promise<void> {
  return worker.scheduled(
    { cron, scheduledTime: Date.now(), noRetry: () => {} },
    env,
    {} as ExecutionContext,
  )
}

/** Mails the digest sent, told apart from the single report mail. */
function digests(): SentMail[] {
  return sent.filter((mail) =>
    /^\[MercuryPitch report\] \d+ open reports?, /u.test(mail.subject),
  )
}

function listedIds(text: string): string[] {
  return [...text.matchAll(/POST \/api\/admin\/reports\/([^ ]+) /gu)].map(
    (match) => match[1],
  )
}

let ada: Account
let ben: Account
let cleo: Account

beforeEach(async () => {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  env = {
    DB: new SqliteD1Database(sqlite) as unknown as D1Database,
    JWT_SECRET: 'report-digest-integration-secret',
    ALLOWED_ORIGINS: 'http://localhost',
    ADMIN_KEY,
  }
  ada = await register('Ada Singer')
  ben = await register('Ben Singer')
  cleo = await register('Cleo Singer')
  // The mail service is set up only now, so the single mail of each report
  // written above never counts as a digest.
  sent = []
  resendAnswer = async () =>
    new Response(JSON.stringify({ id: 'mail' }), { status: 200 })
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).includes('api.resend.com')) {
      sent.push(JSON.parse(String(init?.body ?? '{}')) as SentMail)
      return resendAnswer()
    }
    return realFetch(input, init)
  }) as typeof fetch
})

afterEach(() => {
  globalThis.fetch = realFetch
  vi.restoreAllMocks()
})

function mailService(): void {
  env = {
    ...env,
    RESEND_API_KEY: 'test-key',
    BILLING_ALERT_EMAIL: 'owner@example.com',
  }
}

describe('the daily report digest', () => {
  it('mails every open report once, oldest first, with the lines to answer each', async () => {
    const adas = await share(ada, 'Ada Tune')
    const bens = await share(ben, 'Ben Tune')
    const middle = await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      30,
    )
    const second = await reported(
      cleo,
      { targetKind: 'melody', targetId: adas, reason: 'offensive' },
      2,
    )
    const oldest = await reported(
      ada,
      { targetKind: 'melody', targetId: bens, reason: 'impersonation' },
      60,
    )
    const answered = await reported(
      cleo,
      { targetKind: 'profile', targetId: ben.userId, reason: 'abuse' },
      90,
    )
    const resolved = await admin(`/api/admin/reports/${answered}`, {
      method: 'POST',
      body: JSON.stringify({ status: 'dismissed' }),
    })
    expect(resolved.status).toBe(200)
    mailService()

    await runCron(DAILY)

    expect(sent).toHaveLength(1)
    const [mail] = sent
    expect(mail.to).toEqual(['owner@example.com'])
    expect(mail.subject).toBe(
      '[MercuryPitch report] 3 open reports, the oldest open for 2 days',
    )
    expect(listedIds(mail.text)).toEqual([oldest, middle, second])
    expect(mail.text).toContain('"Ada Tune" by Ada Singer')
    expect(mail.text).toContain(
      '2 reports are open on this target. Answering one answers them all.',
    )
    expect(mail.text).toContain(
      `Answer it: POST /api/admin/reports/${oldest} {"status":"actioned"} or {"status":"dismissed"}`,
    )
  })

  it('answers each report with the same line as the single report mail', async () => {
    mailService()
    const adas = await share(ada, 'Ada Tune')
    const id = await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      1,
    )
    expect(sent).toHaveLength(1)
    const single = sent[0].text
      .split('\n')
      .find((line) => line.startsWith('Answer it:'))
    expect(single).toContain(id)

    await runCron(DAILY)

    expect(digests()).toHaveLength(1)
    expect(digests()[0].text).toContain(`   ${single}`)
  })

  it('names the sender last, and so does the single report mail', async () => {
    mailService()
    Object.assign(env, SENDER_VARS)
    const adas = await share(ada, 'Ada Tune')
    await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      5,
    )

    await runCron(DAILY)

    expect(sent.map((mail) => mail.subject)).toEqual([
      '[MercuryPitch report] a shared melody, spam',
      '[MercuryPitch report] 1 open report, open for 5 hours',
    ])
    for (const mail of sent) expectSenderLast(mail)
  })

  it('sends the same open reports again the next day, until they are answered', async () => {
    const adas = await share(ada, 'Ada Tune')
    const id = await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      5,
    )
    mailService()

    await runCron(DAILY)
    await runCron(DAILY)
    expect(digests().map((mail) => listedIds(mail.text))).toEqual([[id], [id]])

    await admin(`/api/admin/reports/${id}`, {
      method: 'POST',
      body: JSON.stringify({ status: 'actioned' }),
    })
    await runCron(DAILY)
    expect(digests()).toHaveLength(2)
  })

  it('is not sent by the six-hourly run', async () => {
    const adas = await share(ada, 'Ada Tune')
    await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      30,
    )
    mailService()

    await runCron(SIX_HOURLY)

    expect(digests()).toHaveLength(0)
  })

  it('leaves the six-hourly run’s own work to the six-hourly run', async () => {
    // Sign-ins long gone, which the six-hourly session sweep removes.
    sqlite
      .prepare(
        "UPDATE authSessions SET lastSeenAt = datetime('now', '-400 days')",
      )
      .run()
    const sessions = (): number =>
      (
        sqlite.prepare('SELECT COUNT(*) AS n FROM authSessions').get() as {
          n: number
        }
      ).n
    const before = sessions()
    expect(before).toBeGreaterThan(0)

    await runCron(DAILY)
    expect(sessions()).toBe(before)

    await runCron(SIX_HOURLY)
    expect(sessions()).toBeLessThan(before)
  })

  it('sends nothing on a day with no open report', async () => {
    mailService()
    await runCron(DAILY)
    expect(sent).toHaveLength(0)
  })

  it('logs a refused send and lets the run end normally', async () => {
    const adas = await share(ada, 'Ada Tune')
    await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      30,
    )
    mailService()
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    resendAnswer = async () => new Response('{"name":"boom"}', { status: 500 })

    await expect(runCron(DAILY)).resolves.toBeUndefined()

    expect(sent).toHaveLength(1)
    expect(errors.mock.calls.flat().join(' ')).toContain('[cron] report digest')
  })

  it('lets the run end normally when the mail service cannot be reached', async () => {
    const adas = await share(ada, 'Ada Tune')
    await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      30,
    )
    mailService()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    resendAnswer = async () => {
      throw new TypeError('network down')
    }

    await expect(runCron(DAILY)).resolves.toBeUndefined()
  })

  it('lets the run end normally when the database cannot be read', async () => {
    mailService()
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    env = {
      ...env,
      DB: {
        prepare: () => {
          throw new Error('D1 is down')
        },
      } as unknown as D1Database,
    }

    await expect(runCron(DAILY)).resolves.toBeUndefined()

    expect(sent).toHaveLength(0)
    expect(errors.mock.calls.flat().join(' ')).toContain('[cron] report digest')
  })
})

describe('sending the digest now', () => {
  it('is for the admin key only, and sends what the daily run would', async () => {
    const adas = await share(ada, 'Ada Tune')
    const id = await reported(
      ben,
      { targetKind: 'melody', targetId: adas, reason: 'spam' },
      30,
    )
    mailService()

    const anonymous = await workerRequest('/api/admin/report-digest', {
      method: 'POST',
    })
    expect(anonymous.status).toBe(403)
    expect((await admin('/api/admin/report-digest')).status).toBe(405)
    expect(sent).toHaveLength(0)

    const response = await admin('/api/admin/report-digest', { method: 'POST' })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ open: 1, sent: true })
    expect(digests()).toHaveLength(1)
    expect(listedIds(digests()[0].text)).toEqual([id])
  })

  it('says so when there is nothing to send', async () => {
    mailService()
    const response = await admin('/api/admin/report-digest', { method: 'POST' })
    expect(await response.json()).toEqual({ open: 0, sent: false })
    expect(sent).toHaveLength(0)
  })
})

describe('the schedule', () => {
  it('runs the digest cron beside the six-hourly one in every environment', () => {
    const config = readFileSync(
      new URL('../wrangler.jsonc', import.meta.url),
      'utf8',
    )
    const triggers = [...config.matchAll(/"triggers":\s*(\{[^}]*\})/gu)].map(
      (match) => JSON.parse(match[1]) as { crons: string[] },
    )
    expect(triggers).toHaveLength(3)
    for (const trigger of triggers) {
      expect(trigger.crons).toEqual([FIFTEEN_MIN, SIX_HOURLY, DAILY])
    }
  })
})
