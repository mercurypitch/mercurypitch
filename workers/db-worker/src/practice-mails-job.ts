// ============================================================
// Practice-mails job — reads who is due a practice mail, and sends it once
// ============================================================
//
// Part of the daily cron (REPORT_DIGEST_CRON, 07:17 UTC), and off unless
// PRACTICE_MAILS_ENABLED is '1'. practice-mail-plan.ts says who gets what.
//
// Once at most. The row in practiceMailSends is written before the mail goes,
// so two jobs at the same time cannot both send it, and a job that stops in
// between leaves the row and sends nothing later: one mail less is better
// than one twice. The row is taken back only when Resend refused the mail.
// No answer, a 5xx and a 409 may all stand for a mail that went, so they get
// one more try with the same words under the same key, for which Resend
// answers with the first one, and then the row stays.
//
// Few rows. One query lists the accounts that said yes (a partial index);
// on other days than Monday and Wednesday only those confirmed in the last two
// weeks. Three more per
// BATCH accounts read their sends and two weeks of practice by index.

import type { Env } from './auth'
import { fallbackAppOrigin, mailOrigins } from './auth'
import type { ResendResult } from './email'
import { mailSender } from './email'
import type { PracticeMailSpec } from './email-practice'
import { renderPracticeMail, sendPracticeMail } from './email-practice'
import type { Challenge, PlannedMail, PracticeMailSend, PracticeSession, } from './practice-mail-plan'
import { DAY_MS, FIRST_MONDAY_DAY, isMailDay, planPracticeMail, PRACTICE_LOOKBACK_DAYS, zagrebDay, } from './practice-mail-plan'
import { practiceMailStopUrl } from './practice-mails'
import { MANAGED_TEST_EMAIL_DOMAIN } from './testing-account-state'

/** Resend allows two requests a second. */
const SEND_GAP_MS = 600

/** The most mails of one day. Sign-up mails share the same quota at Resend.
 *  Who was not reached is first in line the next time (`lastSentAt`). */
export const MAILS_PER_DAY = 50

/** So many mails in a row without any answer end the day's run. */
const SILENT_IN_A_ROW = 3

/** Accounts one query names: D1 binds at most 100 values. */
const BATCH = 80

/** Who may get a practice mail. The list reads it, and the claim reads it
 *  again as it writes, for an account that said no in between. Binds the
 *  testing accounts' domain. */
const MAY_GET = `u.practiceMailOptIn = 1
          AND u.email IS NOT NULL AND u.email <> ''
          AND u.emailVerified = 1
          AND u.authProvider <> 'anonymous'
          AND u.suspendedAt IS NULL
          AND lower(u.email) NOT LIKE ?
          AND NOT EXISTS (SELECT 1 FROM managedTestAccounts t WHERE t.userId = u.id)`
const TEST_ADDRESSES = `%@${MANAGED_TEST_EMAIL_DOMAIN}`

/** Singing. Rows of piano and guitar are practice of another kind, and two
 *  drills are answered by hand, with no microphone open
 *  (src/lib/domain/exercise-contracts.ts). */
const SUNG = `(s.instrument IS NULL OR s.instrument = 'voice')
           AND (s.sourceRef IS NULL
                OR s.sourceRef NOT IN ('note-reading', 'name-the-cadence'))`

/** Exported so a test can pin EXPLAIN QUERY PLAN against the exact SQL. */
export const ACCOUNTS_SQL = `SELECT u.id AS userId, u.email AS email,
         COALESCE(u.emailVerifiedAt, u.createdAt) AS confirmedAt,
         u.practiceMailOptInAt AS optInAt,
         (SELECT s.endedAt FROM sessionRecords s
           WHERE s.userId = u.id AND s.endedAt <= ? AND ${SUNG}
           ORDER BY s.endedAt DESC LIMIT 1) AS lastSessionAt,
         (SELECT MAX(a.at) FROM userActivity a
           WHERE a.userId = u.id AND a.kind = 'karaoke_scored'
             AND a.at <= ?) AS lastKaraokeAt,
         (SELECT MAX(p.sentAt) FROM practiceMailSends p
           WHERE p.userId = u.id) AS lastSentAt
    FROM users u
   WHERE ${MAY_GET}
     AND COALESCE(u.emailVerifiedAt, u.createdAt) >= ?
   ORDER BY lastSentAt ASC, u.id ASC`

const marks = (ids: readonly string[]): string => ids.map(() => '?').join(', ')

/** Exported for the same test. */
export const sessionsSql = (ids: readonly string[]): string =>
  `SELECT s.userId, s.endedAt AS at, s.melodyName, s.notesHit, s.notesTotal
     FROM sessionRecords s
    WHERE s.userId IN (${marks(ids)}) AND s.endedAt >= ? AND ${SUNG}`

/** Exported for the same test. */
export const karaokeSql = (ids: readonly string[]): string =>
  `SELECT a.userId, a.at FROM userActivity a
    WHERE a.userId IN (${marks(ids)}) AND a.kind = 'karaoke_scored'
      AND a.at >= ?`

