// ============================================================
// Diagnostics sweep unit tests — D1 checks, Cloudflare APIs, Axiom, alerts,
// the second try of a check that could not be run
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Env } from './auth'
import { alertMeaning } from './diagnostics-alert-words'
import { ALERT_COOLDOWN_MS, DIAGNOSTICS_SWEEP_CRON, handleDiagnosticsSweepAdmin, runDiagnosticsSweep, } from './diagnostics-sweep'

const FIXED_NOW = Date.parse('2026-12-30T16:15:00.000Z')
const SWEEP_MS = 15 * 60_000

/** Stands in for the pause before a check's second try. */
const noPause = (): Promise<void> => Promise.resolve()

interface QueryResponses {
  purchase?: number | Error
  unverifiedMfa?: number | Error
  adminKeyStrict?: number | Error
  adminRefused?: number | Error
  twofaRateLimit?: number | Error
  authRateLimit?: number | Error
  alertState?: Map<string, string> | Error
}

function makeMockDb(responses: QueryResponses = {}): D1Database {
  const alertState =
    responses.alertState instanceof Error
      ? responses.alertState
      : (responses.alertState ?? new Map<string, string>())
  const resolveValue = (value: number | Error | undefined): { n: number } => {
    if (value instanceof Error) throw value
    return { n: value ?? 0 }
  }

  return {
    prepare(sql: string) {
      let bound: unknown[] = []
      const statement = {
        bind(...values: unknown[]) {
          bound = values
          return statement
        },
        async first() {
          if (sql.includes('FROM diagnosticsAlertState')) {
            if (alertState instanceof Error) throw alertState
            const name = String(bound[0] ?? '')
            const ts = alertState.get(name)
            return ts === undefined ? null : { lastAlertedAt: ts }
          }
          if (sql.includes('FROM creditLedger')) {
            return resolveValue(responses.purchase)
          }
          if (sql.includes('JOIN users u')) {
            return resolveValue(responses.unverifiedMfa)
          }
          if (sql.includes("IN ('admin_key'")) {
            return resolveValue(responses.adminKeyStrict)
          }
          if (sql.includes("IN ('rejected'")) {
            return resolveValue(responses.adminRefused)
          }
          if (sql.includes("endpoint = '2fa'")) {
            return resolveValue(responses.twofaRateLimit)
          }
          if (sql.includes('endpoint IN')) {
            return resolveValue(responses.authRateLimit)
          }
          return { n: 0 }
        },
        async all() {
          if (!sql.includes('FROM diagnosticsAlertState')) {
            throw new Error(`Unexpected all(): ${sql}`)
          }
          if (alertState instanceof Error) throw alertState
          return {
            results: bound.map(String).flatMap((checkName) => {
              const lastAlertedAt = alertState.get(checkName)
              return lastAlertedAt === undefined
                ? []
                : [{ checkName, lastAlertedAt }]
            }),
          }
        },
        async run() {
          if (sql.includes('INSERT OR IGNORE INTO diagnosticsAlertState')) {
            if (alertState instanceof Error) throw alertState
            const name = String(bound[0] ?? '')
            if (alertState.has(name)) {
              return { success: true, meta: { changes: 0 } }
            }
            alertState.set(name, String(bound[1] ?? ''))
            return { success: true, meta: { changes: 1 } }
          }
          if (sql.includes('INTO diagnosticsAlertState')) {
            if (alertState instanceof Error) throw alertState
            const name = String(bound[0] ?? '')
            const ts = String(bound[1] ?? '')
            const cutoff = String(bound[3] ?? '')
            const existing = alertState.get(name)
            if (existing !== undefined && cutoff !== '' && existing > cutoff) {
              return { success: true, meta: { changes: 0 } }
            }
            alertState.set(name, ts)
            return { success: true, meta: { changes: 1 } }
          }
          if (
            sql.includes('DELETE FROM diagnosticsAlertState') &&
            !(alertState instanceof Error)
          ) {
            const name = String(bound[0] ?? '')
            const ts = sql.includes('lastAlertedAt = ?')
              ? String(bound[1] ?? '')
              : alertState.get(name)
            if (alertState.has(name) && alertState.get(name) === ts) {
              alertState.delete(name)
              return { success: true, meta: { changes: 1 } }
            }
            return { success: true, meta: { changes: 0 } }
          }
          return { success: true, meta: { changes: 1 } }
        },
      }
      return statement
    },
  } as unknown as D1Database
}

