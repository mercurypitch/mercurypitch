// ============================================================
// Practice-mail plan — which mail an account is due today, if any
// ============================================================
//
// Pure: practice-mails-job.ts reads the rows and sends, this decides.
//
//   Day 2 after the address was confirmed: a way in, when nothing is saved yet.
//   Day 7: the first week, when there was practice in it.
//   Mondays, the first at least a week after day 7: last week's practice.
//   Wednesdays, when last week had none and this one has none so far: this
//   week's challenge. After four of them in a row one last mail, then none
//   until there is practice again or a fresh yes.
//
// Why Wednesdays: a challenge ends on Sunday night and stays on the board for
// two more days, because late attempts still count (WEEKLY_GRACE_MS,
// index.ts). The week's new one is there from Wednesday on.
//
// Days are calendar days in Zagreb, where the job's morning is. The server
// keeps nobody's time zone, so for a singer far away a late evening can count
// for the next day. Whole days are also what keeps a week at seven of them:
// seven times 24 hours back from a morning touch eight.

import { zagrebTime } from './price-list'

export const DAY_MS = 86_400_000

/** How far back a plan reads practice: two weeks, and a day for the zones. */
export const PRACTICE_LOOKBACK_DAYS = 15

/** From this day after confirming on, a mail comes once a week at most. */
export const FIRST_MONDAY_DAY = 14

/** Challenges without practice before the last mail. */
const QUIET_WEEKS = 4

/** The most of a melody's name a mail repeats. */
const NAME_MAX = 80

export interface PracticeSession {
  at: string
  /** What was hit, when the session counts notes. */
  notes: { melody: string; hit: number; total: number } | null
}

export interface PracticeMailSend {
  mailKey: string
  kind: string
  sentAt: string
}

export interface PracticeMailAccount {
  confirmedAt: string
  optInAt: string | null
  /** The newest practice of all time, or null. */
  lastPracticeAt: string | null
  /** The last PRACTICE_LOOKBACK_DAYS of it. */
  practice: readonly PracticeSession[]
  sends: readonly PracticeMailSend[]
}

export interface Challenge {
  title: string
  description: string
  endsAt: string
}

export interface BestSession {
  name: string
  /** Whole percent of the notes hit, 0 to 100. */
  percent: number
}

export type PracticeMailContent =
  | { kind: 'day2' }
  | { kind: 'day7'; days: number; sessions: number; best: BestSession | null }
  | {
      kind: 'weekly_practice'
      days: number
      sessions: number
      best: BestSession | null
      prevBestPercent: number | null
    }
  | {
      kind: 'weekly_challenge'
      challengeTitle: string
      challengeDescription: string
    }
  | { kind: 'paused' }

export interface PlannedMail {
  mailKey: string
  content: PracticeMailContent
}

/** The calendar day in Zagreb, as days since 1 January 1970. */
export function zagrebDay(ms: number): number {
  return Date.parse(zagrebTime(new Date(ms)).day) / DAY_MS
}

const MONDAY = 1
const WEDNESDAY = 3

/** 0 is Sunday. Day 0 was a Thursday. */
const weekday = (day: number): number => (day + 4) % 7

/** Whether the day has a mail for accounts past their first two weeks. */
export const isMailDay = (day: number): boolean =>
  weekday(day) === MONDAY || weekday(day) === WEDNESDAY

const dayName = (day: number): string =>
  new Date(day * DAY_MS).toISOString().slice(0, 10)

/** An ISO time in ms, or null for one that is missing or unreadable. */
function timeOf(iso: string | null): number | null {
  const ms = iso === null ? Number.NaN : Date.parse(iso)
  return Number.isFinite(ms) ? ms : null
}

interface Stretch {
  days: number
  sessions: number
  best: BestSession | null
}

interface RankedSession extends BestSession {
  total: number
  ms: number
}

/** More percent is better, then more notes, then the newer one. */
const better = (a: RankedSession, b: RankedSession): RankedSession =>
  (b.percent - a.percent || b.total - a.total || b.ms - a.ms) > 0 ? b : a

/** A session as a mail can name it, or null when it counted no notes. */
function ranked(session: PracticeSession, ms: number): RankedSession | null {
  const { notes } = session
  const melody = notes?.melody.trim() ?? ''
  if (notes === null || notes.total <= 0 || melody === '') return null
  const percent = Math.round((notes.hit * 100) / notes.total)
  return {
    name: melody.length > NAME_MAX ? `${melody.slice(0, NAME_MAX)}…` : melody,
    percent: Math.min(100, Math.max(0, percent)),
    total: notes.total,
    ms,
  }
}

