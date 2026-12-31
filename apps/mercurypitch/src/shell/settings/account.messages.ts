// ============================================================
// The account, the messages: the Account screen, its row, and what stays
// ============================================================
//
// TRANSLATOR NOTE. What a singer reads about their account: Settings' first
// row and the More sheet's Account line, the Account screen signed out
// (what an account adds) and signed in (who, how they sign in, the
// account's own settings), the question before signing out, the note after
// signing in to an account that already had a history, the screen that
// changes the account's name, and Storage's lines on where each kind of
// record is kept.
//
//   an account     the singer's sign-in and the history it keeps (glossary:
//                  cuenta)
//   the history    the runs, voiceprints and progress the account keeps
//   a run          one go at an exercise or a song
//   a take         a recording of the singer, kept only on the device that
//                  made it
//   a voiceprint   the measure of a singer's range (glossary: huella vocal)
//   the web        the app's website, where the same account works
//   keep           to store: "Sign in to keep your runs" (glossary:
//                  guardar), never to go on doing something
//
// A sentence that names the device in hand is a choice of three whole
// sentences: `phone`, `iPad`, and `tablet` (an Android tablet). A count is
// a plural; the same count on each device is a plural per device
// (`devicesPhone`, `devicesIpad`, `devicesTablet`).
//
// Kept in English in every language (sameAsEnglish): no key. "Apple" and
// "Google" in `provider` are the companies' names, "Leagues" and "Legends"
// in `boardsSub` are the names of two of the app's boards, and "Android"
// in `relayNote` is the system's.
//
// Labels, values and buttons are one line each (the budgets below); the
// lines under them, the notes and the questions' texts wrap.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Settings' first row, with no account on the device ──
  rowLabel: 'Account',
  rowSub: select({
    phone: 'Practicing on this phone',
    iPad: 'Practicing on this iPad',
    tablet: 'Practicing on this tablet',
  }),
  // The row's value: what pressing it does.
  rowValue: 'Sign in',
  // The More sheet's Account row's line, with no account on the device.
  moreSignedOut: 'Sign in to keep your runs',

  // ── The Account screen, with no account ──
  // The card's title and its line, before any account.
  noAccountTitle: 'No account yet',
  noAccountBody: select({
    phone: 'Everything you practice is kept on this phone.',
    iPad: 'Everything you practice is kept on this iPad.',
    tablet: 'Everything you practice is kept on this tablet.',
  }),
  // The card after the device signed out of an account: the account's
  // history is not shown here, and not gone.
  signedOutTitle: 'Signed out',
  signedOutBody: select({
    phone:
      "Your account's history shows again when you sign in. Everything you practice is kept on this phone.",
    iPad: "Your account's history shows again when you sign in. Everything you practice is kept on this iPad.",
    tablet:
      "Your account's history shows again when you sign in. Everything you practice is kept on this tablet.",
  }),
  // The heading over three promises, in capitals.
  addsTitle: 'An account adds',
  // Not "all of it": of exercise runs and Ear Lab readings an account keeps
  // the newest (the caps in src/lib/practice-lists.ts).
  promiseHistory: 'Your practice history, kept online',
  // "your next phone": the one the singer has after this one.
  promiseNext: select({
    phone: 'On your next phone, and on the web',
    iPad: 'On your next iPad, and on the web',
    tablet: 'On your next tablet, and on the web',
  }),
  promiseLost: select({
    phone: 'Still yours if this phone is lost',
    iPad: 'Still yours if this iPad is lost',
    tablet: 'Still yours if this tablet is lost',
  }),
  // Under the promises: takes never go online.
  takesStay: select({
    phone: 'Takes stay on this phone.',
    iPad: 'Takes stay on this iPad.',
    tablet: 'Takes stay on this tablet.',
  }),
  signInOrCreate: 'Sign in or create an account',

  // ── The Account screen, signed in ──
  // The name shown for an account that has none.
  displayName: 'Your account',
  // How the singer signs in, under their name.
  provider: select({
    apple: 'Signed in with Apple',
    google: 'Signed in with Google',
    email: 'Signed in with email',
  }),
  // Under an address Apple made up for the singer, which hides their own.
  relayNote:
    'Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android.',
  copyAddress: 'Copy address',
  addressCopied: 'Address copied',
  copyFailed: 'Could not copy it. Press and hold the address to copy it.',
  // No connection: `offlineTitle` in bold, then `offlineBody`.
  offlineTitle: 'Could not reach your account just now.',
  offlineBody: select({
    phone: 'You are still signed in on this phone; your practice here is safe.',
    iPad: 'You are still signed in on this iPad; your practice here is safe.',
    tablet:
      'You are still signed in on this tablet; your practice here is safe.',
  }),
  tryAgain: 'Try again',

  // ── The account's own settings ──
  // A row beside the account's name.
  name: 'Name',
  twoStep: 'Two-step sign-in',
  twoStepOff: select({
    phone: 'Turn it on from the web. This phone asks for the code.',
    iPad: 'Turn it on from the web. This iPad asks for the code.',
    tablet: 'Turn it on from the web. This tablet asks for the code.',
  }),
  twoStepOn: select({
    phone: 'Change it from the web. This phone asks for the code.',
    iPad: 'Change it from the web. This iPad asks for the code.',
    tablet: 'Change it from the web. This tablet asks for the code.',
  }),
  // Two-step sign-in's value.
  on: 'On',
  off: 'Off',
  devices: 'Devices',
  // Under Devices: the device in hand, alone or with how many others the
  // account is signed in on.
  devicesHere: select({
    phone: 'This phone',
    iPad: 'This iPad',
    tablet: 'This tablet',
  }),
  devicesPhone: plural({
    one: 'This phone and {n} other',
    other: 'This phone and {n} others',
  }),
  devicesIpad: plural({
    one: 'This iPad and {n} other',
    other: 'This iPad and {n} others',
  }),
  devicesTablet: plural({
    one: 'This tablet and {n} other',
    other: 'This tablet and {n} others',
  }),
  blocked: 'Blocked singers',
  // A switch: the app's news, by email.
  news: 'Product news by email',
  newsOn: 'You will hear from us when something big ships',
  newsOff: 'You are off the product news list',
  // A switch: the singer's name on the boards other singers see.
  boards: 'Show my name on public boards',
  boardsSub: 'Leagues, Legends and the leaderboard',
  boardsOn: 'Your name shows on public boards',
  // "podiums": the top three of a finished board.
  boardsOff: 'Your name is off every public board, past podiums too',
  boardsNotSaved: 'Could not save that. Try again.',

  // ── Signing out ──
  signOut: 'Sign out',
  signOutTitle: 'Sign out?',
  signOutText: select({
    phone:
      "Your practice stays on this phone. Sign in again any time to see your account's history.",
    iPad: "Your practice stays on this iPad. Sign in again any time to see your account's history.",
    tablet:
      "Your practice stays on this tablet. Sign in again any time to see your account's history.",
  }),
  signOutConfirm: 'Sign out',
  // A note at the bottom of the screen once signed out.
  signedOut: 'Signed out',

  // ── After signing in to an account that already had a history ──
  // In bold, then the counts after its colon: "Your account's history is
  // on this phone now: 38 runs and 2 voiceprints."
  fillLead: select({
    phone: "Your account's history is on this phone now:",
    iPad: "Your account's history is on this iPad now:",
    tablet: "Your account's history is on this tablet now:",
  }),
  // After the colon, so it starts in lower case in English.
  fillNone: 'no runs or voiceprints yet.',
  // `{runs}` is `fillRuns`, `{voiceprints}` is `fillVoiceprints`.
  fillCounts: '{runs} and {voiceprints}.',
  fillRuns: plural({ one: '{n} run', other: '{n} runs' }),
  fillVoiceprints: plural({
    one: '{n} voiceprint',
    other: '{n} voiceprints',
  }),
  fillTakes: 'Takes stay on the device that kept them.',
  // The history could not be read: `fillFailedTitle` in bold, then
  // `fillFailedBody`.
  fillFailedTitle: "Could not load your account's history just now.",
  fillFailedBody: select({
    phone: 'What this phone kept is still here.',
    iPad: 'What this iPad kept is still here.',
    tablet: 'What this tablet kept is still here.',
  }),

  // ── The screen that changes the account's name ──
  nameLabel: 'Name',
  nameHint: 'Shown on leaderboards and shared content.',
  nameEmpty: 'A name cannot be empty.',
  // On a button while what it saves is on its way: the name here, or the
  // voiceprints the voiceprint ask keeps (voiceprint-ask.messages.ts).
  saving: 'Saving…',
  save: 'Save',
  nameSaved: 'Name updated',

  // ── Storage: where each kind of record is kept ──
  // The question before clearing the takes.
  clearTakes: select({
    phone:
      'They are only on this phone, so they cannot come back. Your history and voiceprints stay.',
    iPad: 'They are only on this iPad, so they cannot come back. Your history and voiceprints stay.',
    tablet:
      'They are only on this tablet, so they cannot come back. Your history and voiceprints stay.',
  }),
  // The question before clearing the voiceprints: signed in, then with
  // copies saved online, then with none anywhere else.
  clearPrintsAccount: select({
    phone: 'The copies on this phone go. Your account keeps the ones it holds.',
    iPad: 'The copies on this iPad go. Your account keeps the ones it holds.',
    tablet:
      'The copies on this tablet go. Your account keeps the ones it holds.',
  }),
  clearPrintsOnline: select({
    phone:
      'The copies on this phone go. Copies saved online with your history stay.',
    iPad: 'The copies on this iPad go. Copies saved online with your history stay.',
    tablet:
      'The copies on this tablet go. Copies saved online with your history stay.',
  }),
  clearPrintsHere: select({
    phone:
      'They are only on this phone, so they cannot come back. Your history and takes stay.',
    iPad: 'They are only on this iPad, so they cannot come back. Your history and takes stay.',
    tablet:
      'They are only on this tablet, so they cannot come back. Your history and takes stay.',
  }),
  // The Takes row's line: how many, and where.
  takesPhone: plural({
    one: '{n} take, only on this phone',
    other: '{n} takes, only on this phone',
  }),
  takesIpad: plural({
    one: '{n} take, only on this iPad',
    other: '{n} takes, only on this iPad',
  }),
  takesTablet: plural({
    one: '{n} take, only on this tablet',
    other: '{n} takes, only on this tablet',
  }),
} as const