function baseEnv(overrides: Partial<Env> = {}): Env {
  return {
    DB: makeMockDb(),
    ...overrides,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('runDiagnosticsSweep', () => {
  it('exports the 15-minute cron expression and 24-hour alert cooldown', () => {
    expect(DIAGNOSTICS_SWEEP_CRON).toBe('*/15 * * * *')
    expect(ALERT_COOLDOWN_MS).toBe(86_400_000)
  })

  it('publishes strictly aggregate zero-PII check summaries to Axiom when token and dataset are set', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const axiomPayloads: unknown[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes('/v1/ingest/ops-telemetry')) {
          axiomPayloads.push(JSON.parse(String(init?.body ?? '[]')))
          return new Response('', { status: 200 })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const report = await runDiagnosticsSweep(
      baseEnv({
        AXIOM_API_TOKEN: 'xaat-test',
        AXIOM_DATASET: 'ops-telemetry',
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
      }),
      FIXED_NOW,
    )

    expect(report.ts).toBe('2026-12-30T16:15:00.000Z')
    expect(report.issueCount).toBe(0)
    expect(report.errorCount).toBe(0)
    expect(report.axiomDelivered).toBe(true)
    expect(report.alertSent).toBe(false)

    const byName = new Map(report.checks.map((c) => [c.name, c]))
    expect(byName.get('purchase_without_billing_event')?.status).toBe('ok')
    expect(byName.get('unverified_mfa_accounts')?.status).toBe('ok')
    expect(byName.get('admin_key_under_strict')?.status).toBe('skipped')
    expect(byName.get('admin_refused_burst')?.status).toBe('ok')
    expect(byName.get('auth_ratelimit_surge')?.status).toBe('ok')
    expect(byName.get('audit_log_sensitive_actions')?.status).toBe('skipped')
    expect(byName.get('d1_rows_read_spike')?.status).toBe('skipped')

    expect(axiomPayloads).toHaveLength(1)
    const sent = axiomPayloads[0] as Array<Record<string, unknown>>
    expect(sent[0]).toEqual({
      _time: '2026-12-30T16:15:00.000Z',
      checkedAt: '2026-12-30T16:15:00.000Z',
      check: 'diagnostics_heartbeat',
      ok: true,
      count: 7,
      issueCount: 0,
      errorCount: 0,
      okCount: 4,
      skippedCount: 3,
    })
    for (const item of sent.slice(1)) {
      expect(Object.keys(item).sort()).toEqual([
        '_time',
        'check',
        'checkedAt',
        'count',
        'ok',
        'status',
      ])
    }
  })

  it('skips Axiom delivery when AXIOM_DATASET is omitted', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const report = await runDiagnosticsSweep(
      baseEnv({ AXIOM_API_TOKEN: 'xaat-only-token' }),
      FIXED_NOW,
    )

    expect(report.axiomDelivered).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('gracefully skips D1 checks when tables are absent in partial test schemas', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const report = await runDiagnosticsSweep(
      baseEnv({
        ACCESS_STRICT: '1',
        DB: makeMockDb({
          purchase: new Error('SQLITE_ERROR: no such table: creditLedger'),
          unverifiedMfa: new Error('no such table: webauthnCredentials'),
          adminKeyStrict: new Error('no such table: adminRequestLog'),
          adminRefused: new Error('no such table: adminRequestLog'),
          twofaRateLimit: new Error('no such table: auth_ratelimit'),
        }),
      }),
      FIXED_NOW,
    )

    expect(report.issueCount).toBe(0)
    expect(report.errorCount).toBe(0)
    expect(report.checks.every((check) => check.status === 'skipped')).toBe(
      true,
    )
  })

  it('keeps admin_refused_burst and auth_ratelimit_surge informational and never emails the owner for them', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const report = await runDiagnosticsSweep(
      baseEnv({
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: makeMockDb({
          adminRefused: 12,
          twofaRateLimit: 4,
          authRateLimit: 20,
        }),
      }),
      FIXED_NOW,
    )

    expect(report.issueCount).toBe(2)
    expect(report.alertSent).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
    const refused = report.checks.find((c) => c.name === 'admin_refused_burst')
    const surge = report.checks.find((c) => c.name === 'auth_ratelimit_surge')
    expect(refused?.notifyOwner).toBe(false)
    expect(surge?.notifyOwner).toBe(false)
  })

  it('labels operator alerts by environment (prod/dev/local) and excludes informational metrics', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const sentMails: Array<{ subject: string; text: string; to: string[] }> = []

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes('api.resend.com/emails')) {
          sentMails.push(
            JSON.parse(String(init?.body ?? '{}')) as {
              subject: string
              text: string
              to: string[]
            },
          )
          return Response.json({ id: 'mail-1' })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const report = await runDiagnosticsSweep(
      baseEnv({
        ACCESS_STRICT: '1',
        PUBLIC_API_ORIGIN: 'https://api.mercurypitch.com',
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: makeMockDb({
          purchase: 2,
          unverifiedMfa: 1,
          adminKeyStrict: 1,
          adminRefused: 5,
          twofaRateLimit: 2,
          authRateLimit: 3,
        }),
      }),
      FIXED_NOW,
    )

    expect(report.issueCount).toBe(5)
    expect(report.alertSent).toBe(true)
    expect(sentMails).toHaveLength(1)
    expect(sentMails[0]?.subject).toBe(
      '[MercuryPitch ops] [prod] Diagnostics sweep flagged 3 items',
    )
    expect(sentMails[0]?.text).toContain(
      '[prod] Periodic diagnostics sweep completed at 2026-12-30T16:15:00.000Z.',
    )
    expect(sentMails[0]?.text).toContain('purchase_without_billing_event')
    expect(sentMails[0]?.text).toContain('unverified_mfa_accounts')
    expect(sentMails[0]?.text).toContain('admin_key_under_strict')
    expect(sentMails[0]?.text).not.toContain('admin_refused_burst')
    expect(sentMails[0]?.text).not.toContain('auth_ratelimit_surge')
  })

  it('tracks per-check sweep_check_error cooldown keys independently so a second failing check still alerts', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const alertState = new Map<string, string>()
    const sentMails: Array<{ subject: string; text: string }> = []

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes('api.resend.com/emails')) {
          sentMails.push(
            JSON.parse(String(init?.body ?? '{}')) as {
              subject: string
              text: string
            },
          )
          return Response.json({ id: `mail-${sentMails.length}` })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const sweep = (
      at: number,
      failing: Pick<QueryResponses, 'purchase' | 'unverifiedMfa'>,
    ) =>
      runDiagnosticsSweep(
        baseEnv({
          PUBLIC_API_ORIGIN: 'https://api-dev.mercurypitch.com',
          RESEND_API_KEY: 're_test',
          BILLING_ALERT_EMAIL: 'ops@example.com',
          DB: makeMockDb({ ...failing, alertState }),
        }),
        FIXED_NOW + at * SWEEP_MS,
        noPause,
      )
    const purchase = new Error('D1 query error')
    const unverifiedMfa = new Error('D1 lock timeout')

    // Two sweeps without the purchase check: the second one mails.
    expect((await sweep(0, { purchase })).alertSent).toBe(false)
    const second = await sweep(1, { purchase, unverifiedMfa })
    expect(second.errorCount).toBe(2)
    expect(second.alertSent).toBe(true)
    expect(sentMails[0]?.subject).toContain('[dev]')
    expect(sentMails[0]?.text).toContain(
      'sweep_check_error:purchase_without_billing_event',
    )
    expect(sentMails[0]?.text).not.toContain(
      'sweep_check_error:unverified_mfa_accounts',
    )

    // The third finds both failing: the cooldown holds the purchase check
    // back, and the other one, failing for the second time now, mails.
    const third = await sweep(2, { purchase, unverifiedMfa })
    expect(third.alertSent).toBe(true)
    expect(sentMails).toHaveLength(2)
    expect(sentMails[1]?.text).toContain(
      'sweep_check_error:unverified_mfa_accounts',
    )
    expect(sentMails[1]?.text).not.toContain(
      'sweep_check_error:purchase_without_billing_event',
    )
  })

  it('skips email alerts and logs a warning when diagnosticsAlertState table is missing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const report = await runDiagnosticsSweep(
      baseEnv({
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: makeMockDb({
          unverifiedMfa: 1,
          alertState: new Error('no such table: diagnosticsAlertState'),
        }),
      }),
      FIXED_NOW,
    )

    expect(report.issueCount).toBe(1)
    expect(report.alertSent).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"diagnostics_alert_state_missing"'),
    )
  })

  it('sends zero emails and logs an error when claiming alert cooldown fails in D1', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const report = await runDiagnosticsSweep(
      baseEnv({
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: makeMockDb({
          unverifiedMfa: 1,
          alertState: new Error('D1_ERROR: database is locked'),
        }),
      }),
      FIXED_NOW,
    )

    expect(report.issueCount).toBe(1)
    expect(report.alertSent).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(errSpy).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"diagnostics_alert_claim_failed"'),
    )
  })

  it('releases claimed cooldowns when Resend returns 500 so the next sweep retries and delivers', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const alertState = new Map<string, string>()
    let resendAttempts = 0

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('api.resend.com/emails')) {
          resendAttempts += 1
          if (resendAttempts === 1) {
            return new Response('upstream failure', { status: 500 })
          }
          return Response.json({ id: 'mail-retry-ok' })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const env = baseEnv({
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
      DB: makeMockDb({ unverifiedMfa: 1, alertState }),
    })

    const first = await runDiagnosticsSweep(env, FIXED_NOW)
    expect(first.alertSent).toBe(false)
    expect(alertState.size).toBe(0)

    const second = await runDiagnosticsSweep(env, FIXED_NOW + 15 * 60_000)
    expect(second.alertSent).toBe(true)
    expect(resendAttempts).toBe(2)
    expect(alertState.has('unverified_mfa_accounts')).toBe(true)
  })

  it('still emails earlier claimed items if a later cooldown claim throws mid-loop', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const sentMails: Array<{ text: string }> = []
    let claimCalls = 0

    const partialFailDb = {
      prepare(sql: string) {
        let bound: unknown[] = []
        const statement = {
          bind(...values: unknown[]) {
            bound = values
            return statement
          },
          async all() {
            return { results: [] }
          },
          async first() {
            if (sql.includes('FROM creditLedger')) return { n: 1 }
            if (sql.includes('JOIN users u')) return { n: 1 }
            return { n: 0 }
          },
          async run() {
            if (sql.includes('INTO diagnosticsAlertState')) {
              claimCalls += 1
              if (claimCalls === 2) {
                throw new Error('D1_ERROR: transient write timeout')
              }
              return { success: true, meta: { changes: 1 } }
            }
            return { success: true, meta: { changes: 1 }, bound }
          },
        }
        return statement
      },
    } as unknown as D1Database

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes('api.resend.com/emails')) {
          sentMails.push(
            JSON.parse(String(init?.body ?? '{}')) as { text: string },
          )
          return Response.json({ id: 'mail-partial' })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const report = await runDiagnosticsSweep(
      baseEnv({
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: partialFailDb,
      }),
      FIXED_NOW,
    )

    expect(report.alertSent).toBe(true)
    expect(sentMails).toHaveLength(1)
    expect(sentMails[0]?.text).toContain('purchase_without_billing_event')
    expect(sentMails[0]?.text).not.toContain('unverified_mfa_accounts')
    expect(errSpy).toHaveBeenCalledWith(
      expect.stringContaining('"diagEvent":"diagnostics_alert_claim_failed"'),
    )
  })

  it('enforces 24-hour per-condition cooldown across repeated sweeps', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const alertState = new Map<string, string>()
    let mailCount = 0

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('api.resend.com/emails')) {
          mailCount += 1
          return Response.json({ id: `mail-${mailCount}` })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const env = baseEnv({
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
      DB: makeMockDb({ unverifiedMfa: 1, alertState }),
    })

    for (let i = 0; i < 96; i += 1) {
      await runDiagnosticsSweep(env, FIXED_NOW + i * 15 * 60_000)
    }
    expect(mailCount).toBe(1)

    await runDiagnosticsSweep(env, FIXED_NOW + ALERT_COOLDOWN_MS)
    expect(mailCount).toBe(2)
  })

  it('flags TimeTravel and backup deletes (annotating near backup create), ignores preview deletes, and queries date_geq/date_leq', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    let capturedGraphqlBody: {
      query: string
      variables: Record<string, string>
    } | null = null

    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.includes('/audit_logs?')) {
          return Response.json({
            success: true,
            result: [
              {
                // Non-destructive backup create is ignored itself, and annotates nearby sensitive events.
                when: '2026-12-30T16:05:00.000Z',
                action: { type: 'create' },
                resource: {
                  type: 'd1',
                  id: '00000000-0000-4000-8000-000000000002',
                },
                newValueJson:
                  '{"database_name":"mercurypitch-db-backup-20261231"}',
              },
              {
                // Preview DB deletion remains ignored.
                action: { type: 'delete' },
                resource: {
                  type: 'd1',
                  id: '11111111-2222-3333-4444-555555555555',
                },
                oldValueJson: '{"database_name":"mercurypitch-db-preview"}',
              },
              {
                when: '2026-12-30T16:08:00.000Z',
                action: { type: 'delete' },
                resource: {
                  type: 'd1',
                  id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
                },
                newValueJson:
                  '{"database_name":"mercurypitch-db-backup-20261230"}',
              },
              {
                action: { type: 'TimeTravel' },
                resource: {
                  type: 'd1',
                  id: '00000000-0000-4000-8000-000000000001',
                },
                newValueJson: '{"database_name":"mercurypitch-db"}',
              },
            ],
          })
        }
        if (url.endsWith('/client/v4/graphql')) {
          capturedGraphqlBody = JSON.parse(String(init?.body ?? '{}')) as {
            query: string
            variables: Record<string, string>
          }
          return Response.json({
            data: {
              viewer: {
                accounts: [
                  {
                    d1AnalyticsAdaptiveGroups: [
                      { sum: { rowsRead: 120_000, rowsWritten: 400 } },
                      { sum: { rowsRead: 90_000, rowsWritten: 250 } },
                    ],
                  },
                ],
              },
            },
          })
        }
        throw new Error(`Unexpected fetch: ${url}`)
      },
    )
    vi.stubGlobal('fetch', fetchMock)

    const report = await runDiagnosticsSweep(
      baseEnv({
        CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
        CF_ACCOUNT_ID: 'acct-123',
        CF_D1_DATABASE_ID: 'db-456',
        DIAGNOSTICS_D1_ROWS_READ_WARN: '200000',
      }),
      FIXED_NOW,
    )

    const audit = report.checks.find(
      (c) => c.name === 'audit_log_sensitive_actions',
    )
    const volume = report.checks.find((c) => c.name === 'd1_rows_read_spike')
    expect(audit).toMatchObject({
      status: 'issue',
      count: 2,
      detail:
        '2 sensitive D1 audit actions in sweep: delete [near backup create], timetravel',
    })
    expect(volume).toMatchObject({
      status: 'issue',
      count: 210_000,
      metrics: { rowsRead: 210_000, rowsWritten: 650, warnThreshold: 200_000 },
    })
    expect(capturedGraphqlBody).not.toBeNull()
    expect(capturedGraphqlBody!.query).toContain('date_geq: $startDate')
    expect(capturedGraphqlBody!.query).toContain('date_leq: $endDate')
    expect(capturedGraphqlBody!.variables).toEqual({
      accountTag: 'acct-123',
      databaseId: 'db-456',
      startDate: '2026-12-30',
      endDate: '2026-12-30',
    })
    expect(report.issueCount).toBe(2)
  })

  it('never suppresses primary DB exports or backup deletions, labels near-backup-create, and notes full 100-entry pages', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    // Export + backup create within 10m: NEVER suppressed; annotated with [near backup create].
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('/audit_logs?')) {
          return Response.json({
            success: true,
            result: [
              {
                id: 'cf-exp-release',
                when: '2026-12-30T16:05:00.000Z',
                action: { type: 'export' },
                resource: {
                  type: 'd1',
                  id: '00000000-0000-4000-8000-000000000001',
                },
                newValueJson: '{"database_name":"mercurypitch-db"}',
              },
              {
                id: 'cf-create-backup',
                when: '2026-12-30T16:06:30.000Z',
                action: { type: 'create' },
                resource: {
                  type: 'd1',
                  id: '00000000-0000-4000-8000-000000000002',
                },
                newValueJson:
                  '{"database_name":"mercurypitch-db-backup-12345-1"}',
              },
              {
                id: 'cf-del-backup',
                when: '2026-12-30T16:12:00.000Z',
                action: { type: 'delete' },
                resource: {
                  type: 'd1',
                  id: '00000000-0000-4000-8000-000000000003',
                },
                newValueJson:
                  '{"database_name":"mercurypitch-db-backup-12344-1"}',
              },
            ],
          })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const nearBackup = await runDiagnosticsSweep(
      baseEnv({
        CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
        CF_ACCOUNT_ID: 'acct-123',
      }),
      FIXED_NOW,
    )
    expect(
      nearBackup.checks.find((c) => c.name === 'audit_log_sensitive_actions'),
    ).toMatchObject({
      status: 'issue',
      count: 2,
      notifyOwner: true,
      detail:
        '2 sensitive D1 audit actions in sweep: delete [near backup create], export [near backup create]',
    })

    // Standalone export (no backup create) -> issue without annotation.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('/audit_logs?')) {
          return Response.json({
            success: true,
            result: [
              {
                id: 'cf-exp-solo',
                when: '2026-12-30T16:10:00.000Z',
                action: { type: 'export' },
                resource: {
                  type: 'd1',
                  id: '00000000-0000-4000-8000-000000000001',
                },
                newValueJson: '{"database_name":"mercurypitch-db"}',
              },
            ],
          })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const standalone = await runDiagnosticsSweep(
      baseEnv({
        CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
        CF_ACCOUNT_ID: 'acct-123',
      }),
      FIXED_NOW,
    )
    expect(
      standalone.checks.find((c) => c.name === 'audit_log_sensitive_actions'),
    ).toMatchObject({
      status: 'issue',
      count: 1,
      detail: '1 sensitive D1 audit action in sweep: export',
    })

    // Full page of 100 entries surfaces truncation note in detail.
    const hundredEntries = Array.from({ length: 100 }, (_, i) => ({
      id: `cf-noise-${i}`,
      when: '2026-12-30T16:00:00.000Z',
      action: { type: 'query' },
      resource: { type: 'd1', id: '00000000-0000-4000-8000-000000000001' },
    }))
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).includes('/audit_logs?')) {
          return Response.json({ success: true, result: hundredEntries })
        }
        throw new Error(`Unexpected fetch: ${String(input)}`)
      }),
    )

    const fullPage = await runDiagnosticsSweep(
      baseEnv({
        CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
        CF_ACCOUNT_ID: 'acct-123',
      }),
      FIXED_NOW,
    )
    expect(
      fullPage.checks.find((c) => c.name === 'audit_log_sensitive_actions'),
    ).toMatchObject({
      status: 'ok',
      count: 0,
      detail: '0 sensitive D1 audit actions in sweep (page full: 100 entries)',
    })
  })

  it('deduplicates audit log alerts per entry ID so distinct same-day events still email', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const alertState = new Map<string, string>()
    const sentMails: Array<{ subject: string; text: string }> = []
    let currentAuditResult: unknown[] = [
      {
        id: 'cf-audit-evt-1',
        when: '2026-12-30T16:10:00.000Z',
        action: { type: 'TimeTravel' },
        resource: { type: 'd1', id: 'db-prod-uuid' },
        newValueJson: '{"database_name":"mercurypitch-db"}',
      },
    ]

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.includes('/audit_logs?')) {
          return Response.json({ success: true, result: currentAuditResult })
        }
        if (url.includes('api.resend.com/emails')) {
          sentMails.push(
            JSON.parse(String(init?.body ?? '{}')) as {
              subject: string
              text: string
            },
          )
          return Response.json({ id: `mail-${sentMails.length}` })
        }
        throw new Error(`Unexpected fetch: ${url}`)
      }),
    )

    const env = baseEnv({
      PUBLIC_API_ORIGIN: 'https://api.mercurypitch.com',
      CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
      CF_ACCOUNT_ID: 'acct-123',
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
      DB: makeMockDb({ alertState }),
    })

    // Sweep 1: evt-1 alerts.
    const s1 = await runDiagnosticsSweep(env, FIXED_NOW)
    expect(s1.alertSent).toBe(true)
    expect(sentMails).toHaveLength(1)
    expect(sentMails[0]?.text).toContain(
      'audit_log_sensitive_actions:cf-audit-evt-1',
    )

    // Sweep 2 (15m later): same evt-1 is suppressed by cooldown.
    const s2 = await runDiagnosticsSweep(env, FIXED_NOW + 15 * 60_000)
    expect(s2.alertSent).toBe(false)
    expect(sentMails).toHaveLength(1)

    // Sweep 3 (2h later): a distinct evt-2 arrives same UTC day -> alerts immediately.
    currentAuditResult = [
      {
        id: 'cf-audit-evt-2',
        when: '2026-12-30T18:10:00.000Z',
        action: { type: 'export' },
        resource: { type: 'd1', id: 'db-prod-uuid' },
        newValueJson: '{"database_name":"mercurypitch-db"}',
      },
    ]
    const s3 = await runDiagnosticsSweep(env, FIXED_NOW + 2 * 60 * 60_000)
    expect(s3.alertSent).toBe(true)
    expect(sentMails).toHaveLength(2)
    expect(sentMails[1]?.text).toContain(
      'audit_log_sensitive_actions:cf-audit-evt-2',
    )

    // Sweep 4 (4h later): 5 distinct events in one page cap to at most 3 alert items in 1 email.
    currentAuditResult = [1, 2, 3, 4, 5].map((n) => ({
      id: `cf-audit-burst-${n}`,
      when: '2026-12-30T20:10:00.000Z',
      action: { type: 'export' },
      resource: { type: 'd1', id: 'db-prod-uuid' },
      newValueJson: '{"database_name":"mercurypitch-db"}',
    }))
    const s4 = await runDiagnosticsSweep(env, FIXED_NOW + 4 * 60 * 60_000)
    expect(s4.alertSent).toBe(true)
    expect(sentMails).toHaveLength(3)
    expect(sentMails[2]?.subject).toContain('flagged 3 items')
    expect(sentMails[2]?.text).toContain(
      '5 sensitive D1 audit actions in sweep',
    )
    expect(
      sentMails[2]?.text.split(
        alertMeaning({ name: 'audit_log_sensitive_actions' }),
      ),
    ).toHaveLength(2)
  })
})

