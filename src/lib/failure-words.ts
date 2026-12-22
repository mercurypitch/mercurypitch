// ============================================================
// Failure words: a failed call, in the language the app shows
// ============================================================
//
// In English a person reads what was always drawn: the server's sentence,
// or the message of whatever was thrown. So in English these say nothing
// (null), and who asks draws that (no-answer-copy.ts `failureLine`).
//
// In another language that English is never drawn. The line is the first of
// these that is known:
//
//   the server's reason   its code's line (server-answers.messages.ts)
//   the call              what the app says when it fails, for a server that
//                         sent no code, or one newer than this app
//                         (account-errors.messages.ts)
//   the screen            the line it hands in, for an error of no call of
//                         the account's
//   none of them          that the servers could not be reached
//
// The website shows English alone and loads none of this: the native shell
// hands these in (apps/mercurypitch/src/shell/server-words.ts).

import type { AccountLine } from './account-error'
import { AccountError } from './account-error'
import { ACCOUNT_ERRORS } from './account-errors.messages'
import { appLocale } from './i18n/locale'
import { isNoAnswer } from './no-answer-copy'
import { SERVER_ANSWERS } from './server-answers.messages'

/** The line of the server's reason, when it sent a code this app knows. */
function reasonLine(error: AccountError): string | null {
  const { code, retryAfter, reason } = error
  switch (code) {
    case undefined:
      return null
    case 'too_many_requests':
    case 'too_many_attempts':
      return retryAfter === undefined ? null : SERVER_ANSWERS[code](retryAfter)
    case 'test_account_inactive':
      return reason === 'expired' || reason === 'revoked'
        ? SERVER_ANSWERS[code](reason)
        : null
    default: {
      const line = (SERVER_ANSWERS as Record<string, unknown>)[code]
      return typeof line === 'string' ? line : null
    }
  }
}

/** One of the account's own lines, with the server's status where it has one. */
function ownLine(own: AccountLine, status?: number): string {
  const line = ACCOUNT_ERRORS[own]
  return typeof line === 'string' ? line : line({ status: status ?? '' })
}

/** The words of a failure, or null where the English it came with stands. */
export function failureWords(error: unknown, fallback?: string): string | null {
  if (appLocale() === 'en') return null
  if (error instanceof AccountError) {
    const reason = reasonLine(error)
    if (reason !== null) return reason
    if (error.own !== undefined) return ownLine(error.own, error.status)
  }
  // Neither of these got to a server: a call given up on, and what fetch()
  // throws with no network at all.
  if (isNoAnswer(error) || error instanceof TypeError) {
    return ACCOUNT_ERRORS.noAnswer
  }
  return fallback ?? ACCOUNT_ERRORS.noAnswer
}

/** One of the account's own lines for a notice, or null in English. */
export function accountLineWords(line: AccountLine): string | null {
  return appLocale() === 'en' ? null : ownLine(line)
}
