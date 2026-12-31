// ============================================================
// Password rules, the messages: what a new password has to have
// ============================================================
//
// TRANSLATOR NOTE. Three short notes with a tick each, side by side under
// the field a singer types a new password into: "8+ characters", "a letter",
// "a number". Each turns green once what is typed has it. They read as one
// list, so write them as its parts and not as sentences.
//
// The empty field itself says the first of the three in words
// (`passwordHint`, reset-password.messages.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // {min} is how many characters at least, always 8. "+" is "or more".
  length: '{min}+ characters',
  letter: 'a letter',
  number: 'a number',
} as const

export type PasswordRulesMessages = typeof EN

/**
 * The three stand in one row at 390 px. Its 308 px on the reset page, less
 * the ticks and the gaps, hold 42 characters of Inter 400 at 11.5 px (5.68 px
 * each), measured in a store-contents build. `length` has 18 of them, and
 * four more for `{min}`, which counts as written and is one figure.
 */
const BUDGETS = {
  length: 22,
  letter: 12,
  number: 12,
} as const

export const PASSWORD_RULES = /* @__PURE__ */ defineCopy(
  'i18n:password-rules',
  EN,
  {
    es: () => import('./password-rules.messages.es'),
    de: () => import('./password-rules.messages.de'),
    fr: () => import('./password-rules.messages.fr'),
    it: () => import('./password-rules.messages.it'),
    hr: () => import('./password-rules.messages.hr'),
  },
  { budgets: BUDGETS },
)
