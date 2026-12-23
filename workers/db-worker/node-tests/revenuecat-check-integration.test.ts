// @vitest-environment node
//
// ── A subscription the webhook never told us about ───────────────────
//
// The Karaoke subscription's songs come from RevenueCat's webhook. RevenueCat
// tries a delivery six times in about 80 minutes and then gives up, so a
// wrong webhook, a missing secret or a longer outage leaves a singer who paid
// with nothing. POST /api/billing/revenuecat/check is what the app calls when
// the store says subscribed and the server does not: the server asks
// RevenueCat itself, and gives what the lost event would have given.
//
// What must hold: one store period is paid once, whichever of the event and
// the check comes first, and whichever account asks; the check asks about the
// session's own user and nobody else; and an event that never comes reaches
// the owner.
//
// Real SQLite with every migration, through the worker's own fetch.
// RevenueCat's REST API and the mail service are stubbed.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { reportUnheardPeriods } from '../src/revenuecat-check'
import { applyMigrations, justBefore, SqliteD1Database } from './sqlite-d1'

const WEBHOOK_AUTH = 'Bearer revenuecat-check-webhook'
const SECRET_KEY = 'sk_test_revenuecat_check'
const PROJECT = 'proj_check'
const ALERT_ADDRESS = 'owner-alerts@example.test'
const DEVICE = '00000000-0000-4000-8000-0000000c4ec1'
const DEVICE_SECRET = 'rc2Aa2Bb3Cc4Dd5Ee6Ff7Gg8Hh9Ii0Jj1Kk2Ll3Mm4'
const SECOND_DEVICE = '00000000-0000-4000-8000-0000000c4ec2'
const HOUR = 3_600_000
const DAY = 24 * HOUR
// Halfway through a month's period, whenever the suite runs.
const PERIOD_END = Math.floor(Date.now() / 1000) * 1000 + 15 * DAY
const TRANSACTION = '2000000123456789'

interface Mail {
  to: string
  subject: string
  text: string
}

/** What the stubbed RevenueCat is asked, and what it answers. */
interface Asked {
  url: string
  method: string
  authorization: string | null
}

let sqlite: DatabaseSync
let d1: SqliteD1Database
let env: Env
let asked: Asked[]
let mails: Mail[]
let events = 0
/** RevenueCat's answer per customer id: its subscriptions, or a failure. */
let customers: Map<string, Record<string, unknown>[]>
let failure: (() => Response | Promise<Response>) | null

/** A subscription as REST v2 lists it, the current one unless told not. */
function subscription(
  fields: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    object: 'subscription',
    id: 'sub1ab2c3d4e5',
    customer_id: DEVICE,
    original_customer_id: DEVICE,
    product_id: 'prod1a2b3c4d5e',
    starts_at: PERIOD_END - 30 * DAY,
    current_period_starts_at: PERIOD_END - 30 * DAY,
    current_period_ends_at: PERIOD_END,
    ends_at: PERIOD_END,
    gives_access: true,
    pending_payment: false,
    auto_renewal_status: 'will_renew',
    status: 'active',
    entitlements: {
      object: 'list',
      items: [
        { object: 'entitlement', id: 'entla1b2c3d4e5', lookup_key: 'cloud' },
      ],
      next_page: null,
      url: '/v2/entitlements',
    },
    environment: 'sandbox',
    store: 'app_store',
    store_subscription_identifier: TRANSACTION,
    ownership: 'purchased',
    ...fields,
  }
}

/** The webhook's event for the same period. */
function rcEvent(
  type: string,
  fields: Record<string, unknown> = {},
): { event: Record<string, unknown> } {
  events += 1
  return {
    event: {
      id: `rc-check-${events}`,
      type,
      app_user_id: DEVICE,
      original_app_user_id: DEVICE,
      aliases: [DEVICE],
      product_id: 'mercurypitch_karaoke_monthly',
      entitlement_ids: ['cloud'],
      expiration_at_ms: PERIOD_END,
      environment: 'SANDBOX',
      store: 'APP_STORE',
      transaction_id: TRANSACTION,
      ...fields,
    },
  }
}