describe('a check that could not be run', () => {
  const MIDNIGHT = Date.parse('2027-01-01T00:00:23.000Z')
  const TIMEOUT = 'The operation was aborted due to timeout'

  const NOT_AUTHORIZED = 'not authorized for that account'

  /** Cloudflare's statistics: a number of rows, an empty day, or a failure. */
  type VolumeAnswer = number | 'empty' | 'timeout' | typeof NOT_AUTHORIZED

  function volumeResponse(answer: VolumeAnswer): Response {
    if (answer === 'timeout') throw new DOMException(TIMEOUT, 'TimeoutError')
    if (answer === 500 || answer === 403) {
      return new Response('', { status: answer })
    }
    if (answer === NOT_AUTHORIZED) {
      return Response.json({ data: null, errors: [{ message: answer }] })
    }
    const groups =
      answer === 'empty' ? [] : [{ sum: { rowsRead: answer, rowsWritten: 1 } }]
    return Response.json({
      data: { viewer: { accounts: [{ d1AnalyticsAdaptiveGroups: groups }] } },
      errors: null,
    })
  }

  /** One sweep after another against the same alert state. Each takes the next
   *  answers from the list, one per request; the last one stays. */
  function volumeSweeps(...answers: VolumeAnswer[]) {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const alertState = new Map<string, string>()
    const mails: Array<{ subject: string; text: string; html: string }> = []
    const pauses: number[] = []
    let requests = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.endsWith('/client/v4/graphql')) {
          const answer = answers[Math.min(requests, answers.length - 1)]
          requests += 1
          return volumeResponse(answer as VolumeAnswer)
        }
        if (url.includes('/audit_logs?')) {
          return Response.json({ success: true, result: [] })
        }
        if (url.includes('api.resend.com/emails')) {
          mails.push(
            JSON.parse(String(init?.body ?? '{}')) as (typeof mails)[number],
          )
          return Response.json({ id: `mail-${mails.length}` })
        }
        throw new Error(`Unexpected fetch: ${url}`)
      }),
    )
    const env = baseEnv({
      PUBLIC_API_ORIGIN: 'https://api.mercurypitch.com',
      CF_DIAGNOSTICS_READ_TOKEN: 'cf-read-token',
      CF_ACCOUNT_ID: 'acct-123',
      CF_D1_DATABASE_ID: 'db-456',
      RESEND_API_KEY: 're_test',
      BILLING_ALERT_EMAIL: 'ops@example.com',
      DB: makeMockDb({ alertState }),
    })
    return {
      alertState,
      mails,
      pauses,
      requests: () => requests,
      async sweep(atMs: number) {
        const report = await runDiagnosticsSweep(env, atMs, async (ms) => {
          pauses.push(ms)
        })
        const volume = report.checks.find(
          (check) => check.name === 'd1_rows_read_spike',
        )
        return { ...report, volume }
      },
    }
  }

  it('is tried once more after a short pause, and one slow answer mails nobody', async () => {
    const run = volumeSweeps('timeout', 120_000)
    const report = await run.sweep(MIDNIGHT)

    expect(run.requests()).toBe(2)
    expect(run.pauses).toHaveLength(1)
    expect(run.pauses[0]).toBeGreaterThan(0)
    expect(run.pauses[0]).toBeLessThanOrEqual(5_000)
    expect(report.volume).toMatchObject({ status: 'ok', count: 120_000 })
    expect(report.errorCount).toBe(0)
    expect(run.mails).toHaveLength(0)
    expect(run.alertState.size).toBe(0)
  })

  it('is tried twice at most in one sweep', async () => {
    const run = volumeSweeps('timeout')
    const report = await run.sweep(MIDNIGHT)

    expect(run.requests()).toBe(2)
    expect(report.volume?.status).toBe('error')
    expect(report.errorCount).toBe(1)
    expect(report.alertSent).toBe(false)
    expect(run.mails).toHaveLength(0)
  })

  it.each(['timeout', 500, 403] as const)(
    'mails when two sweeps in a row fail (%s), and then once a day',
    async (answer) => {
      const run = volumeSweeps(answer)
      const sent: boolean[] = []
      for (let i = 0; i < 4; i += 1) {
        sent.push((await run.sweep(MIDNIGHT + i * SWEEP_MS)).alertSent)
      }
      expect(sent).toEqual([false, true, false, false])

      const nextDay = MIDNIGHT + SWEEP_MS + ALERT_COOLDOWN_MS
      expect((await run.sweep(nextDay)).alertSent).toBe(true)
      expect(run.mails).toHaveLength(2)
    },
  )

  it('starts over when a sweep in between could run the check', async () => {
    // Two requests per failed sweep, one per sweep that gets its numbers.
    const run = volumeSweeps('timeout', 'timeout', 5, 'timeout', 'timeout', 5)
    for (let i = 0; i < 4; i += 1) await run.sweep(MIDNIGHT + i * SWEEP_MS)

    expect(run.requests()).toBe(6)
    expect(run.mails).toHaveLength(0)
    expect(run.alertState.size).toBe(0)
  })

  it('does not count a sweep asked for by hand a minute later as the next one', async () => {
    const run = volumeSweeps('timeout')
    await run.sweep(MIDNIGHT)
    expect((await run.sweep(MIDNIGHT + 60_000)).alertSent).toBe(false)
    expect((await run.sweep(MIDNIGHT + SWEEP_MS)).alertSent).toBe(true)
  })

  it('tries a D1 check once more too, and keeps quiet when that works', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const db = makeMockDb()
    const working = db.prepare.bind(db)
    let failures = 0
    db.prepare = (sql: string) => {
      if (sql.includes('JOIN users u') && failures === 0) {
        failures += 1
        throw new Error('D1_ERROR: network connection lost')
      }
      return working(sql)
    }
    const report = await runDiagnosticsSweep(
      baseEnv({
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: db,
      }),
      FIXED_NOW,
      noPause,
    )
    expect(failures).toBe(1)
    expect(report.errorCount).toBe(0)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('takes an empty day from Cloudflare for neither a zero nor an error', async () => {
    const run = volumeSweeps('empty', 'empty', 900)
    const first = await run.sweep(MIDNIGHT)
    expect(first.volume).toMatchObject({
      status: 'skipped',
      detail: 'Cloudflare has no numbers for 2027-01-01 yet',
    })
    expect(first.errorCount).toBe(0)
    expect((await run.sweep(MIDNIGHT + SWEEP_MS)).alertSent).toBe(false)

    const third = await run.sweep(MIDNIGHT + 2 * SWEEP_MS)
    expect(third.volume).toMatchObject({ status: 'ok', count: 900 })
    expect(run.requests()).toBe(3)
    expect(run.mails).toHaveLength(0)
  })

  it('still mails a find in the first sweep that sees it', async () => {
    const run = volumeSweeps(9_000_000)
    expect((await run.sweep(MIDNIGHT)).alertSent).toBe(true)
    expect(run.requests()).toBe(1)
  })

  it.each([403, 'not authorized for that account'] as const)(
    'asks for a new token when Cloudflare turned it down (%s)',
    async (answer) => {
      const run = volumeSweeps(answer)
      await run.sweep(MIDNIGHT)
      await run.sweep(MIDNIGHT + SWEEP_MS)
      expect(run.mails[0]?.text.split('\n')[0]).toBe(
        "The check for how many rows the database reads in a day couldn't be run, two sweeps in a row, because Cloudflare refused its read token: make a new one, or the check stays off.",
      )
    },
  )

  it('writes both failures of a sweep to the log', async () => {
    const run = volumeSweeps('timeout', 500)
    const warn = vi.mocked(console.warn)
    await run.sweep(MIDNIGHT)
    const logged = warn.mock.calls.map((call) => call.join(' ')).join('\n')
    expect(logged).toContain('diagnostics_check_retry')
    expect(logged).toContain(TIMEOUT)
    expect(logged).toContain('diagnostics_check_failed')
    expect(logged).toContain('returned 500')
  })

  it('mails the sentence first, then the technical line, and wraps on a phone', async () => {
    const run = volumeSweeps('timeout')
    await run.sweep(MIDNIGHT)
    await run.sweep(MIDNIGHT + SWEEP_MS)

    const mail = run.mails[0]
    const lines = mail?.text.split('\n') ?? []
    expect(lines[0]).toBe(
      "The check for how many rows the database reads in a day couldn't be run, two sweeps in a row: nothing to do today, but if this mail comes again tomorrow, the check needs a look.",
    )
    expect(lines[1]).toBe(
      `- sweep_check_error:d1_rows_read_spike: count=1 (TimeoutError: ${TIMEOUT})`,
    )
    expect(mail?.text).toContain('[prod] Periodic diagnostics sweep completed')
    expect(mail?.html).toContain('white-space: pre-wrap')
  })
})

