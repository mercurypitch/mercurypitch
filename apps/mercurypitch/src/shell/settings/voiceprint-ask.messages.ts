// ============================================================
// The voiceprint ask, the messages: this device's voiceprints, after a
// sign-in
// ============================================================
//
// TRANSLATOR NOTE. After a singer signs in to an account that already
// existed, a small sheet asks whether the voiceprints made on this device
// before signing in should join the account: a device can be shared, so
// they do not join it unasked. The Account screen says the same in a note
// for anyone who answered Not now. Then a note at the bottom of the screen
// says they are saved.
//
//   keep           to store: "Keep on this account" is "save them to this
//                  account" (glossary: guardar), never to go on doing
//                  something
//   a voiceprint   the measure of a singer's range (glossary: huella vocal)
//   this account   the account signed in now
//
// One voiceprint or more is a choice of two whole sentences where the
// count is not said (`title`: `one`, `more`); where it is, a count of its
// own (`bodyPhone`, `kept`), with one voiceprint a sentence of its own
// (`bodyOne`, `keptOne`). A sentence that names the device in hand is a
// choice of three: `phone`, `iPad`, and `tablet` (an Android tablet).
//
// Not now is Keep's (keep.messages.ts), and Saving… the Account screen's
// (account.messages.ts).

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The sheet's title and its name: one voiceprint, or more than one.
  title: select({
    one: 'Keep this voiceprint on your account?',
    more: 'Keep these voiceprints on your account?',
  }),
  // Under the title, and the Account screen's note, for one voiceprint.
  bodyOne: select({
    phone:
      'A voiceprint made on this phone before signing in is not part of this account yet.',
    iPad: 'A voiceprint made on this iPad before signing in is not part of this account yet.',
    tablet:
      'A voiceprint made on this tablet before signing in is not part of this account yet.',
  }),
  // The same for more than one, `{n}` of them.
  bodyPhone: plural({
    other:
      '{n} voiceprints made on this phone before signing in are not part of this account yet.',
  }),
  bodyIpad: plural({
    other:
      '{n} voiceprints made on this iPad before signing in are not part of this account yet.',
  }),
  bodyTablet: plural({
    other:
      '{n} voiceprints made on this tablet before signing in are not part of this account yet.',
  }),
  // The button, on the sheet and in the note.
  keep: 'Keep on this account',
  // Once kept: one voiceprint, or `{n}` of them.
  keptOne: 'Voiceprint saved to your account.',
  kept: plural({ other: '{n} voiceprints saved to your account.' }),
} as const

export type VoiceprintAskMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build as account.messages.ts measures. The title is Keep's: 350 px of
 * Inter 600 at 24 px (11.81 px a character), where the English already
 * takes two lines, so two. The button is the smaller of the sheet's, 306 px
 * of Inter 600 at 17 px, and the note's, 258 px of Inter 600 at 15 px
 * (7.53).
 */
const BUDGETS = {
  title: 59,
  keep: 34,
} as const

export const VOICEPRINT_ASK_COPY = /* @__PURE__ */ defineCopy(
  'i18n:voiceprint-ask',
  EN,
  {
    es: () => import('./voiceprint-ask.messages.es'),
    de: () => import('./voiceprint-ask.messages.de'),
    fr: () => import('./voiceprint-ask.messages.fr'),
    it: () => import('./voiceprint-ask.messages.it'),
    hr: () => import('./voiceprint-ask.messages.hr'),
  },
  { budgets: BUDGETS },
)