function call(
  path: string,
  options: {
    body?: unknown
    method?: string
    token?: string
    authorization?: string
  } = {},
): Promise<Response> {
  const { body, method = 'POST', token } = options
  const authorization =
    options.authorization ?? (token === undefined ? null : `Bearer ${token}`)
  return worker.fetch(
    new Request(`https://api.test${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authorization === null ? {} : { Authorization: authorization }),
      },
      ...(method === 'GET' ? {} : { body: JSON.stringify(body ?? {}) }),
    }),
    env,
    {} as ExecutionContext,
  )
}

const check = (token?: string): Promise<Response> =>
  call('/api/billing/revenuecat/check', { token })

const deliver = (body: unknown): Promise<Response> =>
  call('/api/billing/revenuecat', { body, authorization: WEBHOOK_AUTH })

/** The phone's own anonymous identity, as the native app is at first. */
async function anonymous(
  deviceId = DEVICE,
  deviceSecret = DEVICE_SECRET,
): Promise<string> {
  const response = await call('/api/auth/anonymous', {
    body: { deviceId, deviceSecret },
  })
  expect(response.status).toBe(200)
  return ((await response.json()) as { token: string }).token
}

/** A real account, signed in. */
async function account(email: string): Promise<{ token: string; id: string }> {
  const response = await call('/api/auth/register', {
    body: {
      email,
      password: 'a-long-enough-password-1',
      displayName: 'Check Singer',
    },
  })
  expect(response.status, await response.clone().text()).toBe(200)
  const body = (await response.json()) as {
    token: string
    user: { id: string }
  }
  return { token: body.token, id: body.user.id }
}

async function songsOf(token: string): Promise<Record<string, unknown>> {
  const response = await call('/api/billing/me', { method: 'GET', token })
  expect(response.status).toBe(200)
  return ((await response.json()) as { songs: Record<string, unknown> }).songs
}

function balanceOf(userId: string): number {
  return Number(
    (
      sqlite
        .prepare(
          'SELECT COALESCE(SUM(delta), 0) AS n FROM creditLedger WHERE userId = ?',
        )
        .get(userId) as { n: number }
    ).n,
  )
}

function rowsOf(userId: string): Array<{ delta: number; reason: string }> {
  return (
    sqlite
      .prepare(
        'SELECT delta, reason FROM creditLedger WHERE userId = ? ORDER BY rowid',
      )
      .all(userId) as Array<{ delta: number; reason: string }>
  ).map((row) => ({ delta: Number(row.delta), reason: row.reason }))
}

function entitlementOf(
  userId: string,
): { source: string | null; expiresAt: string | null } | undefined {
  const row = sqlite
    .prepare(
      "SELECT source, expiresAt FROM entitlements WHERE userId = ? AND feature = 'cloud'",
    )
    .get(userId) as
    | { source: string | null; expiresAt: string | null }
    | undefined
  return row === undefined ? undefined : { ...row }
}

/** End the subscription here only, as a lost renewal leaves it. */
function endHere(userId: string): void {
  sqlite
    .prepare('UPDATE entitlements SET expiresAt = ? WHERE userId = ?')
    .run(new Date(Date.now() - HOUR).toISOString(), userId)
}

function ownerMails(): Mail[] {
  return mails.filter((mail) => mail.to === ALERT_ADDRESS)
}

beforeEach(() => {
  for (const level of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, level).mockImplementation(() => undefined)
  }
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  d1 = new SqliteD1Database(sqlite)
  env = {
    DB: d1 as unknown as D1Database,
    JWT_SECRET: 'revenuecat-check-integration-jwt',
    // Registration passes Turnstile only for a local origin with no secret.
    ALLOWED_ORIGINS: 'http://localhost',
    REVENUECAT_WEBHOOK_AUTH: WEBHOOK_AUTH,
    REVENUECAT_ENVIRONMENT: 'SANDBOX',
    REVENUECAT_SECRET_KEY: SECRET_KEY,
    REVENUECAT_PROJECT_ID: PROJECT,
    RESEND_API_KEY: 're_check',
    BILLING_ALERT_EMAIL: ALERT_ADDRESS,
  }
  asked = []
  mails = []
  events = 0
  customers = new Map()
  failure = null
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input)
      if (url === 'https://api.resend.com/emails') {
        const mail = JSON.parse(String(init?.body)) as {
          to: string[]
          subject: string
          text: string
        }
        mails.push({
          to: mail.to[0] ?? '',
          subject: mail.subject,
          text: mail.text,
        })
        return Response.json({ id: `re_${mails.length}` })
      }
      const customer =
        /^https:\/\/api\.revenuecat\.com\/v2\/projects\/[^/]+\/customers\/([^/]+)\/subscriptions\?/.exec(
          url,
        )
      if (customer === null) {
        throw new Error(`unexpected fetch in a test: ${url}`)
      }
      asked.push({
        url,
        method: init?.method ?? 'GET',
        authorization: new Headers(init?.headers).get('Authorization'),
      })
      if (failure !== null) return failure()
      const items = customers.get(decodeURIComponent(customer[1] ?? ''))
      return items === undefined
        ? Response.json({ type: 'resource_missing' }, { status: 404 })
        : Response.json({ object: 'list', items, next_page: null, url: '' })
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('a purchase whose event never came', () => {
  it('gives the period its songs and its end, as the event would have', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])

    const response = await check(token)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ subscribed: true })
    expect(rowsOf(DEVICE)).toEqual([{ delta: 20, reason: 'subscription' }])
    expect(entitlementOf(DEVICE)).toEqual({
      source: 'revenuecat:prod1a2b3c4d5e',
      expiresAt: new Date(PERIOD_END).toISOString(),
    })
    expect(await songsOf(token)).toMatchObject({ left: 20, subscribed: true })
  })

  it("asks RevenueCat about the session's own user, in this deployment's store environment", async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])

    await check(token)

    expect(asked).toEqual([
      {
        url: `https://api.revenuecat.com/v2/projects/${PROJECT}/customers/${DEVICE}/subscriptions?limit=100&environment=sandbox`,
        method: 'GET',
        authorization: `Bearer ${SECRET_KEY}`,
      },
    ])
  })

  it('gives a renewal the same way, on top of what was left', async () => {
    const token = await anonymous()
    await deliver(rcEvent('INITIAL_PURCHASE'))
    endHere(DEVICE)
    customers.set(DEVICE, [
      subscription({
        store_subscription_identifier: '2000000123456790',
        current_period_ends_at: PERIOD_END + 30 * DAY,
      }),
    ])

    expect(await (await check(token)).json()).toEqual({ subscribed: true })

    expect(balanceOf(DEVICE)).toBe(40)
    expect(entitlementOf(DEVICE)?.expiresAt).toBe(
      new Date(PERIOD_END + 30 * DAY).toISOString(),
    )
  })

  it('reads a store id that comes as a number', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [
      subscription({ store_subscription_identifier: 2000000123456789 }),
    ])

    await check(token)
    await deliver(rcEvent('INITIAL_PURCHASE'))

    expect(balanceOf(DEVICE)).toBe(20)
  })
})

