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

export const SENSITIVITY_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:sensitivity-names',
  EN,
)
