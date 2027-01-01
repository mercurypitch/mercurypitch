// ============================================================
// The switch for word times on the Karaoke stage, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Karaoke each word lights up as it is sung. For some
// songs Mercury Pitch has listened to the recorded singer and knows when each
// word comes. This is the switch for it, in the stage's More drawer: on, the
// words light up with the vocals; off, by the timing the lyrics had before.
// "The vocals" are the recorded singer's, not those of whoever sings along.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  followVocals: 'Words follow the vocals',
} as const

export type WordTimesMessages = typeof EN

/** The drawer's row, at the width its longest switch was given. */
const BUDGETS = { followVocals: 34 } as const

export const WORD_TIMES = /* @__PURE__ */ defineCopy(
  'i18n:word-times',
  EN,
  {
    es: () => import('./word-times.messages.es'),
    de: () => import('./word-times.messages.de'),
    fr: () => import('./word-times.messages.fr'),
    it: () => import('./word-times.messages.it'),
    hr: () => import('./word-times.messages.hr'),
  },
  { budgets: BUDGETS },
)
