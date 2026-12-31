// ============================================================
// The Pull's leanings, the messages: where a degree wants to go
// ============================================================
//
// TRANSLATOR NOTE. The Pull is an Ear Lab drill: two notes of a key sound,
// and the singer says which one leans harder, that is, wants to move on to
// the note beside it. In a major key the seventh degree leans up to the
// tonic, the fourth down to the third, the sixth down to the fifth and the
// second down to the first; the first, third and fifth are at rest. Use the
// words a music teacher uses for a note that pulls toward another (its
// tendency) and for one that has settled.
//
// `{degree}`, `{home}`, `{a}` and `{b}` are degrees of the scale. English
// calls one by its syllable, "Ti" or "Do′" (Do′ is the first degree again,
// an octave up). A language in which Do Re Mi are the names of the notes
// gets its number instead, written by code: "7", "8". So no article and no
// ending may lean on the word: write a sentence that is right for "Ti" and
// for "7".

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // What a degree of the pair does. Two places draw each: under a pan of the
  // instrument, a caption alone ("Ti leaning to Do′"), and inside a verdict
  // after the note's place in the pair ("That was the first, Ti leaning to
  // Do′. Listen again."). A small letter, unless the degree opens it.
  leaning: '{degree} leaning to {home}',
  atRest: '{degree} at rest',

  // A pair by its two degrees, in full and in numbers ("7 vs 1").
  // No screen draws these today.
  pair: '{a} against {b}',
  pairShort: '{a} vs {b}',
} as const

export type EarTendencyMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   leaning, atRest
 *                 a caption centered under a pan of the beam, 86 px from
 *                 the screen's edge and never on two lines: 140 px between
 *                 that edge's 16 px margin and as far the other way. It is
 *                 Inter 600 at 13 px (6.53 px a character) under the note
 *                 that leans harder, and Inter 500 (6.48) under the other:
 *                 21 drawn for each
 *
 * A degree that leans draws 2 characters and the one it leans to 3 at the
 * most ("Ti", "Do′"), and a degree at rest 3 ("Sol"). Each budget gets back
 * what its placeholders count over that as written.
 */
const BUDGETS = {
  leaning: 30,
  atRest: 26,
} as const

export const EAR_TENDENCY = /* @__PURE__ */ defineCopy(
  'i18n:ear-tendency',
  EN,
  {
    es: () => import('./tendency.messages.es'),
    de: () => import('./tendency.messages.de'),
    fr: () => import('./tendency.messages.fr'),
    it: () => import('./tendency.messages.it'),
    hr: () => import('./tendency.messages.hr'),
  },
  { budgets: BUDGETS },
)
