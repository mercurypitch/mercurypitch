// ============================================================
// Deleting the account in the website's Settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. Settings on the website: the last row of the part whose
// buttons cannot be taken back. Its button asks once more in a dialog, where
// the singer types a word before anything is deleted. The phone app has a
// screen of its own for it (its delete-account.messages.ts), where `title` is
// `button` and `notDeleted` is `failed`, in the same words.
//
//   to erase    to delete for good, with nothing kept
//   a streak    days in a row with practice
//   credits     what a singer bought and has not spent yet
//
// LEGAL, and MUST BE CLEAR, all of it. It says what is erased, what is lost
// with it and what stays, and it is what a singer agrees to before their
// account goes. Every thing named here has to be named in your language, and
// nothing that is not here.
//
// The row's own button is `delete` and the way back out of the dialog is
// `cancel` (confirm-dialog.messages.ts). The word to type is not translated.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The row ──
  // Its label, in red, and the line under it.
  label: 'Delete Account',
  what: 'Permanently erase your profile, scores, streaks, badges and settings from our servers. Unspent credits are lost. Files on this device are not affected.',

  // ── The dialog ──
  // Its title, its text, a last sentence in bold after the text, and the
  // button that deletes.
  title: 'Delete account',
  question:
    'This permanently erases your profile, scores, streaks, badges, settings and any unspent credits from our servers.',
  final: 'It cannot be undone.',
  confirm: 'Delete forever',

  // ── After it ──
  // A note in the corner of the page. The website starts anew a moment later.
  deleted: 'Account deleted',
  // The same place, when it failed and no better reason is known.
  notDeleted: 'Could not delete account',
} as const

export type DeleteAccountRowMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px. The dialog is
 * ConfirmDialog's, whose own budgets give a second answer the 20 characters
 * beside `cancel`.
 */
const BUDGETS = {
  confirm: 20,
} as const

export const DELETE_ACCOUNT_ROW = /* @__PURE__ */ defineCopy(
  'i18n:delete-account-row',
  EN,
  {},
  { budgets: BUDGETS },
)
