// ============================================================
// The Appearance screen, the messages: dark, light, or as the device is
// ============================================================
//
// TRANSLATOR NOTE. The first choice makes the app dark or light as the
// device is set, and changes with it; the others are always dark and
// always light (their names are in theme-names.messages.ts). `match` and
// `matchLine` are written for the device in hand: a phone, an iPad or a
// tablet.
// `match` is also what the Appearance row in Settings says while that
// choice is in force. A theme chosen on the website shows as one more
// choice, with `chosenOnWeb` under its name.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  match: select({
    phone: 'Match the phone',
    iPad: 'Match the iPad',
    tablet: 'Match the tablet',
  }),
  matchLine: select({
    phone: 'Dark or light, as the phone is set',
    iPad: 'Dark or light, as the iPad is set',
    tablet: 'Dark or light, as the tablet is set',
  }),
  chosenOnWeb: 'Chosen on the web',
  // The list's name for a screen reader.
  group: 'Appearance',
} as const

export type AppearanceMessages = typeof EN

/**
 * `match` at 390 px, measured in a store-contents build: the Appearance
 * row's value in Settings, half the row, 160 px of Inter 400 at 14 px
 * (6.88 px a character, the wider of an English and a Spanish sample),
 * past which it ends in an ellipsis. The choice itself allows 38.
 */
const BUDGETS = {
  match: 23,
} as const

export const APPEARANCE = /* @__PURE__ */ defineCopy(
  'i18n:appearance',
  EN,
  {
    es: () => import('./appearance.messages.es'),
    de: () => import('./appearance.messages.de'),
    fr: () => import('./appearance.messages.fr'),
    it: () => import('./appearance.messages.it'),
    hr: () => import('./appearance.messages.hr'),
  },
  { budgets: BUDGETS },
)
