// ============================================================
// Report digest — the owner's daily mail of every open report
// ============================================================
//
// The first open report on a target mails the owner once (reports.ts). That
// mail is not retried, and a second report on a target already open sends
// nothing, so on its own it can leave a report unread. This is the net under
// it: once a day, on its own cron (REPORT_DIGEST_CRON, in every environment's
// wrangler.jsonc triggers), the worker mails every report still open, oldest
// first, each with the line that answers it.
//
// Nothing is stored about what was sent. A report stays in the mail until it
// is answered, so a failed send costs a day, never a report. A day with no
// open report sends nothing.
//
//   POST /api/admin/report-digest   send it now (admin key), for trying it

import type { AdminResolution } from './access'
import type { Env } from './auth'
import { mailSender, sendOwnerAlert } from './email'
import { KIND_WORDS, SUMMARY_COLUMNS } from './reports'

type Respond = (body: object | null, init?: ResponseInit) => Response

/** The cron expression that runs the digest: 07:17 UTC, once a day. */
export const REPORT_DIGEST_CRON = '17 7 * * *'

/** The most reports one mail lists; the rest are counted, not listed. */
export const REPORT_DIGEST_CAP = 20

const HOUR_MS = 60 * 60 * 1000
const LIST_ALL = 'GET /api/admin/reports?status=open&limit=500'

/** An open report as the digest reads it: what the single report mail
 *  shows, and when it was made. */
export interface OpenReport {
  id: string
  createdAt: string
  targetKind: string
  targetId: string
  reason: string
  note: string | null
  targetSinger: string
  targetTitle: string | null
  openOnTarget: number
}

export interface ReportDigest {
  subject: string
  lines: string[]
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

/** How long a report made at `createdAt` has been open, in words. */
function openFor(createdAt: string, now: number): string {
  const made = Date.parse(createdAt)
  if (Number.isNaN(made)) return 'an unknown time'
  const hours = Math.floor((now - made) / HOUR_MS)
  if (hours < 1) return 'under an hour'
  if (hours < 48) return plural(hours, 'hour', 'hours')
  return plural(Math.floor(hours / 24), 'day', 'days')
}

function kindWords(kind: string): string {
  return Object.hasOwn(KIND_WORDS, kind)
    ? KIND_WORDS[kind as keyof typeof KIND_WORDS]
    : `a ${kind}`
}

function oldestFirst(a: OpenReport, b: OpenReport): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

/** One report's lines, as the single report mail words them. */
function entry(report: OpenReport, n: number, now: number): string[] {
  const what =
    report.targetTitle === null
      ? report.targetSinger
      : `"${report.targetTitle}" by ${report.targetSinger}`
  const lines = [
    `${n}. A singer reported ${kindWords(report.targetKind)}: ${report.reason}. Open for ${openFor(report.createdAt, now)}.`,
    `   What: ${what}`,
    `   Target: ${report.targetKind} ${report.targetId}`,
    `   Note: ${report.note ?? '(none)'}`,
  ]
  if (report.openOnTarget > 1) {
    lines.push(
      `   ${report.openOnTarget} reports are open on this target. Answering one answers them all.`,
    )
  }
  lines.push(
    `   Answer it: POST /api/admin/reports/${report.id} {"status":"actioned"} or {"status":"dismissed"}`,
    '',
  )
  return lines
}

/**
 * The digest of `reports`, of `total` open in all, at `now` (ms). Pure: no
 * database and no network. Null when nothing is open.
 */
export function buildReportDigest(
  reports: readonly OpenReport[],
  total: number,
  now: number,
): ReportDigest | null {
  if (reports.length === 0) return null
  const sorted = [...reports].sort(oldestFirst)
  const shown = sorted.slice(0, REPORT_DIGEST_CAP)
  const open = Math.max(total, reports.length)
  const more = open - shown.length
  const lines = [
    `${plural(open, 'report is', 'reports are')} open, oldest first.`,
    '',
    ...shown.flatMap((report, index) => entry(report, index + 1, now)),
  ]
  lines.push(
    more > 0
      ? `And ${more} more. List them all: ${LIST_ALL}`
      : 'Every open report: GET /api/admin/reports',
    'This mail comes once a day while any report is open.',
  )
  return {
    subject:
      open === 1
        ? `1 open report, open for ${openFor(sorted[0].createdAt, now)}`
        : `${open} open reports, the oldest open for ${openFor(sorted[0].createdAt, now)}`,
    lines,
  }
}

async function openReports(
  db: D1Database,
): Promise<{ reports: OpenReport[]; total: number }> {
  const { results } = await db
    .prepare(
      `SELECT r.id, r.createdAt, r.targetKind, r.targetId, r.reason, r.note,
              ${SUMMARY_COLUMNS}
       FROM contentReports r
       LEFT JOIN userProfiles p ON p.id = r.targetUserId
       WHERE r.status = 'open'
       ORDER BY r.createdAt, r.id
       LIMIT ?`,
    )
    .bind(REPORT_DIGEST_CAP)
    .all<OpenReport>()
  const count = await db
    .prepare("SELECT COUNT(*) AS n FROM contentReports WHERE status = 'open'")
    .first<{ n: number }>()
  return { reports: results ?? [], total: count?.n ?? 0 }
}

/** Read the open reports and mail them to the owner. Throws only when the
 *  database does; a failed send is `sent: false`. */
export async function sendReportDigest(
  env: Env,
  now: number,
): Promise<{ open: number; sent: boolean }> {
  const { reports, total } = await openReports(env.DB)
  const digest = buildReportDigest(reports, total, now)
  if (digest === null) return { open: 0, sent: false }
  const sent = await sendOwnerAlert(
    { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM },
    env.BILLING_ALERT_EMAIL ?? '',
    'report',
    digest.subject,
    digest.lines,
    mailSender(env),
  )
  return { open: Math.max(total, reports.length), sent }
}

/** The daily cron's run. Never throws: tomorrow's run sends every report
 *  still open, so a failure here is logged and left at that. */
export async function runReportDigest(env: Env): Promise<void> {
  try {
    const { open, sent } = await sendReportDigest(env, Date.now())
    if (open > 0 && !sent) {
      console.error(`[cron] report digest of ${open} not sent`)
    }
  } catch (error) {
    console.error('[cron] report digest failed:', error)
  }
}

/** `POST /api/admin/report-digest`: the digest, now. Null for any other
 *  path. */
export async function handleReportDigestAdmin(
  request: Request,
  url: URL,
  env: Env,
  respond: Respond,
  admin: () => Promise<AdminResolution>,
): Promise<Response | null> {
  if (url.pathname !== '/api/admin/report-digest') return null
  if (request.method !== 'POST') {
    return respond({ error: 'Method not allowed' }, { status: 405 })
  }
  if (!(await admin()).authorized) {
    return respond({ error: 'Admin key required' }, { status: 403 })
  }
  return respond(await sendReportDigest(env, Date.now()))
}
