// ============================================================
// The sign-in sheet, the messages: its panes, its ways in, its failures
// ============================================================
//
// TRANSLATOR NOTE. The sheet a singer signs in from, or makes an account
// from: one and the same, since signing in with a new address makes the
// account. Its first pane offers the ways in: Apple (on an iPhone or an
// iPad), Google, and a six-digit code sent by email. A password still
// works for an account that has one, behind a link. An account with
// two-step sign-in asks for a second code, from an authenticator app.
//
//   sign in      open your account on this device (glossary: iniciar
//                sesión); a button says it as an infinitive
//   a code       six digits, sent by email or shown by an authenticator app
//   the web      the app's website, where the same account works
//
// A sentence that names the device in hand is a choice of three whole
// sentences: `phone`, `iPad`, and `tablet` (an Android tablet).
//
// Kept in English in every language (sameAsEnglish): `providerApple` and
// `providerGoogle`, the two companies' names, which fill `{provider}`.
// "Mercury Pitch", the app's name, stays as it is inside `offlineTitle` and
// `invalidToken`. "Continue with Apple" and "Continue with Google" follow
// the words Apple and Google give their buttons in your language.
//
// The titles sit on one line between the sheet's Back and Close buttons;
// the buttons and the links are one line each (the budgets below).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The sheet ──
  // The sheet's name to a screen reader.
  sheet: 'Sign in',
  // The two round buttons in the sheet's top corners, to a screen reader.
  back: 'Back',
  close: 'Close',
  // The title over each pane: the ways in, an address for a code, the code,
  // a password, the second code.
  titleMethods: 'Sign in',
  titleEmail: 'Email me a code',
  titleCode: 'Check your inbox',
  titlePassword: 'Sign in with a password',
  titleTwofa: 'Enter your code',

  // ── The ways in ──
  // Under the first title: one account, on every device and on the web.
  // "the same way" is the way in the singer picks below.
  everywhere: select({
    phone: 'Use the same way on this phone, your next one and the web.',
    iPad: 'Use the same way on this iPad, your next one and the web.',
    tablet: 'Use the same way on this tablet, your next one and the web.',
  }),
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  emailCode: 'Email me a code',
  usePassword: 'Use a password instead',
  // The small print under the ways in: `newHere`, then `accept`.
  newHere: 'New here? Any of these sets up your account as you sign in.',
  // `{terms}` and `{privacy}` are links, whose words are `terms` and
  // `privacy`. The pages they open are in English.
  accept: 'By continuing you accept the {terms} and the {privacy}.',
  terms: 'Terms',
  privacy: 'Privacy policy',

  // ── An address for a code ──
  emailLabel: 'Email',
  emailCaption:
    'We send a six-digit code. New here? The code sets up your account; there is no password to make.',
  sending: 'Sending…',
  sendCode: 'Send code',

  // ── The code ──
  // `{email}` is the address the code went to, in bold.
  codeSent:
    'A six-digit code is on its way to {email}. It expires in 10\u00a0minutes.',
  // The six boxes the code is typed into, to a screen reader.
  codeLabel: 'Code from the email',
  checking: 'Checking…',
  signIn: 'Sign in',
  // After a second code was asked for: the two lines are read together.
  codeResent: 'Another code is on its way.',
  codeStillNothing:
    'Still nothing? Check the address and your spam folder, or try again in an hour.',
  sendAnother: 'Send another code',

  // ── A password ──
  passwordLabel: 'Password',
  signingIn: 'Signing in…',
  forgot: 'Forgot it? Email me a code instead',

  // ── Two-step sign-in ──
  // "to hand" is nearby, within reach.
  twofaLead:
    'Open your authenticator app and enter the six-digit code. No app to hand? One of your recovery codes works here too.',
  // The six boxes the second code is typed into, to a screen reader.
  twofaLabel: 'Code from your authenticator app',
  continue: 'Continue',

  // ── When it does not work ──
  // No connection: `offlineTitle` in bold, then `offlineBody`.
  offlineTitle: 'Mercury Pitch could not reach your account.',
  offlineBody: select({
    phone:
      'Check the connection and try again. You are still practicing on this phone.',
    iPad: 'Check the connection and try again. You are still practicing on this iPad.',
    tablet:
      'Check the connection and try again. You are still practicing on this tablet.',
  }),
  providerApple: 'Apple',
  providerGoogle: 'Google',
  // The device has no Apple or Google sign-in: `{provider}` is one of the
  // two names above. Its button goes from the sheet.
  unavailable: select({
    phone:
      '{provider} sign-in is not available on this phone. Choose another way.',
    iPad: '{provider} sign-in is not available on this iPad. Choose another way.',
    tablet:
      '{provider} sign-in is not available on this tablet. Choose another way.',
  }),
  // Apple or Google said yes and the server refused: never the singer's
  // fault, and never worded as if it were.
  invalidToken:
    'Mercury Pitch could not finish signing in with {provider}. Try again, or choose another way.',
  // A note at the bottom of the screen, once the account is open.
  signedIn: 'Signed in',
} as const

export type SignInMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. A title is the 246 px between the sheet's
 * two 44 px buttons, Inter 600 at 17 px (8.54 px a character); a way in is
 * the 282 px of its button less the mark and its gap, the same font; a
 * full-width button 306 px, the same font; a link the sheet's 350 px column
 * less its 12 px on each side, Inter 500 at 15 px (7.47); a field's label the
 * whole column, Inter 500 at 13 px (6.48). A `{name}` counts as written.
 */
const BUDGETS = {
  titleMethods: 28,
  titleEmail: 28,
  titleCode: 28,
  titlePassword: 28,
  titleTwofa: 28,
  apple: 33,
  google: 33,
  emailCode: 33,
  usePassword: 43,
  emailLabel: 54,
  sending: 35,
  sendCode: 35,
  checking: 35,
  signIn: 35,
  sendAnother: 43,
  passwordLabel: 54,
  signingIn: 35,
  forgot: 43,
  continue: 35,
} as const

export const SIGN_IN = /* @__PURE__ */ defineCopy(
  'i18n:sign-in',
  EN,
  {
    es: () => import('./sign-in.messages.es'),
    de: () => import('./sign-in.messages.de'),
    fr: () => import('./sign-in.messages.fr'),
    it: () => import('./sign-in.messages.it'),
    hr: () => import('./sign-in.messages.hr'),
  },
  { budgets: BUDGETS },
)