describe('the words of an alert', () => {
  const noWords = alertMeaning({ name: 'a_check_nobody_described' })

  it('has a sentence for every check that can mail', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const { checks } = await runDiagnosticsSweep(baseEnv(), FIXED_NOW)
    expect(checks.length).toBeGreaterThan(0)
    for (const { name, notifyOwner } of checks) {
      expect(alertMeaning({ name: `sweep_check_error:${name}` })).not.toBe(
        noWords,
      )
      if (notifyOwner) expect(alertMeaning({ name })).not.toBe(noWords)
    }
  })

  it('knows an audit log alert by the name in front of its id', () => {
    expect(alertMeaning({ name: 'audit_log_sensitive_actions:cf-evt-1' })).toBe(
      alertMeaning({ name: 'audit_log_sensitive_actions' }),
    )
  })

  it('sends nobody to the sign-in for good when the database did answer', () => {
    // A broken query fails as surely as a silent database, so the sentence
    // has to be right for both.
    expect(
      alertMeaning({ name: 'sweep_check_error:unverified_mfa_accounts' }),
    ).toBe(
      "The check for passkeys on accounts without a confirmed address couldn't be run, two sweeps in a row: open MercuryPitch and see that you can sign in. If you can, the check itself needs a look.",
    )
  })
})

