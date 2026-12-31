// ============================================================
// The lit pair's words: two tones in a lens, for the Ear Quiz
// ============================================================
//
// TRANSLATOR NOTE. The Ear Quiz (/ear-quiz) plays two tones and asks which
// one was higher. It draws them as two short strings side by side in a round
// glass: the first tone's on the left, the second's on the right. A string
// shakes while its tone sounds, and once the answer is out the higher one
// goes up and the other down. "The first" and "the second" are the tones in
// the order they sounded.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The drawing's name for a screen reader: while nothing sounds, while a
  // tone does, and with the answer out.
  atRest: 'Two strings in a lens',
  sounding: select({
    first: 'Two strings in a lens, the first sounding',
    second: 'Two strings in a lens, the second sounding',
  }),
  answer: select({
    first: 'Two strings in a lens: the first is higher',
    second: 'Two strings in a lens: the second is higher',
  }),

  // Over the higher string, once the answer is out. Lower case: a mark on
  // the drawing, not a sentence.
  higher: 'higher',
} as const

export type LitPairMessages = typeof EN

export const LIT_PAIR = /* @__PURE__ */ defineCopy('i18n:ear-lit-pair', EN, {
  es: () => import('./lit-pair.messages.es'),
  de: () => import('./lit-pair.messages.de'),
  fr: () => import('./lit-pair.messages.fr'),
  it: () => import('./lit-pair.messages.it'),
  hr: () => import('./lit-pair.messages.hr'),
})