describe('one store period is paid once', () => {
  it('when the event comes after the check', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])
    await check(token)

    const late = await deliver(rcEvent('INITIAL_PURCHASE'))

    expect(late.status).toBe(200)
    expect(await late.json()).toMatchObject({ received: true, granted: 0 })
    expect(balanceOf(DEVICE)).toBe(20)
  })

  it('when the event came first and the subscription only ended here', async () => {
    const token = await anonymous()
    await deliver(rcEvent('INITIAL_PURCHASE'))
    endHere(DEVICE)
    customers.set(DEVICE, [subscription()])

    expect(await (await check(token)).json()).toEqual({ subscribed: true })

    expect(balanceOf(DEVICE)).toBe(20)
    expect(entitlementOf(DEVICE)?.expiresAt).toBe(
      new Date(PERIOD_END).toISOString(),
    )
  })

  it('when the event lands between what the check read and what it writes', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])
    justBefore(d1, /INSERT OR IGNORE INTO creditLedger/, () =>
      deliver(rcEvent('INITIAL_PURCHASE')),
    )

    expect((await check(token)).status).toBe(200)

    expect(balanceOf(DEVICE)).toBe(20)
  })

  it('while the next period, by its event, is paid as ever', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])
    await check(token)

    await deliver(
      rcEvent('RENEWAL', {
        transaction_id: '2000000123456790',
        expiration_at_ms: PERIOD_END + 30 * DAY,
      }),
    )

    expect(balanceOf(DEVICE)).toBe(40)
  })

  it('and a refund takes back what is left of it, whoever gave it', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])
    await check(token)
    await deliver(rcEvent('INITIAL_PURCHASE'))

    const refund = await deliver(
      rcEvent('CANCELLATION', { cancel_reason: 'CUSTOMER_SUPPORT' }),
    )

    expect(await refund.json()).toMatchObject({ clawedBack: 20 })
    expect(balanceOf(DEVICE)).toBe(0)
    expect((await songsOf(token)).subscribed).toBe(false)
  })
})

