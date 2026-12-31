// ============================================================
// Keep, the messages: the sheet that offers an account
// ============================================================
//
// TRANSLATOR NOTE. A sheet that offers an account, once a singer has
// something worth keeping: after a take in the Sing room, at the end of
// the first run, or from Settings' row of the same name. Its title, the
// singer's voiceprint when there is one, a line or two on what an account
// keeps, one fact about the device in hand, and the ways in.
//
//   keep           to store: "Keep your voiceprint" is "save it to an
//                  account" (glossary: guardar), never to go on doing
//                  something
//   a voiceprint   the measure of a singer's range (glossary: huella vocal)
//   your progress  the runs and voiceprints an account keeps
//   the web        the app's website, where the same account works
//
// "Continue with Apple" and "Continue with Google" are the sign-in sheet's
// (sign-in.messages.ts), read here too. The lines on a free song and the
// launch gift are only in a build with Mercury Pitch Cloud
// (keep.cloud.messages.ts).
//
// Kept in English in every language (sameAsEnglish): no key. `{twin}` in
// `twin` is a singer's name, as written.
//
// The title, the button at the top and the card's label are one line each
// (the budgets below); the rows and the fact wrap.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The text button at the sheet's top right: it closes the sheet, and
  // nothing is kept.
  notNow: 'Not now',
  // The title over a voiceprint the singer just measured.
  titleVoiceprint: 'Keep your voiceprint',
  // The title with no voiceprint measured, and the label of Settings' row
  // that opens the sheet.
  titleProgress: 'Save your progress',
  // Over the voiceprint card: the singer's range, in notes.
  voiceprintLabel: 'Your voiceprint',
  // Under the range: a well-known singer with the same range.
  twin: 'You share a range with {twin}.',
  // A row: "every phone" is every device the singer has.
  everywhere: 'Your progress on every phone and the web',
  // A row that opens the range finder, with no voiceprint yet: how long it
  // takes, as the finder says it.
  findRange: 'Find your range first. About 20 seconds.',
  // The one fact under the rows: "it" is the singer's progress.
  fact: select({
    phone: 'Without an account, only this phone can open it.',
    iPad: 'Without an account, only this iPad can open it.',
    tablet: 'Without an account, only this tablet can open it.',
  }),
  // The way in by email: it opens the sign-in sheet's email page.
  email: 'Use email',
} as const

export type KeepMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build as account.messages.ts measures: Not now is half the top row, 153 px
 * of Inter 600 at 16 px (8.04 px a character). The title is one line of
 * 350 px, Inter 600 at 24 px (11.81), and the shorter of it and Settings'
 * row of the same name beside an icon and a chevron, 258 px of Inter 400 at
 * 15 px. The card's label is 246 px of Inter 500 at 13 px (6.48). A way in
 * is the button's 282 px less its mark and gap, Inter 600 at 17 px (8.54).
 */
const BUDGETS = {
  notNow: 19,
  titleVoiceprint: 29,
  titleProgress: 29,
  voiceprintLabel: 38,
  email: 33,
} as const

export const KEEP_COPY = /* @__PURE__ */ defineCopy(
  'i18n:keep',
  EN,
  {
    es: () => import('./keep.messages.es'),
    de: () => import('./keep.messages.de'),
    fr: () => import('./keep.messages.fr'),
    it: () => import('./keep.messages.it'),
    hr: () => import('./keep.messages.hr'),
  },
  { budgets: BUDGETS },
)
