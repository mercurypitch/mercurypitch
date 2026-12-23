// @vitest-environment node
//
// ── An erased account's RevenueCat customer goes with it ─────────────
//
// The app names the store's customer with the account's own id, so
// RevenueCat keeps the purchases and their history under that id. DELETE
// /api/auth/me asks RevenueCat to delete the customer once the account's
// rows are gone, and only then: a deletion a withdrawal holds keeps the
// account, and its history with it. RevenueCat never changes the answer.
// Down, slow or refusing, the account is erased all the same, and the owner
// gets one mail with the id, to finish by hand.
//
// Real SQLite with every migration, through the worker's own fetch.
// RevenueCat and Resend are stubbed at the network edge.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import { OUTBOUND_DEADLINE_MS } from '../src/deadline'
import worker from '../src/index'
import { expectSenderLast, SENDER_VARS } from './mail-sender.fixture'
import { applyMigrations, justBefore, SqliteD1Database } from './sqlite-d1'

const RC_KEY = 'sk_erasure_integration'
const RC_PROJECT = 'projerasure01'
const ALERT_ADDRESS = 'owner-alerts@example.test'
const SINGER_EMAIL = 'leaving@example.test'

/** How the stubbed RevenueCat answers a deletion. */
type RevenueCatAnswer = 'deletes' | 'never had it' | 'fails' | 'never answers'

interface RevenueCatCall {
  url: string
  method: string
  authorization: string | null
  /** Accounts left in the database when the call went out. */
  accountsAtCall: number
}

interface Mail {
  to: string
  subject: string
  text: string
  html: string
}

let sqlite: DatabaseSync
let d1: SqliteD1Database
let env: Env
let revenueCat: RevenueCatAnswer
let resendAnswers: boolean
let revenueCatCalls: RevenueCatCall[]
let mails: Mail[]
let logs: string[]
let reachedRevenueCat: Promise<void>
let reachRevenueCat: () => void
let reachedResend: Promise<void>
let reachResend: () => void

function request(path: string, init?: RequestInit): Promise<Response> {
  return worker.fetch(
    new Request(`https://api.test${path}`, init),
    env,
    {} as ExecutionContext,
  )
}

/** A call that waits until its deadline aborts it, as a dead service does. */
function neverAnswers(signal: AbortSignal | null | undefined): Promise<never> {
  return new Promise((_resolve, reject) => {
    signal?.addEventListener('abort', () => {
      reject(new DOMException('The operation was aborted.', 'AbortError'))
    })
  })
}

function accounts(): number {
  const row = sqlite.prepare('SELECT COUNT(*) AS n FROM users').get() as {
    n: number
  }
  return Number(row.n)
}

function revenueCatAnswer(): Response {
  if (revenueCat === 'never had it') {
    return Response.json({ type: 'resource_missing' }, { status: 404 })
  }
  if (revenueCat === 'fails') {
    return Response.json({ type: 'internal_error' }, { status: 500 })
  }
  return Response.json({ object: 'customer', deleted: true })
}

function stubNetwork(): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input)
      if (url.startsWith('https://api.revenuecat.com/')) {
        revenueCatCalls.push({
          url,
          method: init?.method ?? 'GET',
          authorization: new Headers(init?.headers).get('Authorization'),
          accountsAtCall: accounts(),
        })
        reachRevenueCat()
        if (revenueCat === 'never answers') return neverAnswers(init?.signal)
        return revenueCatAnswer()
      }
      if (url === 'https://api.resend.com/emails') {
        const mail = JSON.parse(String(init?.body)) as {
          to: string[]
          subject: string
          text: string
          html: string
        }
        mails.push({
          to: mail.to[0] ?? '',
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
        })
        reachResend()
        if (!resendAnswers) return neverAnswers(init?.signal)
        return Response.json({ id: `re_${mails.length}` })
      }
      throw new Error(`unexpected fetch in a test: ${url}`)
    }),
  )
}

async function signUp(): Promise<{ token: string; userId: string }> {
  const response = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: SINGER_EMAIL,
      password: 'Leaving123pass',
      displayName: 'Leaving',
    }),
  })
  expect(response.status).toBe(200)
  return (await response.json()) as { token: string; userId: string }
}

