// ============================================================
// Two-step verification in the website's Settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. Settings, Account, on the website: a singer turns a second
// step on for signing in, and off again. Setting it up shows a square code for
// the camera of their phone. Once a code from the phone matches, a list of
// recovery codes is shown, once and never again: they are kept on our server
// in a form that nobody can read.
//
//   two-step verification  signing in with a code after the password. The
//                          English says "two-factor authentication" in two
//                          places and means the same. Use one name for both,
//                          the glossary's for two-step sign-in, which the
//                          phone app has too (`twoStep`, its
//                          account.messages.ts)
//   an authenticator app   an app on the singer's phone that shows six digits,
//                          new ones every half minute
//   a recovery code        one of the ten codes on the list. Each signs in in
//                          place of the authenticator app, one time
//   the key                the code as letters and numbers, which stands under
//                          the square
//
// MUST BE CLEAR. A singer who takes one of these the wrong way can lose their
// account: that a recovery code works one time and in place of the app, where
// to keep the list, and that nothing has changed until a code has matched.
//
// "Mercury Pitch" is our name and stays as it is. The words for a code that
// did not match are `codeNotMatched` (src/lib/account-errors.messages.ts), the
// button that leaves a step is `cancel` (confirm-dialog.messages.ts), and one
// that waits for our server to look at a code is the sign-in's `checking`
// (auth-modal.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The label over all of it, small, in capitals, and beside it a mark once it
  // is on, in capitals too.
  title: 'Two-step verification',
  on: 'On',

  // ── While it is off ──
  what: 'Ask for a six-digit code from an authenticator app whenever you sign in. A stolen password stops being enough on its own.',
  // The button, then the button for the moment it takes.
  setUp: 'Set up',
  starting: 'Starting…',
  // For a singer who signed in a while ago: they show first that the account
  // is theirs. The line in red, and what stands in the empty field under it.
  // The passkeys' field says the same. Both are narrow and show six to eight
  // letters of it, so the word "password" is best at the front.
  confirm: 'Confirm it is you before turning on two-factor authentication',
  password: 'Your password',
  // For one who has no password to show: the line in red, and what to do.
  signInAgain: 'Sign in again before turning on two-factor authentication',
  signOutAndIn:
    'Sign out and back in, then set up two-step verification within ten minutes.',
  // The line in red when it failed and no better reason is known.
  notStarted: 'Could not start setup',

  // ── MUST BE CLEAR. While it is set up ──
  // "This" is the square code under the line.
  scan: 'Scan this with your authenticator app, then type the code it shows. Nothing changes until that code matches.',
  // The square's name to a screen reader.
  square: 'Authenticator setup code',
  // The button beside the key, and beside the recovery codes; then the same
  // button for two seconds after a press.
  copy: 'Copy',
  copied: 'Copied',
  noCamera: 'No camera? Type that key into the app by hand instead.',
  // The button beside the field for the code.
  turnOn: 'Turn on',

  // ── MUST BE CLEAR. The recovery codes ──
  // Two more buttons under the list: one saves it as a file, the other closes
  // it for good.
  // Over the list, beside a warning sign.
  saveNow: 'Save these now. This is the only time they are shown.',
  download: 'Download',
  saved: "I've saved them",
  // Under the buttons, one after the other. "The app" is the authenticator
  // app. "They" are the other devices.
  eachOnce: 'Each one works once, in place of the app.',
  othersOut:
    'Your other devices have been signed out. They got in on a password alone.',
  // The file: its title, then two lines over the codes.
  fileTitle: 'Mercury Pitch recovery codes',
  fileOnce: 'Each code works once, in place of your authenticator app.',
  fileKeep: 'Keep them somewhere you can reach without your phone.',

  // ── MUST BE CLEAR. While it is on ──
  asks: 'Sign-in asks for a code from your authenticator app.',
  // After it on the same line, in another color once two or fewer are left.
  left: plural({
    one: '{n} recovery code left.',
    other: '{n} recovery codes left.',
  }),
  turnOff: 'Turn off',
  // After a press on `turnOff`, over the field for the code.
  enterCode: 'Enter a code from the app, or one recovery code.',
  // A note in the corner of the page, once it is off.
  isOff: 'Two-step verification is off.',
} as const

export type TwoFactorMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 px:
 * the label and the mark beside it share one line of 304 px, in Inter 600 at
 * 11 px and at 10 px, both in capitals (6.99 and 6.39 px a character). The
 * buttons go on to a next line.
 */
const BUDGETS = {
  title: 34,
  on: 9,
} as const

export const TWO_FACTOR = /* @__PURE__ */ defineCopy(
  'i18n:two-factor',
  EN,
  {},
  { budgets: BUDGETS },
)
