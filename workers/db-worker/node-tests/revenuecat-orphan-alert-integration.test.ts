// @vitest-environment node
//
// ── A store charge that names no account mails the owner ─────────────
//
// Deleting an account cancels no store subscription: Apple or Google keeps
// billing until the person cancels it with them. The renewal that follows
// reaches POST /api/billing/revenuecat naming an id no account here has, and
// changes nothing, as before. On production it now also mails the owner, once
// per event, with what RevenueCat sent and the ids it named: money moved for
// a customer this service no longer knows.
//
// Only a charge (INITIAL_PURCHASE, RENEWAL), only in the deployment's own
// store environment, and only on production. Real SQLite with every
// migration, through the worker's own fetch; Resend is stubbed.

import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import { applyMigrations, justBefore, SqliteD1Database } from './sqlite-d1'

const WEBHOOK_AUTH = 'Bearer revenuecat-orphan-alert-secret'
const ALERT_ADDRESS = 'owner-alerts@example.test'
const ERASED = '00000000-0000-4000-8000-0000000e4a5e'
const ANONYMOUS = '$RCAnonymousID:5a1d0c0ffee'
const ACCOUNT = '00000000-0000-4000-8000-00000000acc7'
const PERIOD_END = Math.floor(Date.now() / 1000) * 1000 + 30 * 86_400_000

interface Mail {
  to: string
  subject: string
  text: string
}

let sqlite: DatabaseSync
let d1: SqliteD1Database
let env: Env
let mails: Mail[]
let logs: string[]
let events = 0

/** A RevenueCat event, in the shape its webhook sends (api_version 1.0),
 *  a production charge for the erased account unless `fields` says not. */
function rcEvent(
  type: string,
  fields: Record<string, unknown> = {},
): { api_version: string; event: Record<string, unknown> } {
  events += 1
  return {
    api_version: '1.0',
    event: {
      id: `rc-orphan-${events}`,
      type,
      app_user_id: ERASED,
      original_app_user_id: ERASED,
      aliases: [ERASED],
      product_id: 'mercurypitch_karaoke_monthly',
      entitlement_ids: ['cloud'],
      period_type: 'NORMAL',
      expiration_at_ms: PERIOD_END,
      environment: 'PRODUCTION',
      store: 'PLAY_STORE',
      ...fields,
    },
  }
}

function deliver(body: unknown): Promise<Response> {
  return worker.fetch(
    new Request('https://api.test/api/billing/revenuecat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: WEBHOOK_AUTH,
      },
      body: JSON.stringify(body),
    }),
    env,
    {} as ExecutionContext,
  )
}

function seedAccount(id: string): void {
  const now = new Date().toISOString()
  sqlite
    .prepare(
      `INSERT INTO users (id, createdAt, updatedAt, authProvider, email, emailVerified, tokenVersion)
       VALUES (?, ?, ?, 'password', 'kept@example.test', 1, 1)`,
    )
    .run(id, now, now)
}

function ownerMails(): Mail[] {
  return mails.filter((mail) => mail.to === ALERT_ADDRESS)
}