function deleteAccount(token: string): Promise<Response> {
  return request('/api/auth/me', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

/** A credit-pack withdrawal whose refund has not gone through yet. */
function oweARefund(userId: string): void {
  const now = new Date().toISOString()
  sqlite
    .prepare(
      `INSERT INTO withdrawals (id, userId, purchaseId, submittedAt, name, email,
         packLabel, purchasedAt, paidCredits, unusedCredits, bonusCredits,
         amountMinor, refundMinor, currency, refundStatus)
       VALUES ('wd-owed', ?, 'purchase-owed', ?, 'Leaving Singer', ?, 'Plus',
         ?, 100, 100, 0, 999, 999, 'eur', 'pending')`,
    )
    .run(userId, now, SINGER_EMAIL, now)
}

function ownerMails(): Mail[] {
  return mails.filter((mail) => mail.to === ALERT_ADDRESS)
}

function revenueCatLogLines(): string[] {
  return logs.filter((line) => line.startsWith('[revenuecat]'))
}

beforeEach(() => {
  logs = []
  for (const level of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logs.push(args.map(String).join(' '))
    })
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
    JWT_SECRET: 'erasure-revenuecat-integration-secret',
    ALLOWED_ORIGINS: 'http://localhost',
    REVENUECAT_SECRET_KEY: RC_KEY,
    REVENUECAT_PROJECT_ID: RC_PROJECT,
    RESEND_API_KEY: 're_erasure_integration',
    BILLING_ALERT_EMAIL: ALERT_ADDRESS,
  }
  revenueCat = 'deletes'
  resendAnswers = true
  revenueCatCalls = []
  mails = []
  reachedRevenueCat = new Promise((resolve) => {
    reachRevenueCat = resolve
  })
  reachedResend = new Promise((resolve) => {
    reachResend = resolve
  })
  stubNetwork()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('deleting an account', () => {
  it('asks RevenueCat to delete the customer named by the account id, once the account is erased', async () => {
    const singer = await signUp()

    const response = await deleteAccount(singer.token)

    expect(response.status).toBe(200)
    expect(revenueCatCalls).toEqual([
      {
        url: `https://api.revenuecat.com/v2/projects/${RC_PROJECT}/customers/${singer.userId}`,
        method: 'DELETE',
        authorization: `Bearer ${RC_KEY}`,
        accountsAtCall: 0,
      },
    ])
    expect(ownerMails()).toEqual([])
  })

  it('erases the account and answers 200 when RevenueCat fails', async () => {
    const singer = await signUp()
    revenueCat = 'fails'

    const response = await deleteAccount(singer.token)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, deleted: singer.userId })
    expect(accounts()).toBe(0)
  })

  it('answers 200 once the deadline passes when RevenueCat never answers', async () => {
    const singer = await signUp()
    revenueCat = 'never answers'
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    const answer = deleteAccount(singer.token)
    await reachedRevenueCat
    await vi.advanceTimersByTimeAsync(OUTBOUND_DEADLINE_MS)
    const response = await answer

    expect(response.status).toBe(200)
    expect(accounts()).toBe(0)
    expect(ownerMails().map((mail) => mail.text)).toEqual([
      expect.stringContaining(
        `Answer: timed out after ${OUTBOUND_DEADLINE_MS / 1000} s`,
      ),
    ])
  })

  it('mails the owner once when RevenueCat fails, with the account id and not the address', async () => {
    const singer = await signUp()
    revenueCat = 'fails'

    await deleteAccount(singer.token)

    const sent = ownerMails()
    expect(sent.map((mail) => mail.subject)).toEqual([
      '[MercuryPitch billing] RevenueCat customer not deleted',
    ])
    expect(sent[0]?.text).toContain(`Customer: ${singer.userId}`)
    expect(sent[0]?.text).toContain('Answer: HTTP 500')
    expect(sent[0]?.text).not.toContain(SINGER_EMAIL)
  })

  it('names the sender last in the mail to the owner', async () => {
    Object.assign(env, SENDER_VARS)
    const singer = await signUp()
    revenueCat = 'fails'

    await deleteAccount(singer.token)

    expect(ownerMails()).toHaveLength(1)
    expectSenderLast(ownerMails()[0])
  })

  it('answers 200 once the deadline passes when the owner mail never goes out', async () => {
    const singer = await signUp()
    revenueCat = 'fails'
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    // The sign-up mail went out before the clock stopped; this is the alert.
    reachedResend = new Promise((resolve) => {
      reachResend = resolve
    })
    resendAnswers = false

    const answer = deleteAccount(singer.token)
    await reachedResend
    await vi.advanceTimersByTimeAsync(OUTBOUND_DEADLINE_MS)
    const response = await answer

    expect(response.status).toBe(200)
    expect(accounts()).toBe(0)
  })

  it('mails nobody when RevenueCat never had the customer', async () => {
    const singer = await signUp()
    revenueCat = 'never had it'

    const response = await deleteAccount(singer.token)

    expect(response.status).toBe(200)
    expect(revenueCatCalls).toHaveLength(1)
    expect(ownerMails()).toEqual([])
  })

  it.each([
    ['no secret key', { REVENUECAT_SECRET_KEY: undefined }],
    ['no project id', { REVENUECAT_PROJECT_ID: undefined }],
  ] as const)(
    'with %s, asks RevenueCat nothing, mails nobody and logs one line',
    async (_unset, missing) => {
      const singer = await signUp()
      env = { ...env, ...missing }

      const response = await deleteAccount(singer.token)

      expect(response.status).toBe(200)
      expect(revenueCatCalls).toEqual([])
      expect(ownerMails()).toEqual([])
      expect(revenueCatLogLines()).toEqual([
        `[revenuecat] customer ${singer.userId} kept: no REST key or project configured`,
      ])
    },
  )

  it('never calls RevenueCat while a withdrawal holds the deletion', async () => {
    const singer = await signUp()
    oweARefund(singer.userId)

    const response = await deleteAccount(singer.token)

    expect(response.status).toBe(409)
    expect(accounts()).toBe(1)
    expect(revenueCatCalls).toEqual([])
  })

  it('never calls RevenueCat when a withdrawal written mid-way refuses the deletion', async () => {
    const singer = await signUp()
    justBefore(d1, /DELETE FROM users WHERE/, async () => {
      oweARefund(singer.userId)
    })

    const response = await deleteAccount(singer.token)

    expect(response.status).toBe(409)
    expect(accounts()).toBe(1)
    expect(revenueCatCalls).toEqual([])
  })
})
