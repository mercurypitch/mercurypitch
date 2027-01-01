// @vitest-environment node
//
// ── Practice-mails job on real SQLite ────────────────────────────────
//
// practice-mail-plan.test.ts says who is due what. This one runs the job's
// SQL with every migration applied: who is on the list, that a mail goes out
// once whatever Resend answers, how many it sends, and that the switch keeps
// it still.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Env } from '../src/auth'
import worker from '../src/index'
import type { Challenge } from '../src/practice-mail-plan'
import { ACCOUNTS_SQL, karaokeSql, MAILS_PER_DAY, practiceMailsEnabled, runPracticeMails, sessionsSql, } from '../src/practice-mails-job'
import { REPORT_DIGEST_CRON } from '../src/report-digest'
import { applyMigrations, interleaved, justBefore, SqliteD1Database, } from './sqlite-d1'

const LINK_SECRET = 'practice-job-link-secret'
/** A Tuesday, and day 2 after it. */
const CONFIRMED = '2026-12-01T07:00:00.000Z'
const DAY_2 = Date.parse('2026-12-03T07:17:00.000Z')
const MONDAY = Date.parse('2026-12-14T07:17:00.000Z')
/** What makes a mail's sender, made up. */
const SENDER = {
  PUBLIC_COMPANY_NAME: 'Sample Songs',
  PUBLIC_COMPANY_STREET: 'Test Street 1',
  PUBLIC_COMPANY_CITY: '00000 Testville',
}

interface SentMail {
  to: string
  subject: string
  html: string
  text: string
  headers: Record<string, string>
  idempotencyKey: string | null
}

let sqlite: DatabaseSync
let db: SqliteD1Database
let env: Env
/** Every request to Resend, answered or not. */
let asked: SentMail[]
/** Resend's answer to the nth request, from 0; the default takes the mail. */
let answer: (nth: number, mail: SentMail) => Response | Promise<Response>

const taken = (nth: number): Response => Response.json({ id: `re_${nth}` })
const refusal = (status: number, name: string): Response =>
  Response.json({ name, message: name }, { status })

const run = (
  nowMs: number,
  over: Partial<Env> = {},
  challenge: () => Promise<Challenge | null> = async () => null,
) => runPracticeMails({ ...env, ...over }, { nowMs, gapMs: 0, challenge })

const addressees = (): string[] => asked.map((mail) => mail.to)

const sendRows = (): Array<{ mailKey: string; resendId: string | null }> =>
  sqlite
    .prepare(
      'SELECT mailKey, resendId FROM practiceMailSends ORDER BY userId, mailKey',
    )
    .all()
    .map((row) => ({ ...row })) as never

