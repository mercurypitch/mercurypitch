// ============================================================
// The question before something is gone, the messages
// ============================================================
//
// TRANSLATOR NOTE. Before the app deletes something, or does something else
// that cannot be taken back, it asks in a small dialog: a title, a line or
// two, and two buttons. Some thirty screens ask through this one, and most
// bring their own title, line and answers. These are the words the dialog
// has of its own.
//
// `{phrase}` is the word the singer has to type, in bold. The screen brings
// it and compares it with what is typed, so it is drawn as it is and never
// translated here.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The two answers, for a screen that brings none: the way back, and the
  // one that deletes, after a trash can.
  cancel: 'Cancel',
  delete: 'Delete',
  // Over an empty box, where a slip would cost the most: nothing is deleted
  // until the word is typed.
  typePhrase: 'Type {phrase} to confirm',
} as const

export type ConfirmDialogMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font.
 *
 *   cancel, delete
 *                 the two answers on one row, 8 px apart: 207 px of Inter 400
 *                 and 500 at 13.6 px (6.77 px a character) for the two, 30
 *                 characters. A screen that brings its own second answer has
 *                 the 20 beside `cancel`
 *
 * `typePhrase` is a line over the box, and wraps.
 */
const BUDGETS = {
  cancel: 10,
  delete: 20,
} as const

export const CONFIRM_DIALOG = /* @__PURE__ */ defineCopy(
  'i18n:confirm-dialog',
  EN,
  {
    es: () => import('./confirm-dialog.messages.es'),
    de: () => import('./confirm-dialog.messages.de'),
    fr: () => import('./confirm-dialog.messages.fr'),
    it: () => import('./confirm-dialog.messages.it'),
    hr: () => import('./confirm-dialog.messages.hr'),
  },
  { budgets: BUDGETS },
)
