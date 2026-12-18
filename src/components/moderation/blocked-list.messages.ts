// ============================================================
// The Blocked singers list, the messages: whom this account blocked
// ============================================================
//
// TRANSLATOR NOTE. The list shows every singer this account blocked, each
// with when, and unblocks them one at a time. A singer and a singer they
// blocked no longer see each other's names or posts. {name} is a singer's
// name as they wrote it, and stays as it is. "Mercury Pitch" is the app's
// name and stays as it is too.
//
// The phone shows the list as a screen of Settings, the website in its
// account settings. Where the list cannot be shown, a title in bold and a
// line or two take its place, then one button.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // Over the list: what a block does.
  about:
    "You and a singer you blocked do not see each other's names or posts. Unblock them to see each other again.",
  empty:
    'You have not blocked anyone. A singer you block from a board shows here.',
  loading: 'Loading the singers you blocked',
  // The phone's title over the list.
  listTitle: 'Blocked',

  // ── Under each singer: when they were blocked ──
  blockedToday: 'Blocked today',
  blockedYesterday: 'Blocked yesterday',
  blockedDaysAgo: plural({ other: 'Blocked {n} days ago' }),
  // From 30 days to 44.
  blockedAMonthAgo: 'Blocked a month ago',
  // From 45 days on, in whole months.
  blockedMonthsAgo: plural({ other: 'Blocked {n} months ago' }),
  // When could not be read.
  blocked: 'Blocked',

  // ── Each singer's button ──
  unblock: 'Unblock',
  // Its name for a screen reader.
  unblockName: 'Unblock {name}',
  unblocking: 'Unblocking…',

  // ── An unblock that failed ──
  // The server no longer takes this device's sign-in, or there is no
  // account to sign in to.
  unblockSignIn: 'Sign in again to unblock {name}.',
  unblockBusy:
    'You have blocked or unblocked a lot of singers in the last hour. Try again later.',
  unblockServer:
    'Could not unblock {name}. Mercury Pitch could not answer just now. Try again in a moment.',
  unblockFailed:
    'Could not unblock {name}. Check the connection and try again.',

  // ── In place of the list: a title, then a line or two ──
  signedOutTitle: 'Sign in to see whom you blocked',
  signedOut: 'Your blocks are kept with your account.',
  // The server no longer takes this device's sign-in.
  refusedTitle: 'Sign in again',
  refused:
    'This device is no longer signed in to your account. Sign in again to see whom you blocked.',
  // Signed in without an account of their own.
  accountTitle: 'Blocking is for registered singers',
  account:
    'Sign in or create an account to block a singer and see whom you blocked.',
  suspendedTitle: 'This account is suspended',
  suspended:
    'A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form.',
  failedTitle: 'Could not load the singers you blocked.',
  // Under `failedTitle`: the server failed, or could not be reached.
  server: 'Mercury Pitch could not answer just now. Try again in a moment.',
  failed: 'Check the connection and try again.',
  // The one button under it.
  tryAgain: 'Try again',
  signIn: 'Sign in',
  contactUs: 'Contact us',
} as const

export type BlockedListMessages = typeof EN

/**
 * The English as written, for the website's list, which shows the words
 * over it as strings of its own until its own words move
 * (blocked-list-copy.ts).
 */
export const BLOCKED_LIST_ENGLISH: BlockedListMessages = EN

export const BLOCKED_LIST = /* @__PURE__ */ defineCopy('i18n:blocked-list', EN)
