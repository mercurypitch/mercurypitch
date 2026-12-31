// ============================================================
// Contour's three answers: which way the second note went
// ============================================================
//
// TRANSLATOR NOTE. Contour is a drill of the Ear Lab: two notes sound, one
// after the other, and the singer says whether the second went up, went down
// or stayed the same, on three pads with these words. The Ear Report maps
// which answer was given for which, with them down the map's side and across
// its top, and says the mix-up that happens most in a sentence that opens with
// one of them: "Same slips to up the most." The word inside the sentence is in
// contour-drill.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // Each answer in a word, as it stands alone.
  name: select({ up: 'Up', down: 'Down', same: 'Same' }),
} as const

export type ContourDirectionsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   name          at the start of a row of the Ear Report's map: 40 px of
 *                 Inter 500 at 13 px (6.48 px a character). On one of the
 *                 drill's three pads it has 9 characters.
 */
const BUDGETS = {
  name: 6,
} as const

export const CONTOUR_DIRECTIONS = /* @__PURE__ */ defineCopy(
  'i18n:ear-contour-directions',
  EN,
  {
    es: () => import('./contour-directions.messages.es'),
    de: () => import('./contour-directions.messages.de'),
    fr: () => import('./contour-directions.messages.fr'),
    it: () => import('./contour-directions.messages.it'),
    hr: () => import('./contour-directions.messages.hr'),
  },
  { budgets: BUDGETS },
)
