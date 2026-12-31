// ============================================================
// Deleting the account, the messages: the loss named before anything
// happens
// ============================================================
//
// TRANSLATOR NOTE. The screen that deletes the account: what goes, what
// stays on the device in hand, a way to do it on the web, the button, the
// question it asks once, and the note on Settings once it is done. A guest,
// a device with an account the app made online for it, has no way of
// signing in to lose, so its first line is its own.
//
//   an account     the singer's sign-in and the history it keeps (glossary:
//                  cuenta)
//   delete         to erase for good (glossary: eliminar)
//   a voiceprint   the measure of a singer's range (glossary: huella vocal)
//   a take         a recording of the singer, kept only on the device that
//                  made it
//   credits        what a singer bought and has not spent yet
//
// A sentence that names the device in hand is a choice of three whole
// sentences: `phone`, `iPad`, and `tablet` (an Android tablet).
//
// "Sign in with Apple" in `appleLabel` is Apple's name for its way of
// signing in: write it as Apple gives it in your language. Kept as written
// in every language: "Mercury Pitch", the app's name; "Apple"; and
// "mercurypitch.com", the app's website, in `elsewhere`.
//
// The headings, the rows' labels, the button and the question's title and
// answer have room for so much (the budgets below); the rest wraps.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // At the top of the screen.
  lead: 'Deleting cannot be undone. This is what happens.',
  // A heading, in capitals, over what goes.
  goesTitle: 'What goes',
  goesAccount: 'Your account, and each way of signing in to it',
  // A guest's first line: the account the app made online for the device.
  goesGuest: select({
    phone: 'The account saved online for this phone',
    iPad: 'The account saved online for this iPad',
    tablet: 'The account saved online for this tablet',
  }),
  goesHistory: 'The history and voiceprints kept in it',
  goesBoards: 'Leaderboard entries and any unspent credits',
  // Only for an account made with Sign in with Apple, and the line under
  // it.
  appleLabel: 'Sign in with Apple stops for Mercury Pitch',
  appleSub: 'Apple is told to forget the link.',
  // A heading, in capitals, over what stays.
  staysTitle: select({
    phone: 'What stays on this phone',
    iPad: 'What stays on this iPad',
    tablet: 'What stays on this tablet',
  }),
  staysLabel: 'Takes and practice kept here',
  // "a new identity": the device goes on as if it were new to the app.
  staysSub: select({
    phone: 'They stay, under a new identity for this phone.',
    iPad: 'They stay, under a new identity for this iPad.',
    tablet: 'They stay, under a new identity for this tablet.',
  }),
  // Under them, for a signed-in account: the same on the web.
  elsewhere:
    'No app to hand? The same button is in Settings at mercurypitch.com, once you sign in.',
  button: 'Delete account',
  // The button while the account is being deleted.
  deleting: 'Deleting…',
  // When the deletion failed and the server said nothing of why.
  failed: 'Could not delete account',
  // The question before deleting, asked once: its title, its text, and the
  // answer that deletes, in red.
  questionTitle: 'Delete your account?',
  questionText:
    'This cannot be undone. Your account and the history kept in it are erased.',
  questionConfirm: 'Delete',
  // On Settings, once the account is deleted.
  deleted: select({
    phone: 'Your account is deleted. Practice on this phone stays here.',
    iPad: 'Your account is deleted. Practice on this iPad stays here.',
    tablet: 'Your account is deleted. Practice on this tablet stays here.',
  }),
} as const

export type DeleteAccountMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build as account.messages.ts measures, the rows drawn from the classes
 * the screen uses. A heading is 350 px of Inter 500 at 11 px in capitals
 * (7.15 px a character). A row's label beside its icon is 288 px of Inter
 * 400 at 15 px (7.41): the lines of what goes already take two in English,
 * so two, and what stays one. The button is 306 px of Inter 600 at 17 px
 * (8.54). The question's title is 246 px of Inter 600 at 17 px, and its
 * answer 138 px.
 */
const BUDGETS = {
  goesTitle: 48,
  goesAccount: 77,
  goesGuest: 77,
  goesHistory: 77,
  goesBoards: 77,
  appleLabel: 77,
  staysTitle: 48,
  staysLabel: 38,
  button: 35,
  deleting: 35,
  questionTitle: 28,
  questionConfirm: 16,
} as const

export const DELETE_ACCOUNT_COPY = /* @__PURE__ */ defineCopy(
  'i18n:delete-account',
  EN,
  {
    es: () => import('./delete-account.messages.es'),
    de: () => import('./delete-account.messages.de'),
    fr: () => import('./delete-account.messages.fr'),
    it: () => import('./delete-account.messages.it'),
    hr: () => import('./delete-account.messages.hr'),
  },
  { budgets: BUDGETS },
)