describe('a subscription that moved to another account', () => {
  it("brings an anonymous phone's songs along, once, as the lost transfer would have", async () => {
    await anonymous()
    await deliver(rcEvent('INITIAL_PURCHASE'))
    const singer = await account('moved@example.com')
    customers.set(singer.id, [
      subscription({ customer_id: singer.id, original_customer_id: DEVICE }),
    ])

    expect(await (await check(singer.token)).json()).toEqual({
      subscribed: true,
    })

    expect(balanceOf(DEVICE)).toBe(0)
    expect(entitlementOf(DEVICE)).toBeUndefined()
    expect(await songsOf(singer.token)).toMatchObject({
      left: 20,
      subscribed: true,
    })

    // The transfer, late after all, finds nothing more to move.
    await deliver(
      rcEvent('TRANSFER', {
        transferred_from: [DEVICE],
        transferred_to: [singer.id],
      }),
    )
    expect(balanceOf(singer.id)).toBe(20)
    expect(entitlementOf(singer.id)?.expiresAt).toBe(
      new Date(PERIOD_END).toISOString(),
    )
  })

  it('from a real account takes the subscription, not its songs, and pays no second time', async () => {
    const first = await account('first@example.com')
    await deliver(
      rcEvent('INITIAL_PURCHASE', {
        app_user_id: first.id,
        original_app_user_id: first.id,
        aliases: [first.id],
      }),
    )
    const second = await account('second@example.com')
    customers.set(second.id, [
      subscription({ customer_id: second.id, original_customer_id: first.id }),
    ])

    expect(await (await check(second.token)).json()).toEqual({
      subscribed: true,
    })

    expect(balanceOf(first.id)).toBe(20)
    expect(entitlementOf(first.id)).toBeUndefined()
    expect(balanceOf(second.id)).toBe(0)
    expect(entitlementOf(second.id)?.expiresAt).toBe(
      new Date(PERIOD_END).toISOString(),
    )
  })

  it('pays no second time after the first account was deleted', async () => {
    const first = await account('gone@example.com')
    customers.set(first.id, [subscription({ customer_id: first.id })])
    await check(first.token)
    expect(balanceOf(first.id)).toBe(20)
    // The deletion asks RevenueCat to delete its customer too: not here.
    env = { ...env, REVENUECAT_SECRET_KEY: undefined }
    const deleted = await call('/api/auth/me', {
      method: 'DELETE',
      token: first.token,
    })
    expect(deleted.status).toBe(200)
    env = { ...env, REVENUECAT_SECRET_KEY: SECRET_KEY }

    const second = await account('back@example.com')
    customers.set(second.id, [
      subscription({ customer_id: second.id, original_customer_id: first.id }),
    ])
    expect(await (await check(second.token)).json()).toEqual({
      subscribed: true,
    })

    expect(balanceOf(second.id)).toBe(0)
    expect((await songsOf(second.token)).subscribed).toBe(true)
  })

  it('pays one of two accounts that ask at the same moment', async () => {
    const first = await account('one@example.com')
    const second = await account('two@example.com')
    customers.set(first.id, [subscription({ customer_id: first.id })])
    customers.set(second.id, [subscription({ customer_id: second.id })])
    justBefore(d1, /INSERT OR IGNORE INTO creditLedger/, () =>
      check(second.token),
    )

    expect((await check(first.token)).status).toBe(200)

    expect(balanceOf(first.id) + balanceOf(second.id)).toBe(20)
  })

  it('pays one of two, when the event names one and the check the other', async () => {
    const first = await account('event@example.com')
    const second = await account('check@example.com')
    customers.set(second.id, [subscription({ customer_id: second.id })])
    justBefore(d1, /INSERT OR IGNORE INTO creditLedger/, () =>
      deliver(
        rcEvent('INITIAL_PURCHASE', {
          app_user_id: first.id,
          original_app_user_id: first.id,
          aliases: [first.id],
        }),
      ),
    )

    expect((await check(second.token)).status).toBe(200)

    expect(balanceOf(first.id)).toBe(20)
    expect(balanceOf(second.id)).toBe(0)
    expect((await songsOf(second.token)).subscribed).toBe(true)
  })
})