function ledgerRows(): number {
  return Number(
    (
      sqlite.prepare('SELECT COUNT(*) AS n FROM creditLedger').get() as {
        n: number
      }
    ).n,
  )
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
    JWT_SECRET: 'revenuecat-orphan-alert-jwt',
    ALLOWED_ORIGINS: 'http://localhost',
    REVENUECAT_WEBHOOK_AUTH: WEBHOOK_AUTH,
    // The prod deployment (wrangler.jsonc). Unset would mean the same.
    REVENUECAT_ENVIRONMENT: 'PRODUCTION',
    RESEND_API_KEY: 're_orphan_alert',
    BILLING_ALERT_EMAIL: ALERT_ADDRESS,
  }
  mails = []
  events = 0
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : String(input)
      if (url !== 'https://api.resend.com/emails') {
        throw new Error(`unexpected fetch in a test: ${url}`)
      }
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
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('a production charge for an id no account has', () => {
  it('answers 200, grants nothing, and mails the owner the type, product, store and ids', async () => {
    const response = await deliver(rcEvent('RENEWAL', { id: 'rc-renewal-1' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ ignored: 'unknown user' })
    expect(ledgerRows()).toBe(0)
    expect(ownerMails()).toEqual([
      {
        to: ALERT_ADDRESS,
        subject:
          '[MercuryPitch billing] RENEWAL for an account that is not here',
        text: [
          'RevenueCat sent RENEWAL for a customer no account here has. No songs were granted.',
          '',
          'Event: rc-renewal-1',
          'Store: PLAY_STORE',
          'Product: mercurypitch_karaoke_monthly',
          'Environment: PRODUCTION',
          `App User IDs: ${ERASED}`,
          '',
          "Deleting an account does not cancel its store subscription. A Google Play one can be canceled through RevenueCat's API, or ended with a refund from the customer's page. An App Store one cannot be canceled for the person: they cancel it in their Apple account.",
        ].join('\n'),
      },
    ])
  })

  it('mails no email address and no name', async () => {
    await deliver(rcEvent('RENEWAL'))

    expect(ownerMails()).toHaveLength(1)
    expect(ownerMails()[0]?.text).not.toContain('@')
  })

  it('mails nothing more when the renewal is delivered again', async () => {
    const renewal = rcEvent('RENEWAL')

    await deliver(renewal)
    const again = await deliver(renewal)

    expect(await again.json()).toMatchObject({ duplicate: true })
    expect(ownerMails()).toHaveLength(1)
  })

  it('mails once when the same renewal is delivered twice at once', async () => {
    const renewal = rcEvent('RENEWAL')
    justBefore(d1, /INSERT OR IGNORE INTO billingEvents/, () =>
      deliver(renewal),
    )

    const first = await deliver(renewal)

    expect(first.status).toBe(200)
    expect(ownerMails()).toHaveLength(1)
  })

  it('mails the owner for an initial purchase too', async () => {
    await deliver(rcEvent('INITIAL_PURCHASE'))

    expect(ownerMails().map((mail) => mail.subject)).toEqual([
      '[MercuryPitch billing] INITIAL_PURCHASE for an account that is not here',
    ])
  })

  it('mails the owner when it names only RevenueCat anonymous ids', async () => {
    await deliver(
      rcEvent('RENEWAL', {
        app_user_id: ANONYMOUS,
        original_app_user_id: ANONYMOUS,
        aliases: [ANONYMOUS],
      }),
    )

    expect(ownerMails().map((mail) => mail.text)).toEqual([
      expect.stringContaining(`App User IDs: ${ANONYMOUS}`),
    ])
  })
})

describe('no mail', () => {
  it('for an expiration of an id no account has', async () => {
    const response = await deliver(rcEvent('EXPIRATION'))

    expect(response.status).toBe(200)
    expect(ownerMails()).toEqual([])
  })

  it('for a sandbox purchase production takes during a store review', async () => {
    env = { ...env, REVENUECAT_SANDBOX_ON_PRODUCTION: 'bounded' }

    const response = await deliver(
      rcEvent('INITIAL_PURCHASE', { environment: 'SANDBOX' }),
    )

    expect(await response.json()).toMatchObject({
      sandbox: true,
      ignored: 'unknown user',
    })
    expect(ownerMails()).toEqual([])
  })

  it('for a charge from the other store environment', async () => {
    const response = await deliver(
      rcEvent('RENEWAL', { environment: 'SANDBOX' }),
    )

    expect(await response.json()).toMatchObject({
      ignored: 'another store environment',
    })
    expect(ownerMails()).toEqual([])
  })

  it('on the development worker, which logs the unknown charge instead', async () => {
    env = { ...env, REVENUECAT_ENVIRONMENT: 'SANDBOX' }

    await deliver(
      rcEvent('RENEWAL', { id: 'rc-dev-renewal', environment: 'SANDBOX' }),
    )

    expect(ownerMails()).toEqual([])
    expect(logs).toContain(
      '[billing] revenuecat rc-dev-renewal (RENEWAL): unknown user',
    )
  })

  it('for a renewal of an account that exists', async () => {
    seedAccount(ACCOUNT)

    const response = await deliver(
      rcEvent('RENEWAL', {
        app_user_id: ACCOUNT,
        original_app_user_id: ACCOUNT,
        aliases: [ACCOUNT],
      }),
    )

    expect(await response.json()).toMatchObject({ granted: expect.any(Number) })
    expect(ownerMails()).toEqual([])
  })
})