interface AccountRow {
  userId: string
  email: string
  confirmedAt: string
  optInAt: string | null
  lastSessionAt: string | null
  lastKaraokeAt: string | null
}

export interface PracticeMailsSummary {
  sent: number
  failed: number
  /** Accounts nobody looked at, because the day's mails were used up, or
   *  Resend asked to wait or didn't answer. */
  left: number
}

export interface PracticeMailsOptions {
  /** This week's challenge, moved on first when it is over (index.ts). */
  challenge: () => Promise<Challenge | null>
  nowMs?: number
  gapMs?: number
}

/**
 * The switch. Only a literal '1' outside a pull request's preview turns the
 * mails on.
 */
export function practiceMailsEnabled(
  env: Pick<Env, 'PRACTICE_MAILS_ENABLED' | 'PR_PREVIEW'>,
): boolean {
  return env.PRACTICE_MAILS_ENABLED === '1' && env.PR_PREVIEW !== 'true'
}

async function listAccounts(
  db: D1Database,
  nowMs: number,
): Promise<AccountRow[]> {
  const nowIso = new Date(nowMs).toISOString()
  const since = isMailDay(zagrebDay(nowMs))
    ? ''
    : new Date(nowMs - (FIRST_MONDAY_DAY + 1) * DAY_MS).toISOString()
  const { results } = await db
    .prepare(ACCOUNTS_SQL)
    .bind(nowIso, nowIso, TEST_ADDRESSES, since)
    .all<AccountRow>()
  return results
}

interface AccountHistory {
  sends: PracticeMailSend[]
  practice: PracticeSession[]
}

async function readHistories(
  db: D1Database,
  ids: readonly string[],
  nowMs: number,
): Promise<Map<string, AccountHistory>> {
  const since = new Date(nowMs - PRACTICE_LOOKBACK_DAYS * DAY_MS).toISOString()
  const [sends, sessions, karaoke] = await Promise.all([
    db
      .prepare(
        `SELECT userId, mailKey, kind, sentAt FROM practiceMailSends
          WHERE userId IN (${marks(ids)})`,
      )
      .bind(...ids)
      .all<PracticeMailSend & { userId: string }>(),
    db
      .prepare(sessionsSql(ids))
      .bind(...ids, since)
      .all<{
        userId: string
        at: string
        melodyName: string
        notesHit: number
        notesTotal: number
      }>(),
    db
      .prepare(karaokeSql(ids))
      .bind(...ids, since)
      .all<{ userId: string; at: string }>(),
  ])
  const histories = new Map<string, AccountHistory>(
    ids.map((id) => [id, { sends: [], practice: [] }]),
  )
  for (const row of sends.results) histories.get(row.userId)?.sends.push(row)
  for (const row of sessions.results) {
    histories.get(row.userId)?.practice.push({
      at: row.at,
      notes: {
        melody: row.melodyName,
        hit: row.notesHit,
        total: row.notesTotal,
      },
    })
  }
  for (const row of karaoke.results) {
    histories.get(row.userId)?.practice.push({ at: row.at, notes: null })
  }
  return histories
}

/** Write the mail's row. False when it is there already, or the account may
 *  not get one any more. */
async function claimSend(
  db: D1Database,
  account: AccountRow,
  planned: PlannedMail,
  nowMs: number,
): Promise<boolean> {
  const result = await db
    .prepare(
      `INSERT OR IGNORE INTO practiceMailSends (userId, mailKey, kind, sentAt)
       SELECT u.id, ?, ?, ? FROM users u
        WHERE u.id = ? AND u.email = ? AND ${MAY_GET}`,
    )
    .bind(
      planned.mailKey,
      planned.content.kind,
      new Date(nowMs).toISOString(),
      account.userId,
      account.email,
      TEST_ADDRESSES,
    )
    .run()
  return (result.meta?.changes ?? 0) > 0
}

/** Resend answered that it did not take the mail. Anything else that is not
 *  a yes may stand for a mail that went. */
function wasRefused(result: ResendResult): boolean {
  if (result.ok || result.unanswered === true) return false
  const status = result.status
  return status === undefined || (status < 500 && status !== 409)
}

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

/** What one run sends with. */
interface Sending {
  env: Env
  nowMs: number
  gapMs: number
  apiOrigin: string
  secret: string
  challenge: () => Promise<Challenge | null>
}

