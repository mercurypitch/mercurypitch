// ============================================================
// The noise settings, the messages: Quiet, Home, Noisy
// ============================================================
//
// TRANSLATOR NOTE. How sensitive the microphone is, said by the place the
// singer is in: Quiet, a silent room; Home, a room like most, with a little
// noise; Noisy, a loud one. Each is the name of a setting, in a list, on a
// slider and at the end of the Room noise row in Settings.
//
// mic-feedback.messages.ts quotes the same three in its sentences ("Try the
// "Noisy" setting"), so use there the names you give them here.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  quiet: 'Quiet',
  home: 'Home',
  noisy: 'Noisy',
  // A setting made by hand that lies between two of the three. `{a}` and
  // `{b}` are two of the names above, as they stand there, the quieter one
  // first: write a sentence that takes them unchanged.
  between: 'Between {a} and {b}',
} as const

export type SensitivityNamesMessages = typeof EN

/**
 * The longest text the end of the Room noise row holds, measured in a
 * store-contents build in Inter 400 at 14 px (6.88 px a character): it never
 * wraps, and is cut off with "…" at half the row, 160 px on a phone 390 px
 * wide and 125 px on one of 320, where 15 letters stand whole.
 *
 *   between       the English is 168 px with its two names, and cut already,
 *                 so it has its own length, no more. The list the row opens
 *                 says it whole
 */
const BUDGETS = {
  quiet: 15,
  home: 15,
  noisy: 15,
  between: 19,
} as const

export const SENSITIVITY_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:sensitivity-names',
  EN,
  {
    es: () => import('./sensitivity-names.messages.es'),
    de: () => import('./sensitivity-names.messages.de'),
    fr: () => import('./sensitivity-names.messages.fr'),
    it: () => import('./sensitivity-names.messages.it'),
    hr: () => import('./sensitivity-names.messages.hr'),
  },
  { budgets: BUDGETS },
)