/** The practice of `length` days from `first` on. */
function practiceIn(
  practice: readonly PracticeSession[],
  first: number,
  length: number,
): Stretch {
  const days = new Set<number>()
  const withNotes: RankedSession[] = []
  let sessions = 0
  for (const session of practice) {
    const ms = timeOf(session.at)
    if (ms === null) continue
    const day = zagrebDay(ms)
    if (day < first || day >= first + length) continue
    days.add(day)
    sessions += 1
    const entry = ranked(session, ms)
    if (entry !== null) withNotes.push(entry)
  }
  const best =
    withNotes.length === 0 ? null : withNotes.reduce((a, b) => better(a, b))
  return {
    days: days.size,
    sessions,
    best: best === null ? null : { name: best.name, percent: best.percent },
  }
}

/** What goes out after a week without practice, or null when there was some,
 *  that week or since `monday`. */
async function planQuietWeek(
  account: PracticeMailAccount,
  monday: number,
  nowMs: number,
  challenge: () => Promise<Challenge | null>,
): Promise<PracticeMailContent | null> {
  if (practiceIn(account.practice, monday - 7, 14).sessions > 0) return null
  const pausedAt = Math.max(
    0,
    ...account.sends
      .filter((send) => send.kind === 'paused')
      .map((send) => timeOf(send.sentAt) ?? 0),
  )
  // What starts the count again: practice, or a fresh yes.
  const since = Math.max(
    timeOf(account.lastPracticeAt) ?? 0,
    timeOf(account.optInAt) ?? 0,
  )
  if (pausedAt > since) return null

  const quiet = account.sends.filter(
    (send) =>
      send.kind === 'weekly_challenge' && (timeOf(send.sentAt) ?? 0) > since,
  ).length
  if (quiet >= QUIET_WEEKS) return { kind: 'paused' }

  const current = await challenge()
  // One that has ended may still be on the board. It is not this week's.
  if (current === null || (timeOf(current.endsAt) ?? 0) <= nowMs) return null
  return {
    kind: 'weekly_challenge',
    challengeTitle: current.title,
    challengeDescription: current.description,
  }
}

/** What the week before `monday` held, or null when it held nothing. */
function lastWeekOf(
  practice: PracticeMailAccount['practice'],
  monday: number,
): PracticeMailContent | null {
  const lastWeek = practiceIn(practice, monday - 7, 7)
  if (lastWeek.sessions === 0) return null
  const before = practiceIn(practice, monday - 14, 7)
  return {
    kind: 'weekly_practice',
    ...lastWeek,
    prevBestPercent: before.best?.percent ?? null,
  }
}

/** The mail this account is due at `nowMs`, or null. */
export async function planPracticeMail(
  account: PracticeMailAccount,
  nowMs: number,
  challenge: () => Promise<Challenge | null>,
): Promise<PlannedMail | null> {
  const confirmedMs = timeOf(account.confirmedAt)
  if (confirmedMs === null) return null
  const today = zagrebDay(nowMs)
  const confirmed = zagrebDay(confirmedMs)
  const age = today - confirmed
  const sent = new Map(account.sends.map((send) => [send.mailKey, send]))

  if (age < 7) {
    const due = age >= 2 && !sent.has('day2') && account.lastPracticeAt === null
    return due ? { mailKey: 'day2', content: { kind: 'day2' } } : null
  }

  const day7 = sent.get('day7')
  if (age < FIRST_MONDAY_DAY && day7 === undefined) {
    const week = practiceIn(account.practice, confirmed, 7)
    return week.sessions > 0
      ? { mailKey: 'day7', content: { kind: 'day7', ...week } }
      : null
  }

  const firstMonday =
    day7 === undefined
      ? confirmed + FIRST_MONDAY_DAY
      : zagrebDay(timeOf(day7.sentAt) ?? nowMs) + 7
  if (!isMailDay(today)) return null
  const monday = today - (weekday(today) - MONDAY)
  // One key for the week, so that it never holds two mails.
  const mailKey = `week:${dayName(monday)}`
  if (monday < firstMonday || sent.has(mailKey)) return null

  const content =
    today === monday
      ? lastWeekOf(account.practice, monday)
      : await planQuietWeek(account, monday, nowMs, challenge)
  return content === null ? null : { mailKey, content }
}