describe('handleDiagnosticsSweepAdmin', () => {
  const respond = (body: object | null, init?: ResponseInit) =>
    new Response(body === null ? null : JSON.stringify(body), {
      status: init?.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    })

  it('returns null for unrelated paths and enforces POST + admin authorization', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const env = baseEnv()

    const unrelated = await handleDiagnosticsSweepAdmin(
      new Request('https://api.test/api/admin/other', { method: 'POST' }),
      new URL('https://api.test/api/admin/other'),
      env,
      respond,
      async () => ({ accessIdentity: null, authorized: true }),
    )
    expect(unrelated).toBeNull()

    const wrongMethod = await handleDiagnosticsSweepAdmin(
      new Request('https://api.test/api/admin/diagnostics-sweep', {
        method: 'GET',
      }),
      new URL('https://api.test/api/admin/diagnostics-sweep'),
      env,
      respond,
      async () => ({ accessIdentity: null, authorized: true }),
    )
    expect(wrongMethod?.status).toBe(405)

    const unauthorized = await handleDiagnosticsSweepAdmin(
      new Request('https://api.test/api/admin/diagnostics-sweep', {
        method: 'POST',
      }),
      new URL('https://api.test/api/admin/diagnostics-sweep'),
      env,
      respond,
      async () => ({ accessIdentity: null, authorized: false }),
    )
    expect(unauthorized?.status).toBe(403)

    const ok = await handleDiagnosticsSweepAdmin(
      new Request('https://api.test/api/admin/diagnostics-sweep', {
        method: 'POST',
      }),
      new URL('https://api.test/api/admin/diagnostics-sweep'),
      env,
      respond,
      async () => ({
        accessIdentity: { subject: 'owner@mercurypitch.com', kind: 'user' },
        authorized: true,
      }),
    )
    expect(ok?.status).toBe(200)
    const body = (await ok?.json()) as { issueCount: number; checks: unknown[] }
    expect(body.issueCount).toBe(0)
    expect(body.checks).toHaveLength(7)
  })
})