export type AccountMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. A row's label is Inter 400 at 15 px (7.41 px
 * a character): 181 px in Settings' Account row beside its avatar, its
 * value and its chevron; 258 px beside an icon and a chevron; 288 px
 * beside an icon alone; 225 px beside a switch; and 86 px beside the
 * account's name, a value that may take half the row. A value is at most
 * 160 px, half the row inside its padding, Inter 400 at 14 px (6.91). The
 * More sheet's line is 240 px of Inter 400 at 13 px (6.42). A heading is
 * 350 px of Inter 500 at 11 px in capitals
 * (7.15). A full-width button is 306 px of Inter 600 at 17 px (8.54), less
 * the icon and its gap for Sign out; a small button is 258 px of Inter 600
 * at 15 px (7.53). A question's title is 246 px of Inter 600 at 17 px and
 * its button 138 px. A field's label is 350 px of Inter 500 at 13 px
 * (6.48). Saving… is on the name's button and on the voiceprint ask's
 * small one, so it holds the smaller. The rows only a signed-in phone draws
 * were measured as drawn in the same build from the classes the screen
 * uses.
 */
const BUDGETS = {
  rowLabel: 24,
  rowValue: 23,
  moreSignedOut: 37,
  addsTitle: 48,
  signInOrCreate: 35,
  copyAddress: 34,
  tryAgain: 34,
  name: 11,
  twoStep: 34,
  on: 23,
  off: 23,
  devices: 34,
  blocked: 34,
  news: 30,
  boards: 30,
  signOut: 32,
  signOutTitle: 28,
  signOutConfirm: 16,
  nameLabel: 54,
  saving: 34,
  save: 35,
} as const

export const ACCOUNT = /* @__PURE__ */ defineCopy(
  'i18n:account',
  EN,
  {
    es: () => import('./account.messages.es'),
    de: () => import('./account.messages.de'),
    fr: () => import('./account.messages.fr'),
    it: () => import('./account.messages.it'),
    hr: () => import('./account.messages.hr'),
  },
  { budgets: BUDGETS },
)
