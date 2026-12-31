// ============================================================
// Diagnostics sweep unit tests — D1 checks, Cloudflare APIs, Axiom, alerts
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Env } from './auth'
import { ALERT_COOLDOWN_MS, DIAGNOSTICS_SWEEP_CRON, handleDiagnosticsSweepAdmin, runDiagnosticsSweep, } from './diagnostics-sweep'

const FIXED_NOW = Date.parse('2026-12-30T16:15:00.000Z')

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
        async run() {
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
            const ts = String(bound[1] ?? '')
            if (alertState.get(name) === ts) {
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

    // Sweep 1: purchase check fails -> sends alert and records key sweep_check_error:purchase_without_billing_event.
    const first = await runDiagnosticsSweep(
      baseEnv({
        PUBLIC_API_ORIGIN: 'https://api-dev.mercurypitch.com',
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: makeMockDb({
          purchase: new Error('D1 query error'),
          alertState,
        }),
      }),
      FIXED_NOW,
    )
    expect(first.errorCount).toBe(1)
    expect(first.alertSent).toBe(true)
    expect(sentMails[0]?.subject).toContain('[dev]')
    expect(sentMails[0]?.text).toContain(
      'sweep_check_error:purchase_without_billing_event',
    )

    // Sweep 2 (15m later): purchase is still failing AND unverifiedMfa now fails ->
    // purchase is suppressed by cooldown, unverifiedMfa alerts immediately.
    const second = await runDiagnosticsSweep(
      baseEnv({
        PUBLIC_API_ORIGIN: 'https://api-dev.mercurypitch.com',
        RESEND_API_KEY: 're_test',
        BILLING_ALERT_EMAIL: 'ops@example.com',
        DB: makeMockDb({
          purchase: new Error('D1 query error'),
          unverifiedMfa: new Error('D1 lock timeout'),
          alertState,
        }),
      }),
      FIXED_NOW + 15 * 60_000,
    )
    expect(second.errorCount).toBe(2)
    expect(second.alertSent).toBe(true)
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
