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

/**
 * The longest text each tight slot holds on the phone's screen at 390 px,
 * measured in a store-contents build with its group, row and buttons drawn
 * from their own classes in a Settings screen: a slot's width over the
 * wider of an English and a Spanish sample's average advance in its font.
 *
 *   the group title  322 px of Inter 500 at 11 px in capitals, 0.04 em
 *                    apart (7.15 px a character)
 *   Unblock          Inter 600 at 15 px (7.53): half the row, 320 px of
 *                    content, less the button's padding, 128 px
 *   the one button   Try again, Sign in or Contact us: the screen's
 *                    button, 350 px less its padding, 306 px of Inter 600
 *                    at 17 px (8.54)
 */
const BUDGETS = {
  listTitle: 45,
  unblock: 16,
  unblocking: 16,
  tryAgain: 35,
  signIn: 35,
  contactUs: 35,
} as const

export const BLOCKED_LIST = /* @__PURE__ */ defineCopy(
  'i18n:blocked-list',
  EN,
  {
    es: () => import('./blocked-list.messages.es'),
    de: () => import('./blocked-list.messages.de'),
    fr: () => import('./blocked-list.messages.fr'),
    it: () => import('./blocked-list.messages.it'),
    hr: () => import('./blocked-list.messages.hr'),
  },
  { budgets: BUDGETS },
)
