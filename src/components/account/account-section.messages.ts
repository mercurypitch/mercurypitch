// ============================================================
// The account in the website's Settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. Settings, Account, on the website. At its top a card says
// who is signed in: how, the name, which can be changed there, and the
// address. Signed out it asks the visitor to sign in. Under it stand two
// boxes to tick, then the devices, the blocked singers, two-step
// verification, the passkeys and the singer's voice, each with messages of
// its own, and at the end four links to us.
//
//   leaderboard    the public board of singers by their scores
//   to sync        to be the same on every device the account is signed in on
//   a streak       days in a row with practice
//   a test account one that we made for somebody we invited to test the site.
//                  It ends on a day, and nothing can be bought with it
//
// The words around signing out are the header's (header-account.messages.ts),
// the × beside an open name is `cancel` (confirm-dialog.messages.ts), and a
// name that is refused for a word in it is `nameNotAllowed`
// (src/lib/account-errors.messages.ts). "Google", "Apple", "Android" and
// "Content Studio" are names and stay as they are.
//
// The phone app has an Account screen of its own, which says five of these in
// the same words (its account.messages.ts). Write them as they stand there:
// `signedInWith` is its `provider`, `privateAddress` its `relayNote`,
// `nameHint` its `nameHint`, `notSaved` its `boardsNotSaved` and
// `blockedSingers` its `blocked`.
//
// LEGAL: `news` and `newsNote`. A singer who ticks that box agrees to email
// from us, and these are the words they agree to. Every promise in them has
// to be there in your language, and none that is not there in English.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before anybody is known ──
  // In place of all of it, in a copy of the site that was built with no
  // server of ours behind it.
  noServer:
    'Cloud accounts are not available in this build (no API configured). Your data is stored on this device.',
  // For a moment, beside a circle that turns.
  checking: 'Checking your sign-in status…',

  // ── The card, signed in ──
  // Its first line, small, in capitals: how the singer signs in.
  signedInWith: select({
    google: 'Signed in with Google',
    apple: 'Signed in with Apple',
    email: 'Signed in with email',
  }),
  // In place of that line, for a test account.
  managedTestAccount: 'Managed test account',
  // Beside the name of one, small, in capitals.
  testAccount: 'Test account',
  // Under it. The campaign is the round of testing they were invited to, and
  // `{date}` a day with its time, "Jan 31, 2027, 6:00 PM".
  testAccountEnds:
    'Campaign access expires {date}. Purchases are disabled for this account.',
  // Where the name stands, for an account that has none yet.
  signedIn: 'Signed in',
  // Under an address Apple made up for the singer, which hides their own.
  privateAddress:
    'Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android.',
  // What the account keeps, under the card. The audio is the songs a singer
  // put into Karaoke and what they sang there.
  syncs:
    'Challenges, scores and leaderboard entries sync with this account. Karaoke audio stays on this device.',

  // ── Changing the name ──
  // The pencil beside the name: its tip, and its name to a screen reader.
  editName: 'Edit display name',
  // The field's name to a screen reader, once it is open.
  displayName: 'Display name',
  // The check mark beside the field, as the pencil.
  saveName: 'Save display name',
  // Under the field: who sees the name, or why this one cannot be saved.
  nameHint: 'Shown on leaderboards and shared content.',
  nameEmpty: 'A display name cannot be empty.',
  // A note in the corner of the page, once it is saved.
  nameSaved: 'Display name updated',
  // Under the card: somebody signed in to another account while the name was
  // on its way.
  accountChanged:
    'Your account changed. Check the current profile before saving a name.',

  // ── For the people who make the site ──
  // Seen by them alone: a label, a link, and a line under it.
  founderTools: 'Founder tools',
  adminConsole: 'Open the admin console',
  adminKey: 'The Content Studio unlocks with the admin key.',

  // ── The card, signed out ──
  // Its first line: a device that practices without an account of the
  // singer's own, or one where nobody is signed in.
  anonymous: 'You are practicing on an anonymous account.',
  signedOut: 'You are signed out.',
  whyAccount:
    'Create a free account to keep your progress, scores and credits across devices.',
  // The one button.
  signInOrCreate: 'Sign in or create account',

  // ── The box for the leaderboard ──
  // The singer decides here whether other people see their name and scores.
  onBoard: 'Show me on the public leaderboard',
  onBoardNote:
    "Off by default. Exercise and challenge results rank once you've practiced a few days running; free practice and your streak are never published. Friends you add see more.",
  // Notes in the corner of the page, once the box was ticked or cleared.
  boardOn: 'You’re on the public leaderboard',
  boardOff: 'Removed from the public leaderboard',
  // Under the card: the server no longer takes this device's sign-in.
  boardSignIn: 'Sign in to change your leaderboard listing.',

  // ── LEGAL. The box for news by email ──
  news: 'Email me product updates',
  newsNote:
    'Off by default, and never your practice data. Unsubscribe anytime: every email has a link, and turning this off here stops them immediately.',
  // Notes in the corner of the page, once the box was ticked or cleared.
  newsOn: 'You’ll hear from us when something big ships',
  newsOff: 'You’re off the product updates list',

  // Under the card, when the name or a box did not reach our server and no
  // better reason is known.
  notSaved: 'Could not save that. Try again.',

  // ── The blocked singers ──
  // The label over the list of them. The sheet that blocks a singer sends
  // them here: "Settings, Blocked singers".
  blockedSingers: 'Blocked singers',

  // ── The links to us ──
  // A label in capitals, a line, and four buttons. The one between
  // `feedback` and `bug` is `contactUs`
  // (src/components/moderation/blocked-list.messages.ts).
  hello: 'Say hello',
  helloNote: 'Questions, ideas, or something broken? We read everything.',
  // Opens one short question, with no name asked.
  feedback: 'Share feedback',
  bug: 'Report a bug',
  // Opens the page where credits are bought and the site is supported.
  support: 'Support the project',
} as const

export type AccountSectionMessages = typeof EN

/**
 * The longest text the one tight slot holds, measured in the web build: the
 * button of a card signed out has 216 px of Inter 600 at 13 px (6.35 px a
 * character) on a phone of 320 px. Everything else here wraps.
 */
const BUDGETS = {
  signInOrCreate: 32,
} as const

export const ACCOUNT_SECTION = /* @__PURE__ */ defineCopy(
  'i18n:account-section',
  EN,
  {},
  { budgets: BUDGETS },
)
