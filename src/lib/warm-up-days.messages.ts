// ============================================================
// The Warm-up's week in words, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Warm-up draws the week as seven dots, Monday to
// Sunday, and fills the ones of the days it was sung through. Nobody sees
// these words: they are what a screen reader says for the dots ("Warmed up
// this week: Monday, Tuesday and today"). Only the days warmed up are
// named, never a day that was missed.
//
// `{days}` is their names in the week's order, as a list. The app writes the
// names of the days, and the list, as your language does, with `today` in
// the place of the day it is.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  week: 'Warmed up this week: {days}',
  // The day it is, inside that list, and the only one when it is the first.
  today: 'today',
} as const

export type WarmUpDaysMessages = typeof EN

export const WARM_UP_DAYS = /* @__PURE__ */ defineCopy(
  'i18n:warm-up-days',
  EN,
  {
    es: () => import('./warm-up-days.messages.es'),
    de: () => import('./warm-up-days.messages.de'),
    fr: () => import('./warm-up-days.messages.fr'),
    it: () => import('./warm-up-days.messages.it'),
    hr: () => import('./warm-up-days.messages.hr'),
  },
)
