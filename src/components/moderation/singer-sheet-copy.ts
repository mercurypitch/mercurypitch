// ============================================================
// The singer sheet's words
// ============================================================
//
// What SingerSheet.tsx says, kept apart so the wording is tested on its
// own: the reasons a report can give, in the worker's own order
// (report-rules.ts), and every way a report or a block can fail, in plain
// words that say what happened and what the singer can do next. The words
// themselves are singer-sheet.messages.ts; what goes to the contact form
// stays in English, as a message to support does.

import type { ModerationProblem, ReportKind, ReportReason, } from '@/db/services/moderation-service'
import { REPORT_NOTE_MAX } from '@/db/services/moderation-service'
import { contactFormUrl } from '@/lib/contact-links'
import { SINGER_SHEET, SINGER_SHEET_ENGLISH } from './singer-sheet.messages'

/** Each reason the worker takes, as the sheet asks it, read when shown. */
export const REASON_WORDS: Readonly<Record<ReportReason, string>> = {
  get offensive(): string {
    return SINGER_SHEET.reason('offensive')
  },
  get abuse(): string {
    return SINGER_SHEET.reason('abuse')
  },
  get sexual(): string {
    return SINGER_SHEET.reason('sexual')
  },
  get spam(): string {
    return SINGER_SHEET.reason('spam')
  },
  get impersonation(): string {
    return SINGER_SHEET.reason('impersonation')
  },
  get other(): string {
    return SINGER_SHEET.reason('other')
  },
}

/**
 * What a block does, in English, for the Community screen's hidden result
 * until that screen's words move. The sheet reads `SINGER_SHEET.blockWords`.
 */
export const BLOCK_WORDS = SINGER_SHEET_ENGLISH.blockWords

/** "12 of 500": the note's length against the most the worker takes. */
export function noteCount(note: string): string {
  return SINGER_SHEET.noteCount(REPORT_NOTE_MAX, { count: note.length })
}

/**
 * The contact form, on its support topic (the only topics it takes are
 * `ContactTopic`'s), with a first line naming the report it is about.
 */
export function reportContactUrl(
  displayName: string,
  kind: ReportKind,
  id: string,
): string {
  return contactFormUrl(
    'support',
    `About a report on ${displayName} (${kind} ${id}):\n\n`,
  )
}

/** The contact form for a suspended account, about the suspension. */
export function suspendedContactUrl(): string {
  return contactFormUrl('support', 'About my suspended account:\n\n')
}

export type SheetAction = 'report' | 'block'

/** The sheet's panes (SingerSheet.tsx). */
export type SheetPane =
  | 'choose'
  | 'report'
  | 'sent'
  | 'already'
  | 'block'
  | 'blocked'
  | 'account'
  | 'problem'

/** What failed, and why. */
export interface SheetProblem {
  action: SheetAction
  problem: ModerationProblem
}

export interface ProblemWords {
  title: string
  body: string
  /** What a second try means: the same request, back to the report, none. */
  retry: 'again' | 'edit' | null
  /** Whether signing in is the way on. */
  signIn: boolean
  /** The contact form under the words: about the report, the account, none. */
  contact: 'report' | 'account' | null
}

/** Why a report or a block did not happen, and what to do about it. */
export function problemWords(
  action: SheetAction,
  problem: ModerationProblem,
  name: string,
): ProblemWords {
  const failed = SINGER_SHEET.failedTitle(action, { name })
  const words = (
    body: string,
    retry: ProblemWords['retry'] = null,
  ): ProblemWords => ({
    title: failed,
    body,
    retry,
    signIn: false,
    contact: action === 'report' ? 'report' : null,
  })
  switch (problem) {
    case 'account':
      return {
        title: SINGER_SHEET.accountTitle,
        body: SINGER_SHEET.account,
        retry: null,
        signIn: true,
        contact: 'report',
      }
    case 'refused':
      return {
        title: SINGER_SHEET.refusedTitle,
        body: SINGER_SHEET.refused,
        retry: null,
        signIn: true,
        contact: null,
      }
    case 'suspended':
      return {
        title: SINGER_SHEET.suspendedTitle,
        body: SINGER_SHEET.suspended,
        retry: null,
        signIn: false,
        contact: 'account',
      }
    case 'missing':
      return words(SINGER_SHEET.missing(action))
    case 'self':
      return words(SINGER_SHEET.self(action))
    case 'invalid':
      return words(SINGER_SHEET.invalid, 'edit')
    case 'busy':
      return words(SINGER_SHEET.busy(action))
    case 'full':
      return words(SINGER_SHEET.full)
    case 'unreachable':
      return words(SINGER_SHEET.unreachable, 'again')
    case 'server':
      return words(SINGER_SHEET.server, 'again')
  }
}

/** The title over a pane, which takes the focus as the pane opens. */
export function paneTitle(
  pane: SheetPane,
  name: string,
  failed: SheetProblem | null,
): string {
  switch (pane) {
    case 'choose':
      return name
    case 'report':
      return SINGER_SHEET.reportTitle({ name })
    case 'sent':
      return SINGER_SHEET.sentTitle
    case 'already':
      return SINGER_SHEET.alreadyTitle
    case 'block':
      return SINGER_SHEET.blockTitle({ name })
    case 'blocked':
      return SINGER_SHEET.blockedTitle({ name })
    case 'account':
      return problemWords('report', 'account', name).title
    case 'problem':
      return failed === null
        ? name
        : problemWords(failed.action, failed.problem, name).title
  }
}
