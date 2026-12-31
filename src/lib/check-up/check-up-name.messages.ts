// ============================================================
// The weekly Check-up by name, the message
// ============================================================
//
// TRANSLATOR NOTE. Once a week the website offers a singer one short set of
// tasks, always the same, so that this week's voice can be laid beside last
// week's. This is what it is called: small, in capitals, over the title of
// its pages and on the picture it makes. It measures a voice. It is not a
// visit to a doctor: where your word for one would say so, take another.
//
// A module by itself, so that a page can name the Check-up without the words
// of what it found (then-and-now.messages.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  weekly: 'Weekly Check-up',
} as const

export type CheckUpNameMessages = typeof EN

/**
 * The longest name that stands on one line of 312 px at 390 px, over the
 * title of Voice Mirror's comparison: 700 at 12 px in capitals, 1.4 px apart
 * (8.6 px a character), drawn in Inter in the web build. The picture holds 42.
 */
const BUDGETS = { weekly: 35 } as const

export const CHECK_UP_NAME = /* @__PURE__ */ defineCopy(
  'i18n:check-up-name',
  EN,
  {
    es: () => import('./check-up-name.messages.es'),
    de: () => import('./check-up-name.messages.de'),
    fr: () => import('./check-up-name.messages.fr'),
    it: () => import('./check-up-name.messages.it'),
    hr: () => import('./check-up-name.messages.hr'),
  },
  { budgets: BUDGETS },
)
