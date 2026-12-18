// ============================================================
// The Blocked singers list's words
// ============================================================
//
// One wording for the phone's Settings screen (BlockedSingersScreen.tsx in
// the native shell) and the web's account settings (BlockedSingersList.tsx):
// "Settings, Blocked singers" is where the block sheet says a block is
// undone, on either. The words themselves are blocked-list.messages.ts.

import type { ModerationProblem } from '@/db/services/moderation-service'
import { BLOCKED_LIST, BLOCKED_LIST_ENGLISH } from './blocked-list.messages'
import { suspendedContactUrl } from './singer-sheet-copy'

export { suspendedContactUrl }

// The three lines over the list, in English, for the website's list until
// its own words move. The phone's screen reads `BLOCKED_LIST`.

/** What a block does, over the list. */
export const BLOCKED_ABOUT = BLOCKED_LIST_ENGLISH.about

/** The list with nobody on it. */
export const BLOCKED_EMPTY = BLOCKED_LIST_ENGLISH.empty

/** While the list is read. */
export const BLOCKED_LOADING = BLOCKED_LIST_ENGLISH.loading

/**
 * What stands in for the list: why it could not be read, or that nobody is
 * signed in to read it for (blocked-list-flow.ts).
 */
export type ListStop = ModerationProblem | 'signed-out'

export interface ListFailedWords {
  title: string
  body: string
  /** The one way on: sign in, try again, or write to us. */
  next: 'sign-in' | 'retry' | 'contact'
}

/** Why the list is not shown, and the way on. */
export function listFailedWords(stop: ListStop): ListFailedWords {
  switch (stop) {
    case 'signed-out':
      return {
        title: BLOCKED_LIST.signedOutTitle,
        body: BLOCKED_LIST.signedOut,
        next: 'sign-in',
      }
    case 'refused':
      return {
        title: BLOCKED_LIST.refusedTitle,
        body: BLOCKED_LIST.refused,
        next: 'sign-in',
      }
    case 'account':
      return {
        title: BLOCKED_LIST.accountTitle,
        body: BLOCKED_LIST.account,
        next: 'sign-in',
      }
    case 'suspended':
      return {
        title: BLOCKED_LIST.suspendedTitle,
        body: BLOCKED_LIST.suspended,
        next: 'contact',
      }
    case 'server':
      return {
        title: BLOCKED_LIST.failedTitle,
        body: BLOCKED_LIST.server,
        next: 'retry',
      }
    default:
      return {
        title: BLOCKED_LIST.failedTitle,
        body: BLOCKED_LIST.failed,
        next: 'retry',
      }
  }
}

/** Why a block could not be lifted. */
export function unblockFailedWords(
  problem: ModerationProblem,
  name: string,
): string {
  switch (problem) {
    case 'refused':
    case 'account':
      return BLOCKED_LIST.unblockSignIn({ name })
    case 'busy':
      return BLOCKED_LIST.unblockBusy
    case 'server':
      return BLOCKED_LIST.unblockServer({ name })
    default:
      return BLOCKED_LIST.unblockFailed({ name })
  }
}

/** "Blocked today", "Blocked 3 days ago": when, without a clock. */
export function blockedWhen(createdAt: string, now = Date.now()): string {
  const at = Date.parse(createdAt)
  if (Number.isNaN(at)) return BLOCKED_LIST.blocked
  const days = Math.floor((now - at) / 86_400_000)
  if (days <= 0) return BLOCKED_LIST.blockedToday
  if (days === 1) return BLOCKED_LIST.blockedYesterday
  if (days < 30) return BLOCKED_LIST.blockedDaysAgo(days)
  const months = Math.round(days / 30)
  return months === 1
    ? BLOCKED_LIST.blockedAMonthAgo
    : BLOCKED_LIST.blockedMonthsAgo(months)
}
