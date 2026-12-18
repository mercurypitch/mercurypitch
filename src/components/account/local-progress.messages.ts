// ============================================================
// The practice left on the device, the messages: a notice after signing in
// ============================================================
//
// TRANSLATOR NOTE. On the website, once, after a singer signs in to an
// account that was made on another device: the practice they did here
// before signing in is not the account's, yet it is still on this device,
// nothing was deleted, and the team can move it onto the account. One of
// the notice's buttons opens the contact form with a note to the team
// already written (`note…`), which the singer reads before sending.
//
//   a practice session   one session of practice in the app
//   The Ascent           the app's path of daily practice, by name: write
//                        the name the path has in your language
//   the signed-out you   the singer as they were before signing in
//
// `{progress}` in `stayed` and in `noteHeld` is what was left on the
// device: `sessions`, `days`, or both (`both`), as "3 practice sessions
// and 4 days of The Ascent". In `stayed` it is in bold, and the sentence is
// `one` when that is one session or one day, `more` otherwise.
//
// Kept as written in every language: "Mercury Pitch", the app's name, in
// `noteLeave`. The lines after it in the note (`device:` and `account:`
// with the two ids) are for the team and stay as they are.
//
// The title and the two buttons have room for so much (the budgets below);
// the rest wraps.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  title: 'Your earlier practice stayed here',
  stayed: select({
    one: 'This account was created on another device, so it starts with its own history. The {progress} you did here is still on this device, and still on screen.',
    more: 'This account was created on another device, so it starts with its own history. The {progress} you did here are still on this device, and still on screen.',
  }),
  sessions: plural({
    one: '{n} practice session',
    other: '{n} practice sessions',
  }),
  days: plural({
    one: '{n} day of The Ascent',
    other: '{n} days of The Ascent',
  }),
  // `{sessions}` is `sessions`, `{days}` is `days`.
  both: '{sessions} and {days}',
  // With nothing counted.
  nothing: 'your practice so far',
  record:
    "What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you.",
  nothingDeleted:
    'Nothing was deleted. Sign out and it is all back, exactly as it was.',
  byHand:
    'Moving it onto your account is something we still do by hand. Send us a note and we will take care of it.',
  // The button that closes the notice.
  ok: 'Got it',
  // The link that opens the contact form with the note written.
  ask: 'Ask us to move it',
  // The note to the team, line by line: what to do, why, what is on the
  // device, the ask, and a line over the two ids the team needs.
  noteAsk: 'Move my practice history to my account.',
  noteWhy:
    'I signed in and my earlier practice stayed on my old device identity.',
  noteHeld: 'What is on the device: {progress}.',
  notePlease: 'Please can you move it across?',
  noteLeave: '--- for Mercury Pitch, please leave this in ---',
} as const

export type LocalProgressMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in the web build at
 * 390 by 844 from the classes the notice draws. The title has 272 px beside
 * its icon, Inter 700 at 17.6 px (8.91 px a character), where the English
 * already takes two lines, so two. Got it has 139 px, Inter 700 at 13.5 px
 * (6.84), and Ask us to move it 211 px, Inter 600 at 13 px (6.53).
 */
const BUDGETS = {
  title: 61,
  ok: 20,
  ask: 32,
} as const

export const LOCAL_PROGRESS = /* @__PURE__ */ defineCopy(
  'i18n:local-progress',
  EN,
  {},
  { budgets: BUDGETS },
)