function seedUser(opts: {
  id: string
  email: string | null
  confirmedAt: string
  optIn?: boolean
  optInAt?: string | null
  emailVerified?: boolean
  suspendedAt?: string | null
  authProvider?: string
  managedTest?: boolean
}): void {
  sqlite
    .prepare(
      `INSERT INTO users (
         id, createdAt, updatedAt, authProvider, email, emailVerified,
         emailVerifiedAt, suspendedAt, practiceMailOptIn, practiceMailOptInAt,
         practiceMailOptInSource
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      opts.id,
      opts.confirmedAt,
      opts.confirmedAt,
      opts.authProvider ?? 'password',
      opts.email,
      opts.emailVerified === false ? 0 : 1,
      opts.emailVerified === false ? null : opts.confirmedAt,
      opts.suspendedAt ?? null,
      opts.optIn === false ? 0 : 1,
      opts.optIn === false ? null : (opts.optInAt ?? opts.confirmedAt),
      opts.optIn === false ? null : 'signup',
    )
  if (opts.managedTest) {
    sqlite
      .prepare(
        `INSERT INTO managedTestAccounts (
           userId, campaignId, testerId, createdAt, updatedAt, expiresAt
         ) VALUES (?, 'camp-1', 'tester-1', ?, ?, '2027-01-01T00:00:00.000Z')`,
      )
      .run(opts.id, opts.confirmedAt, opts.confirmedAt)
  }
}

function seedSession(opts: {
  userId: string
  melodyName: string
  endedAt: string
  notesHit: number
  notesTotal: number
  instrument?: 'voice' | 'piano' | 'guitar' | null
  sourceRef?: string
}): void {
  const id = crypto.randomUUID()
  sqlite
    .prepare(
      `INSERT INTO sessionRecords (
         id, createdAt, updatedAt, userId, melodyName, startedAt, endedAt,
         score, accuracy, notesHit, notesTotal, streak, instrument, sourceRef,
         results
       ) VALUES (?, ?, ?, ?, ?, ?, ?, 80, 80, ?, ?, 1, ?, ?, '[]')`,
    )
    .run(
      id,
      opts.endedAt,
      opts.endedAt,
      opts.userId,
      opts.melodyName,
      opts.endedAt,
      opts.endedAt,
      opts.notesHit,
      opts.notesTotal,
      opts.instrument ?? 'voice',
      opts.sourceRef ?? null,
    )
}

function seedKaraokeActivity(userId: string, at: string): void {
  const id = crypto.randomUUID()
  sqlite
    .prepare(
      `INSERT INTO userActivity (id, createdAt, updatedAt, userId, kind, refId, metaJson, at)
       VALUES (?, ?, ?, ?, 'karaoke_scored', 'demo-1', '{"accuracy":84,"part":"first-verse"}', ?)`,
    )
    .run(id, at, at, userId, at)
}

function seedChallenge(opts: {
  id: string
  slug: string
  title: string
  description: string
  startsAt: string
  endsAt: string
  status: 'queued' | 'active' | 'closed'
}): void {
  sqlite
    .prepare(
      `INSERT INTO weeklyChallenges (
         id, createdAt, updatedAt, slug, title, description, featType,
         difficulty, targetItems, targetScore, startsAt, endsAt, evergreen, status
       ) VALUES (?, ?, ?, ?, ?, ?, 'melody', 'beginner', '[]', 70, ?, ?, 0, ?)`,
    )
    .run(
      opts.id,
      opts.startsAt,
      opts.startsAt,
      opts.slug,
      opts.title,
      opts.description,
      opts.startsAt,
      opts.endsAt,
      opts.status,
    )
}

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec('PRAGMA foreign_keys = ON')
  applyMigrations(sqlite)
  db = new SqliteD1Database(sqlite)
  asked = []
  answer = taken
  env = {
    DB: db as unknown as D1Database,
    JWT_SECRET: 'practice-job-jwt-secret',
    NEWSLETTER_LINK_SECRET: LINK_SECRET,
    RESEND_API_KEY: 're_test_key',
    PUBLIC_API_ORIGIN: 'https://api.example.test',
    APP_FALLBACK_ORIGIN: 'https://app.example.test',
    PRACTICE_MAILS_ENABLED: '1',
    ...SENDER,
  }
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: string | URL, init?: RequestInit) => {
      const payload = JSON.parse(String(init?.body ?? '{}')) as Omit<
        SentMail,
        'to'
      > & { to: string[] }
      const mail = {
        ...payload,
        to: payload.to[0] ?? '',
        idempotencyKey: new Headers(init?.headers).get('Idempotency-Key'),
      }
      asked.push(mail)
      init?.signal?.throwIfAborted()
      return answer(asked.length - 1, mail)
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  sqlite.close()
})

describe('who the job writes to', () => {
  it('excludes opted-out, unconfirmed, suspended, anonymous, and testing accounts', async () => {
    const confirmedAt = CONFIRMED

    seedUser({ id: 'u-ok', email: 'ok@example.com', confirmedAt })
    seedUser({
      id: 'u-off',
      email: 'off@example.com',
      confirmedAt,
      optIn: false,
    })
    seedUser({
      id: 'u-unverified',
      email: 'unv@example.com',
      confirmedAt,
      emailVerified: false,
    })
    seedUser({
      id: 'u-suspended',
      email: 'susp@example.com',
      confirmedAt,
      suspendedAt: '2026-12-02T00:00:00.000Z',
    })
    seedUser({
      id: 'u-anon',
      email: null,
      confirmedAt,
      authProvider: 'anonymous',
    })
    seedUser({
      id: 'u-test-domain',
      email: 'demo@testing.mercurypitch.com',
      confirmedAt,
    })
    seedUser({
      id: 'u-test-row',
      email: 'managed@example.com',
      confirmedAt,
      managedTest: true,
    })

    expect(await run(DAY_2)).toEqual({ sent: 1, failed: 0, left: 0 })
    expect(addressees()).toEqual(['ok@example.com'])
    expect(asked[0].subject).toBe('Sing one verse, see what you hit')
    expect(asked[0].text).toContain('Sample Songs · Test Street 1')
    expect(asked[0].headers['List-Unsubscribe']).toMatch(
      /^<https:\/\/api\.example\.test\/api\/practice-mails\/unsubscribe\?t=u-ok\.[\w-]+>$/,
    )
  })

  it('reads singing and karaoke as practice, and piano as neither', async () => {
    for (const id of ['karaoke', 'voice', 'piano']) {
      seedUser({ id, email: `${id}@example.com`, confirmedAt: CONFIRMED })
    }
    seedKaraokeActivity('karaoke', '2026-12-02T12:00:00.000Z')
    const at = '2026-12-02T10:00:00.000Z'
    const piano = { melodyName: 'Piano Etude', instrument: 'piano' } as const
    const counts = { endedAt: at, notesHit: 10, notesTotal: 10 }
    seedSession({ userId: 'piano', ...piano, ...counts })
    seedSession({ userId: 'voice', ...piano, ...counts })
    seedSession({
      userId: 'voice',
      melodyName: 'Warm-up Study in C',
      endedAt: '2026-12-04T10:00:00.000Z',
      notesHit: 41,
      notesTotal: 50,
    })

    await run(Date.parse('2026-12-05T07:17:00.000Z'))
    expect(addressees()).toEqual(['piano@example.com'])

    asked = []
    await run(Date.parse('2026-12-08T07:17:00.000Z'))
    const [karaoke, voice] = asked
    expect(addressees()).toEqual(['karaoke@example.com', 'voice@example.com'])
    expect(karaoke.subject).toBe('Your first week: 1 day of singing')
    expect(karaoke.html).not.toContain('of the notes hit')
    expect(voice.html).toContain('82%')
    expect(voice.html).toContain('Warm-up Study in C')
    expect(voice.html).not.toContain('Piano Etude')
  })

  it('counts a drill that is sung, and not one that is answered by hand', async () => {
    const endedAt = '2026-12-02T10:00:00.000Z'
    // The ids the app stores, read from its own list.
    const ids = readFileSync(
      join(
        import.meta.dirname,
        '../../../src/lib/domain/exercise-contracts.ts',
      ),
      'utf8',
    )
    const idOf = (name: string): string =>
      new RegExp(`export const ${name} = '([a-z-]+)' as const`).exec(ids)![1]
    const sung = idOf('EXERCISE_LONG_NOTE')
    const byHand = [idOf('EXERCISE_NOTE_READING'), idOf('EXERCISE_CADENCE')]
    for (const drill of [sung, ...byHand]) {
      const userId = `did-${drill}`
      seedUser({
        id: userId,
        email: `${drill}@example.com`,
        confirmedAt: CONFIRMED,
      })
      seedSession({
        userId,
        melodyName: `Exercise: ${drill}`,
        sourceRef: drill,
        endedAt,
        notesHit: 8,
        notesTotal: 10,
      })
    }
    await run(Date.parse('2026-12-08T07:17:00.000Z'))
    expect(addressees()).toEqual([`${sung}@example.com`])
  })

  it('looks at new accounts alone, but on Mondays and Wednesdays at all', async () => {
    const early = '2026-10-01T07:00:00.000Z'
    seedUser({ id: 'old', email: 'old@example.com', confirmedAt: early })
    seedSession({
      userId: 'old',
      melodyName: 'Scale',
      endedAt: '2026-12-09T10:00:00.000Z',
      notesHit: 9,
      notesTotal: 10,
    })
    const spy = vi.spyOn(db, 'prepare')
    await run(Date.parse('2026-12-15T07:17:00.000Z'))
    expect(spy).toHaveBeenCalledTimes(1)
    expect(addressees()).toEqual([])

    await run(MONDAY)
    expect(addressees()).toEqual(['old@example.com'])
    expect(asked[0].subject).toBe('Last week: 1 day, 1 session')

    spy.mockClear()
    await run(Date.parse('2026-12-16T07:17:00.000Z'))
    expect(spy.mock.calls.length).toBeGreaterThan(1)
  })

  it("names this week's challenge from the daily cron, never one that has ended", async () => {
    seedUser({
      id: 'quiet',
      email: 'quiet@example.com',
      confirmedAt: '2026-11-01T07:00:00.000Z',
    })
    const challenge = {
      id: 'ch-old',
      slug: 'old-week',
      title: 'Expired Line',
      description: 'Old description.',
      startsAt: '2026-11-16T00:00:00.000Z',
      status: 'active',
    } as const
    // Ended on Sunday night, and on the board for two more days for late
    // attempts, as every week's.
    seedChallenge({ ...challenge, endsAt: '2026-12-14T00:00:00.000Z' })
    seedChallenge({
      ...challenge,
      id: 'ch-new',
      slug: 'new-week',
      title: 'The Octave Climb',
      startsAt: '2026-12-14T00:00:00.000Z',
      endsAt: '2026-12-21T00:00:00.000Z',
      status: 'queued',
    })
    vi.useFakeTimers({ toFake: ['Date'] })
    const cron = async (at: string): Promise<void> => {
      vi.setSystemTime(Date.parse(at))
      const controller = { cron: REPORT_DIGEST_CRON } as ScheduledController
      await worker.scheduled(controller, env, {} as ExecutionContext)
    }
    await cron('2026-12-14T07:17:00.000Z')
    expect(asked).toEqual([])
    await cron('2026-12-15T07:17:00.000Z')
    expect(asked).toEqual([])
    await cron('2026-12-16T07:17:00.000Z')
    expect(asked.map((mail) => mail.subject)).toEqual([
      "This week's challenge: The Octave Climb",
    ])
  })
})

describe('each mail goes out once', () => {
  beforeEach(() => {
    seedUser({ id: 'u-1', email: 'one@example.com', confirmedAt: CONFIRMED })
  })

  it('when two jobs run at the same time', async () => {
    const both = { DB: interleaved(db) }
    const runs = await Promise.all([run(DAY_2, both), run(DAY_2, both)])
    expect(runs.map((summary) => summary.sent).sort()).toEqual([0, 1])
    expect(addressees()).toEqual(['one@example.com'])
  })

  it('when the job runs again, the same day or the next', async () => {
    await run(DAY_2)
    await run(DAY_2)
    await run(DAY_2 + 86_400_000)
    expect(asked).toHaveLength(1)
    expect(sendRows()).toEqual([{ mailKey: 'day2', resendId: 're_0' }])
  })

  it('when a job stopped between its row and the mail', async () => {
    sqlite
      .prepare(
        `INSERT INTO practiceMailSends (userId, mailKey, kind, sentAt)
         VALUES ('u-1', 'day2', 'day2', ?)`,
      )
      .run(new Date(DAY_2).toISOString())
    expect(await run(DAY_2 + 86_400_000)).toMatchObject({ sent: 0, failed: 0 })
    expect(asked).toEqual([])
  })

  it('when the answer is late: asked again word for word, under one key', async () => {
    answer = (nth) => {
      if (nth === 0) throw new Error('network connection lost')
      return taken(nth)
    }
    expect(await run(DAY_2)).toMatchObject({ sent: 1, failed: 0 })
    expect(asked).toHaveLength(2)
    expect(asked[1]).toEqual(asked[0])
    expect(asked[0].idempotencyKey).toBe('practice-day2-u-1')
  })

  it.each([
    ['no answer at all', null],
    ['a 500', 500],
    ['a 409 from the first request, still on its way', 409],
  ])('when Resend may have taken it: %s', async (_, status) => {
    answer = () => {
      if (status === null) throw new Error('network connection lost')
      return refusal(status, 'concurrent_idempotent_requests')
    }
    expect(await run(DAY_2)).toMatchObject({ sent: 0, failed: 1 })
    expect(asked).toHaveLength(2)
    expect(sendRows()).toEqual([{ mailKey: 'day2', resendId: null }])

    answer = taken
    await run(DAY_2 + 86_400_000)
    expect(asked).toHaveLength(2)
  })

  it.each([
    ['no answer, then the quota used up', null, 429],
    ['a 500, then a key that is not valid any more', 500, 401],
    ['no answer, then a refused address', null, 422],
  ])('when the second try is refused: %s', async (_, first, second) => {
    answer = (nth) => {
      if (nth > 0) return refusal(second, 'refused')
      if (first === null) throw new Error('network connection lost')
      return refusal(first, 'internal_server_error')
    }
    expect(await run(DAY_2)).toMatchObject({ sent: 0, failed: 1 })
    expect(asked).toHaveLength(2)
    expect(sendRows()).toEqual([{ mailKey: 'day2', resendId: null }])

    answer = taken
    await run(DAY_2 + 86_400_000)
    expect(asked).toHaveLength(2)
  })

  it('when Resend never answers: given up on after 20 seconds', async () => {
    const limit = vi
      .spyOn(AbortSignal, 'timeout')
      .mockImplementation(() =>
        AbortSignal.abort(new DOMException('too late', 'TimeoutError')),
      )
    expect(await run(DAY_2)).toMatchObject({ sent: 0, failed: 1 })
    expect(limit.mock.calls).toEqual([[20_000], [20_000]])
    expect(asked).toHaveLength(2)
    expect(sendRows()).toEqual([{ mailKey: 'day2', resendId: null }])
  })

  it('and is tried the next day when Resend refused it', async () => {
    answer = () => refusal(403, 'invalid_api_key')
    expect(await run(DAY_2)).toMatchObject({ sent: 0, failed: 1 })
    expect(asked).toHaveLength(1)
    expect(sendRows()).toEqual([])

    answer = taken
    expect(await run(DAY_2 + 86_400_000)).toMatchObject({ sent: 1 })
  })

  it('and not at all after a no that came while the job was reading', async () => {
    justBefore(db, /INTO practiceMailSends/, async () => {
      sqlite.exec(`UPDATE users SET practiceMailOptIn = 0 WHERE id = 'u-1'`)
    })
    expect(await run(DAY_2)).toMatchObject({ sent: 0, failed: 0 })
    expect(asked).toEqual([])
    expect(sendRows()).toEqual([])
  })
})

describe('how much one day sends and reads', () => {
  const seedMany = (count: number): void => {
    for (let i = 0; i < count; i += 1) {
      const id = `u-${String(i).padStart(3, '0')}`
      const email = `${id}@example.com`
      seedUser({ id, email, confirmedAt: CONFIRMED })
    }
  }

  it('stops at the cap, and starts the next day with who was not reached', async () => {
    seedMany(MAILS_PER_DAY + 7)
    expect(await run(DAY_2)).toEqual({
      sent: MAILS_PER_DAY,
      failed: 0,
      left: 7,
    })
    asked = []
    expect(await run(DAY_2 + 86_400_000)).toEqual({
      sent: 7,
      failed: 0,
      left: 0,
    })
    expect(addressees()[0]).toBe(`u-0${MAILS_PER_DAY}@example.com`)
  })

  it('stops when Resend answers nobody, but not for one or two', async () => {
    seedMany(9)
    const silentFor = (ids: readonly number[]): void => {
      asked = []
      answer = (nth, mail) => {
        if (ids.some((i) => mail.to === `u-00${i}@example.com`))
          throw new Error('network connection lost')
        return taken(nth)
      }
    }
    silentFor([0, 1, 3, 4])
    expect(await run(DAY_2)).toEqual({ sent: 5, failed: 4, left: 0 })

    sqlite.exec('DELETE FROM practiceMailSends')
    silentFor([1, 2, 3])
    expect(await run(DAY_2)).toEqual({ sent: 1, failed: 3, left: 5 })
    expect(sendRows()).toHaveLength(4)
  })

  it('stops when Resend says the quota is used up', async () => {
    seedMany(5)
    answer = (nth) =>
      nth === 2 ? refusal(429, 'daily_quota_exceeded') : taken(nth)
    expect(await run(DAY_2)).toEqual({ sent: 2, failed: 1, left: 2 })
    expect(asked).toHaveLength(3)
  })

  it('looks at the next account when one goes wrong', async () => {
    seedMany(2)
    let armed = true
    justBefore(db, /INTO practiceMailSends/, async () => {
      if (!armed) return
      armed = false
      throw new Error('D1_ERROR: network connection lost')
    })
    expect(await run(DAY_2)).toEqual({ sent: 1, failed: 1, left: 0 })
  })

  it('asks the database a few times for hundreds of accounts with no mail due', async () => {
    seedMany(200)
    // Day 5 of a week with practice: nothing is due.
    for (let i = 0; i < 200; i += 1) {
      seedKaraokeActivity(
        `u-${String(i).padStart(3, '0')}`,
        '2026-12-02T12:00:00.000Z',
      )
    }
    const spy = vi.spyOn(db, 'prepare')
    await run(Date.parse('2026-12-06T07:17:00.000Z'))
    expect(asked).toEqual([])
    expect(spy.mock.calls.length).toBeLessThanOrEqual(10)
  })

  it('finds every row by an index', () => {
    const plan = (sql: string, binds: string[]): string =>
      sqlite
        .prepare(`EXPLAIN QUERY PLAN ${sql}`)
        .all(...binds)
        .map((row) => String(row.detail))
        .join('\n')
    const list = plan(ACCOUNTS_SQL, ['', '', '', ''])
    expect(list).toContain('idx_users_practice_mail')
    for (const text of [
      list,
      plan(sessionsSql(['a', 'b']), ['a', 'b', '']),
      plan(karaokeSql(['a', 'b']), ['a', 'b', '']),
    ]) {
      expect(text).not.toMatch(
        /SCAN (u|s|a|p|t|users|sessionRecords)\b(?!.*USING INDEX)/,
      )
      expect(text).toContain('USING')
    }
    expect(plan(sessionsSql(['a', 'b']), ['a', 'b', ''])).toContain(
      'userId=? AND endedAt>?',
    )
  })
})

describe('the switch', () => {
  const OFF: Array<Pick<Env, 'PRACTICE_MAILS_ENABLED' | 'PR_PREVIEW'>> = [
    {},
    { PRACTICE_MAILS_ENABLED: '0' },
    { PRACTICE_MAILS_ENABLED: 'true' },
    { PRACTICE_MAILS_ENABLED: '1', PR_PREVIEW: 'true' },
  ]
  it.each(OFF)('reads nothing and sends nothing with %o', async (flags) => {
    seedUser({ id: 'u-1', email: 'one@example.com', confirmedAt: CONFIRMED })
    const prepare = vi.fn()
    const challenge = vi.fn(async () => null)
    expect(practiceMailsEnabled(flags)).toBe(false)
    const off = {
      PRACTICE_MAILS_ENABLED: undefined,
      ...flags,
      DB: { prepare } as unknown as D1Database,
    }
    expect(await run(DAY_2, off, challenge)).toEqual({
      sent: 0,
      failed: 0,
      left: 0,
    })
    expect(prepare).not.toHaveBeenCalled()
    expect(challenge).not.toHaveBeenCalled()
    expect(asked).toEqual([])
  })

  it.each([
    'NEWSLETTER_LINK_SECRET',
    'RESEND_API_KEY',
    'PUBLIC_API_ORIGIN',
    'PUBLIC_COMPANY_STREET',
  ])('sends nothing without %s, switched on or not', async (name) => {
    seedUser({ id: 'u-1', email: 'one@example.com', confirmedAt: CONFIRMED })
    expect(await run(DAY_2, { [name]: undefined })).toMatchObject({ sent: 0 })
    expect(asked).toEqual([])
    expect(sendRows()).toEqual([])
  })

  it('is off in every block of the configuration, and not a setting of a preview', () => {
    const config = (name: string) =>
      readFileSync(join(import.meta.dirname, '..', name), 'utf8')
    // The default, dev and production.
    expect(
      config('wrangler.jsonc').match(/"PRACTICE_MAILS_ENABLED":\s*"[^"]*"/g),
    ).toEqual(Array(3).fill('"PRACTICE_MAILS_ENABLED": "0"'))

    const preview = config('wrangler.pr-preview.template.jsonc')
    expect(preview).not.toContain('PRACTICE_MAILS_ENABLED')
    expect(preview).toContain('"PR_PREVIEW": "true"')
  })
})