describe('the check gives nothing', () => {
  it('while the server already says subscribed, and asks nobody', async () => {
    const token = await anonymous()
    await deliver(rcEvent('INITIAL_PURCHASE'))

    const response = await check(token)

    expect(await response.json()).toEqual({ subscribed: true })
    expect(asked).toEqual([])
  })

  it('for a customer RevenueCat never had', async () => {
    const token = await anonymous()

    const response = await check(token)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ subscribed: false })
    expect(rowsOf(DEVICE)).toEqual([])
  })

  it.each([
    ['gives no access', { gives_access: false }],
    [
      'unlocks something else',
      { entitlements: { items: [{ lookup_key: 'other' }] } },
    ],
    ['unlocks nothing', { entitlements: null }],
    ['is from the other store environment', { environment: 'production' }],
    ['was given by hand at RevenueCat', { store: 'promotional' }],
    ['names no store transaction', { store_subscription_identifier: null }],
    ['has no end', { current_period_ends_at: null }],
  ])('for a subscription that %s', async (_, fields) => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription(fields)])

    const response = await check(token)

    expect(await response.json()).toEqual({ subscribed: false })
    expect(rowsOf(DEVICE)).toEqual([])
    expect(entitlementOf(DEVICE)).toBeUndefined()
  })

  it('without a session', async () => {
    const response = await check()

    expect(response.status).toBe(401)
    expect(asked).toEqual([])
  })

  it.each([['REVENUECAT_SECRET_KEY'], ['REVENUECAT_PROJECT_ID']])(
    'while %s is not set, and says so',
    async (name) => {
      const token = await anonymous()
      customers.set(DEVICE, [subscription()])
      env = { ...env, [name]: undefined }

      const response = await check(token)

      expect(response.status).toBe(501)
      expect(asked).toEqual([])
      expect(rowsOf(DEVICE)).toEqual([])
    },
  )

  it.each([
    ['fails', () => new Response('', { status: 500 })],
    ['is over its limit', () => new Response('', { status: 429 })],
    [
      'cannot be reached',
      () => {
        throw new TypeError('network')
      },
    ],
    ['answers something else', () => new Response('<html>')],
  ])('when RevenueCat %s, and can be asked again', async (_, answer) => {
    const token = await anonymous()
    failure = answer

    const response = await check(token)

    expect(response.status).toBe(503)
    expect(rowsOf(DEVICE)).toEqual([])
    failure = null
    customers.set(DEVICE, [subscription()])
    expect(await (await check(token)).json()).toEqual({ subscribed: true })
  })

  it('to a session that asks again and again', async () => {
    const token = await anonymous()
    for (let i = 0; i < 6; i += 1) {
      expect((await check(token)).status).toBe(200)
    }

    const seventh = await check(token)

    expect(seventh.status).toBe(429)
    expect(Number(seventh.headers.get('Retry-After'))).toBeGreaterThan(0)
    expect(asked).toHaveLength(6)
    // Another singer's own asks are not held back by it.
    const other = await anonymous(
      SECOND_DEVICE,
      'rc3Aa2Bb3Cc4Dd5Ee6Ff7Gg8Hh9Ii0Jj1Kk2Ll3Mm4',
    )
    expect((await check(other)).status).toBe(200)
  })
})