/** Send a claimed mail, and keep or take back its row by Resend's answer. */
async function sendClaimed(
  { env, gapMs }: Sending,
  account: AccountRow,
  mailKey: string,
  spec: PracticeMailSpec,
): Promise<ResendResult> {
  const mail = renderPracticeMail(spec)
  const post = async (): Promise<ResendResult> => {
    const result = await sendPracticeMail(
      { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
      account.email,
      mail,
      spec.unsubscribeUrl,
      `practice-${mailKey}-${account.userId}`,
    )
    await wait(gapMs)
    return result
  }
  let result = await post()
  // Then the first one may have gone, whatever the second answer is, and the
  // row stays: Resend forgets a key after a day, when the next run is due.
  const mayHaveGone = !result.ok && !wasRefused(result)
  if (mayHaveGone) result = await post()
  if (result.ok) {
    await env.DB.prepare(
      'UPDATE practiceMailSends SET resendId = ? WHERE userId = ? AND mailKey = ?',
    )
      .bind(result.id ?? null, account.userId, mailKey)
      .run()
  } else if (!mayHaveGone) {
    await env.DB.prepare(
      'DELETE FROM practiceMailSends WHERE userId = ? AND mailKey = ?',
    )
      .bind(account.userId, mailKey)
      .run()
  }
  return result
}

/** The account's mail of the day, or null when none is due. */
async function mailAccount(
  sending: Sending,
  account: AccountRow,
  history: AccountHistory,
): Promise<ResendResult | null> {
  const { env, nowMs } = sending
  const planned = await planPracticeMail(
    {
      confirmedAt: account.confirmedAt,
      optInAt: account.optInAt,
      lastPracticeAt: newer(account.lastSessionAt, account.lastKaraokeAt),
      ...history,
    },
    nowMs,
    sending.challenge,
  )
  if (planned === null) return null
  const spec: PracticeMailSpec = {
    ...mailOrigins(fallbackAppOrigin(env), env),
    ...planned.content,
    unsubscribeUrl: await practiceMailStopUrl(
      sending.apiOrigin,
      sending.secret,
      account.userId,
    ),
  }
  if (!(await claimSend(env.DB, account, planned, nowMs))) return null
  return sendClaimed(sending, account, planned.mailKey, spec)
}

/** What a run needs, or null when the worker is not set up for it: no mail
 *  goes without its stop link, or without the sender's name and address. */
function sendingWith(env: Env, options: PracticeMailsOptions): Sending | null {
  const secret = env.NEWSLETTER_LINK_SECRET
  const apiOrigin = (env.PUBLIC_API_ORIGIN ?? '').trim()
  if (!secret || !env.RESEND_API_KEY || !URL.canParse(apiOrigin)) return null
  if (mailSender(env) === undefined) return null
  let current: Promise<Challenge | null> | undefined
  return {
    env,
    nowMs: options.nowMs ?? Date.now(),
    gapMs: options.gapMs ?? SEND_GAP_MS,
    apiOrigin: new URL(apiOrigin).origin,
    secret,
    challenge: () => (current ??= options.challenge()),
  }
}

const NO_HISTORY: AccountHistory = { sends: [], practice: [] }

/** The account's mail of the day. One that goes wrong is logged and counts as
 *  a mail that failed, so that the next account is still looked at. */
async function mailOrLog(
  sending: Sending,
  account: AccountRow,
  history: AccountHistory,
): Promise<ResendResult | null> {
  try {
    return await mailAccount(sending, account, history)
  } catch (error) {
    // The id, not the address: enough to find the account.
    console.error(
      `[practice-mails] went wrong for ${account.userId}: ${String(error)}`,
    )
    return { ok: false }
  }
}

/** Every account in turn, until the day's mails are used up or Resend asks to
 *  wait or stops answering. Counts into `summary`. */
async function mailEverybody(
  sending: Sending,
  summary: PracticeMailsSummary,
): Promise<void> {
  const { env } = sending
  const accounts = await listAccounts(env.DB, sending.nowMs)
  let histories = new Map<string, AccountHistory>()
  let silent = 0
  for (const [index, account] of accounts.entries()) {
    if (summary.sent + summary.failed >= MAILS_PER_DAY) {
      summary.left = accounts.length - index
      break
    }
    if (index % BATCH === 0) {
      const ids = accounts.slice(index, index + BATCH).map((a) => a.userId)
      histories = await readHistories(env.DB, ids, sending.nowMs)
    }
    const history = histories.get(account.userId) ?? NO_HISTORY
    const result = await mailOrLog(sending, account, history)
    if (result === null) continue
    summary[result.ok ? 'sent' : 'failed'] += 1
    silent = result.unanswered === true ? silent + 1 : 0
    // Resend answers nobody, and a run has no time to wait for everybody; or
    // the quota is used up, and sign-up mails need what comes back.
    if (silent === SILENT_IN_A_ROW || result.status === 429) {
      summary.left = accounts.length - index - 1
      break
    }
  }
}

/** One day's practice mails. */
export async function runPracticeMails(
  env: Env,
  options: PracticeMailsOptions,
): Promise<PracticeMailsSummary> {
  const summary: PracticeMailsSummary = { sent: 0, failed: 0, left: 0 }
  if (!practiceMailsEnabled(env)) return summary
  const sending = sendingWith(env, options)
  if (sending === null) {
    console.error('[practice-mails] switched on, but not set up to send')
    return summary
  }
  await mailEverybody(sending, summary)
  console.log(
    `[practice-mails] sent=${summary.sent} failed=${summary.failed} left=${summary.left}`,
  )
  return summary
}

function newer(a: string | null, b: string | null): string | null {
  if (a === null || b === null) return a ?? b
  return a >= b ? a : b
}
