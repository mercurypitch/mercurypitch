// ============================================================
// The Mercury Index, the messages: its name, its badge, the button that
// seals it, and the glass it is drawn on
// ============================================================
//
// TRANSLATOR NOTE. The Mercury Index is the Ear Lab's one number for the
// whole ear. It stands on the bench (the Ear Lab's first screen), on the plate
// a calibration ends on and in the Ear Report, always with the same few
// words around it. A calibration, the long careful run, is the only thing
// that sets it: the Index is then sealed until the next one. Practice gives an
// estimate of it, drawn fainter.
//
// The glass is a measuring glass lying on its side, with a scale under it: the
// sealed number is where its mercury ends, the estimate a dashed line, and a
// glass with neither says so.
//
// Kept in English in every language (sameAsEnglish): `name`.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The number, and what stands beside it ──
  // Over the number.
  name: 'Mercury Index',
  // The badge beside its name: no calibration has set it yet, or one has.
  notSealed: 'Not sealed',
  sealed: 'Sealed',
  // The button that opens a calibration.
  calibrate: 'Calibrate',

  // ── On the glass ──
  // Before it has a mark of any kind.
  unmarked: 'Unmarked',

  // ── The glass, to a screen reader ──
  glassUnmarked: 'The glass, unmarked: no Mercury Index yet',
  // `{marks}` are the marks it has, of the ones below, joined by code with
  // ", ": "The glass: sealed index 268 on Nov 1, practice estimate 281, on a
  // scale from 250 to 350".
  glass: 'The glass: {marks}, on a scale from {lo} to {hi}',
  sealedOn: 'sealed index {index} on {date}',
  // The same where the day is not known. No screen draws this today.
  sealedAt: 'sealed index {index}',
  notYetSealed: 'not yet sealed',
  // Where the seal before stood, while a new one is being shown.
  oldMark: 'the old mark at {index} left faint',
  estimate: 'practice estimate {index}',
} as const

export type MercuryIndexMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   notSealed, sealed
 *                 the badge at the end of the row that `name` starts. In the
 *                 Ear Report's card, the narrowest, it has 156.1 px of Inter
 *                 500 at 13 px (6.48 px a character) inside its padding
 *   calibrate     beside the glass on the bench: 83 px of Inter 600 at 15 px
 *                 (7.53). A longer one takes its room from the glass, whose
 *                 numbers shrink with it. On a plate it has 109.7 px of Inter
 *                 600 at 16 px (8.04)
 *   unmarked      on a tag 96 px wide in the middle of the glass, 6 px clear
 *                 of each end: 84 px of Inter 600 at 13 px, spaced out by
 *                 1.04 (7.57)
 *
 * Only a screen reader says the rest.
 */
const BUDGETS = {
  notSealed: 24,
  sealed: 24,
  calibrate: 11,
  unmarked: 11,
} as const

export const MERCURY_INDEX = /* @__PURE__ */ defineCopy(
  'i18n:ear-mercury-index',
  EN,
  {
    es: () => import('./mercury-index.messages.es'),
    de: () => import('./mercury-index.messages.de'),
    fr: () => import('./mercury-index.messages.fr'),
    it: () => import('./mercury-index.messages.it'),
    hr: () => import('./mercury-index.messages.hr'),
  },
  { budgets: BUDGETS },
)
