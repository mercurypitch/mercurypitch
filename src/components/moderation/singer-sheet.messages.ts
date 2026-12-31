// ============================================================
// The singer sheet, the messages: report a singer, or block one
// ============================================================
//
// TRANSLATOR NOTE. The sheet opens on one singer from a board (a ranking,
// Community) and offers two things: a report, which the people behind
// Mercury Pitch read within a day, and a block, after which the two
// singers no longer see each other's names or posts. {name} is the
// singer's name as they wrote it, and stays as it is. "Mercury Pitch" is
// the app's name and stays as it is too.
//
// "Settings, Blocked singers" says where a block is undone: the Settings
// tab, then its Blocked singers screen. Write both names as the app shows
// them in your language.
//
// The messages that say what went wrong come in pairs where a report and
// a block need different words: one `select`, with a case for each.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The sheet ──
  // The sheet's name for a screen reader.
  sheetName: 'Report or block {name}',
  // The head's buttons, named for a screen reader: back to the first
  // pane, and close the sheet.
  back: 'Back',
  close: 'Close',

  // ── The first pane: two choices ──
  report: 'Report',
  reportLine: 'Tell us what is wrong. We read every report within a day.',
  block: 'Block',
  blockLine: "You will not see each other's names or posts.",

  // ── The report ──
  reportTitle: 'Report {name}',
  reasons: 'Why are you reporting this?',
  // Each reason a report can give, in the server's own order.
  reason: select({
    offensive: 'Offensive name or words',
    abuse: 'Bullying or harassment',
    sexual: 'Sexual content',
    spam: 'Spam',
    impersonation: 'Pretending to be someone else',
    other: 'Something else',
  }),
  noteLabel: 'Anything else we should know? Optional.',
  // Under the note: how long it is against the most it can be, "12 of
  // 500". {n} is the most.
  noteCount: plural({ other: '{count} of {n}' }),
  send: 'Send report',
  sending: 'Sending…',
  // A line under the report, ending in a link to the contact form.
  tellUsMore: 'Need to tell us more?',
  contactUs: 'Contact us',

  // ── After the report ──
  sentTitle: 'Report sent',
  sent: 'Thanks. We read every report within a day.',
  // The singer had reported this already, and that report is still open.
  alreadyTitle: 'We have your report already',
  already:
    'Your earlier report on this is still open, so nothing new was sent. We read every report within a day.',
  done: 'Done',

  // ── The block ──
  blockTitle: 'Block {name}?',
  // What a block does, said before it and again once it is done.
  blockWords:
    "You will not see each other's names or posts. You can unblock them in Settings, Blocked singers.",
  // The button that blocks.
  blockName: 'Block {name}',
  blocking: 'Blocking…',
  cancel: 'Cancel',
  blockedTitle: '{name} is blocked',

  // ── What went wrong ──
  // The title over most of what follows.
  failedTitle: select({
    report: 'Could not send the report',
    block: 'Could not block {name}',
  }),
  // Somebody not signed in, or signed in without an account of their own.
  accountTitle: 'Sign in to report or block',
  account:
    'Reports and blocks are for registered singers. Sign in or create an account, or tell us about it through the contact form.',
  // The server no longer takes this device's sign-in.
  refusedTitle: 'Sign in again',
  refused:
    'This device is no longer signed in to your account. Sign in again to report or block.',
  suspendedTitle: 'This account is suspended',
  suspended:
    'A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form.',
  // What was reported, or the singer, is gone.
  missing: select({
    report:
      'This is no longer there to report. It may have been taken down already.',
    block: 'This singer is no longer on Mercury Pitch.',
  }),
  self: select({
    report: 'You cannot report yourself.',
    block: 'You cannot block yourself.',
  }),
  invalid: 'Part of this report could not be sent. Check it and try again.',
  // Too many in an hour.
  busy: select({
    report: 'You have sent a lot of reports in the last hour. Try again later.',
    block:
      'You have blocked or unblocked a lot of singers in the last hour. Try again later.',
  }),
  full: 'You have blocked as many singers as you can. Unblock someone in Settings, Blocked singers, first.',
  unreachable:
    'Could not reach Mercury Pitch. Check the connection and try again.',
  server: 'Mercury Pitch could not answer just now. Try again in a moment.',
  tryAgain: 'Try again',
  signIn: 'Sign in',
  // A line ending in a link to the contact form, for a suspended account.
  aboutAccount: 'About your account?',
} as const

export type SingerSheetMessages = typeof EN

/**
 * The English as written, for a screen outside the sheet that shows its
 * words in a string of its own until that screen's words move (Community's
 * hidden result reads `blockWords` through singer-sheet-copy.ts).
 */
export const SINGER_SHEET_ENGLISH: SingerSheetMessages = EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build with the sheet drawn from its own classes in a
 * panel as wide as the kit Sheet's: a slot's width over the wider of an
 * English and a Spanish sample's average advance in its font, Inter 600 at
 * 16 px (8.04 px a character).
 *
 *   a choice's name  beside its chevron, 292 px
 *   a button         across the sheet, 358 px less its padding and border,
 *                    320 px
 *
 * The titles wrap by design and have no budget. `{name}` is counted as
 * written.
 */
const BUDGETS = {
  report: 36,
  block: 36,
  send: 39,
  sending: 39,
  blockName: 39,
  blocking: 39,
  cancel: 39,
  done: 39,
  tryAgain: 39,
  signIn: 39,
} as const

export const SINGER_SHEET = /* @__PURE__ */ defineCopy(
  'i18n:singer-sheet',
  EN,
  {
    es: () => import('./singer-sheet.messages.es'),
    de: () => import('./singer-sheet.messages.de'),
    fr: () => import('./singer-sheet.messages.fr'),
    it: () => import('./singer-sheet.messages.it'),
    hr: () => import('./singer-sheet.messages.hr'),
  },
  { budgets: BUDGETS },
)
