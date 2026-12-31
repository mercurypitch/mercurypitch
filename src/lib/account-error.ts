// ============================================================
// Account error: what a failed call about the account knows
// ============================================================
//
// Signing in, the second factor, the devices, product updates, the address,
// the password, the deletion: each of these calls throws one of these when it
// fails. The `message` is the English a screen draws: the server's sentence,
// or the service's own where the server sent none. What it carries besides is
// what the line in another language is written from, where the failure is
// drawn (failure-words.ts):
//
//   own         which call it was, as the key of its line
//               (account-errors.messages.ts)
//   code        the server's reason (workers/db-worker/src/answer-codes.ts),
//               from a server that sends one
//   retryAfter  the seconds it asks to wait, where it asks
//   reason      which of a code's cases it is, where it has more than one
//
// The services that throw it are on the first paint of many of the website's
// pages, and most visitors read those in English: no words are imported here,
// only the type of their keys. The native shell hands the words in
// (apps/mercurypitch/src/shell/server-words.ts), and so does a page of the
// website in another language (service-words.ts).

import type { AccountErrorsMessages } from './account-errors.messages'

/** A line of the account's own: what a call says when it fails. */
export type AccountLine = keyof AccountErrorsMessages

interface AccountErrorFacts {
  readonly own?: AccountLine
  readonly status?: number
  readonly code?: string
  readonly retryAfter?: number
  readonly reason?: string
  /** The answer's body, verbatim, for a screen that shows it. */
  readonly detail?: string
}

export class AccountError extends Error implements AccountErrorFacts {
  readonly own?: AccountLine
  readonly status?: number
  readonly code?: string
  readonly retryAfter?: number
  readonly reason?: string
  readonly detail?: string

  constructor(message: string, facts: AccountErrorFacts = {}) {
    super(message)
    this.name = 'AccountError'
    Object.assign(this, facts)
  }
}

/** The fields of an answer's body; none for a body that is no object. */
function fieldsOf(detail: string): Record<string, unknown> {
  try {
    const body: unknown = JSON.parse(detail)
    return typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

function textOf(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined
}

/**
 * The error of a call the server refused. Its message is the server's
 * sentence, written to be shown as it is, or `english` where a proxy's page
 * or an empty body has none.
 */
export async function accountError(
  res: Response,
  english: string,
  own?: AccountLine,
): Promise<AccountError> {
  const detail = await res.text().catch(() => '')
  const { error, code, retryAfter, reason } = fieldsOf(detail)
  return new AccountError(textOf(error) ?? english, {
    own,
    status: res.status,
    code: textOf(code),
    retryAfter: typeof retryAfter === 'number' ? retryAfter : undefined,
    reason: textOf(reason),
    detail,
  })
}

/** The error of a call that needs an account, made with nobody signed in. */
export function notSignedIn(): AccountError {
  return new AccountError('Not signed in', { own: 'notSignedIn' })
}

type NoticeWords = (line: AccountLine) => string | null

let noticeWords: NoticeWords | undefined

/**
 * Give the notices about a session its words, until the returned release is
 * called. Null keeps the notice's English.
 */
export function sayAccountNotices(words: NoticeWords): () => void {
  noticeWords = words
  return () => {
    if (noticeWords === words) noticeWords = undefined
  }
}

/** What a notice says as it is raised: in the app's language, or `english`. */
export function accountNotice(line: AccountLine, english: string): string {
  return noticeWords?.(line) ?? english
}