describe('on production', () => {
  beforeEach(() => {
    env = { ...env, REVENUECAT_ENVIRONMENT: 'PRODUCTION' }
  })

  it('a paid subscription is asked for and given', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription({ environment: 'production' })])

    expect(await (await check(token)).json()).toEqual({ subscribed: true })

    expect(asked[0]?.url).toContain('environment=production')
    expect(balanceOf(DEVICE)).toBe(20)
  })

  it('a sandbox one gives nothing', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])

    expect(await (await check(token)).json()).toEqual({ subscribed: false })

    expect(rowsOf(DEVICE)).toEqual([])
  })

  it("a store reviewer's sandbox one gives the bounded songs, while a build is in review", async () => {
    env = { ...env, REVENUECAT_SANDBOX_ON_PRODUCTION: 'bounded' }
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])

    expect(await (await check(token)).json()).toEqual({ subscribed: true })

    expect(asked[0]?.url).not.toContain('environment=')
    expect(rowsOf(DEVICE)).toEqual([
      { delta: 20, reason: 'subscription-sandbox' },
    ])
    expect(entitlementOf(DEVICE)?.source).toBe(
      'revenuecat-sandbox:prod1a2b3c4d5e',
    )
    // The event after it gives nothing more.
    await deliver(rcEvent('INITIAL_PURCHASE'))
    expect(balanceOf(DEVICE)).toBe(20)
  })

  describe('the owner', () => {
    const later = (ms: number): number => Date.now() + ms

    beforeEach(async () => {
      const token = await anonymous()
      customers.set(DEVICE, [subscription({ environment: 'production' })])
      await check(token)
      expect(ownerMails()).toEqual([])
    })

    it('hears of a purchase whose event has not come in three hours, once', async () => {
      await reportUnheardPeriods(env, later(4 * HOUR))
      await reportUnheardPeriods(env, later(10 * HOUR))

      expect(ownerMails()).toHaveLength(1)
      const mail = ownerMails()[0]
      expect(mail?.subject).toBe(
        '[MercuryPitch billing] 1 purchase had to be looked up at RevenueCat',
      )
      expect(mail?.text).toContain(TRANSACTION)
      expect(mail?.text).not.toContain(DEVICE)
    })

    it('hears nothing while the event may still come', async () => {
      await reportUnheardPeriods(env, later(2 * HOUR))

      expect(ownerMails()).toEqual([])
    })

    it('hears nothing when the event came late', async () => {
      await deliver(rcEvent('INITIAL_PURCHASE', { environment: 'PRODUCTION' }))

      await reportUnheardPeriods(env, later(4 * HOUR))

      expect(ownerMails()).toEqual([])
    })

    it('hears of it from the six-hourly run', async () => {
      vi.useFakeTimers({ toFake: ['Date'], now: later(4 * HOUR) })
      try {
        await worker.scheduled(
          { cron: '17 */6 * * *' } as ScheduledController,
          env,
          {} as ExecutionContext,
        )
      } finally {
        vi.useRealTimers()
      }

      expect(ownerMails()).toHaveLength(1)
    })
  })

  it('a key without the permission mails the owner, once a day', async () => {
    const token = await anonymous()
    failure = () => new Response('', { status: 403 })

    expect((await check(token)).status).toBe(503)
    expect((await check(token)).status).toBe(503)

    expect(ownerMails()).toHaveLength(1)
    expect(ownerMails()[0]?.text).toContain(
      'customer_information:subscriptions:read',
    )
  })
})

describe('on dev', () => {
  it('an event that never came mails nobody', async () => {
    const token = await anonymous()
    customers.set(DEVICE, [subscription()])
    await check(token)

    await reportUnheardPeriods(env, Date.now() + 4 * HOUR)

    expect(ownerMails()).toEqual([])
  })
})
