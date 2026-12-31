// ============================================================
// The free taste, the messages: a room's free runs, on its card
// ============================================================
//
// TRANSLATOR NOTE. Merc's nine exercises, each a room of its own, come with
// the subscription, and each gives a few runs free first. A run is the
// exercise sung once from start to end. While there is no subscription, the
// room's card says how many it still gives, in a small line under what the
// exercise does: in the Sing room's list of exercises, and on the Ear Lab
// tab's own row of rooms.
//
// MONEY. The counts are the ones the app holds to, so a line promises that
// many runs and no more. The words "free run" say again what the offer says
// when they are used up (`roomRuns` in cloud-offer.cloud.messages.ts): use
// one word for a run in both.
//
// Read only in tasteLine (free-taste.ts), past its test of PREMIUM_GATE, so
// a native build without Cloud carries none of these words, in any language.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // None used yet: one, or three.
  runs: plural({ one: '{n} free run', other: '{n} free runs' }),
  // Some used: how many are left.
  runsLeft: plural({
    one: '{n} free run left',
    other: '{n} free runs left',
  }),
  // All of them used. The room's next tap opens the offer.
  runsUsed: 'Free runs used',

  // The Warm-up's card. Its one free run is a whole warm-up.
  warmUp: 'Your free warm-up',
  warmUpUsed: 'Free warm-up used',
} as const

export type FreeTasteMessages = typeof EN

/**
 * The longest text each line holds at 390 px, measured in a store-contents
 * build: its width over the wider of an English and a Spanish sample's
 * average character, in its font. A longer one wraps, and its card grows.
 *
 *   runs, runsLeft,  144 px of Inter 600 at 13 px (6.53 px a character) on
 *   runsUsed         the Ear Lab tab's cards, the narrower of the two, less
 *                    one character: 22 ordinary ones can still wrap. `{n}`
 *                    is one digit, so what holds it has 2 back
 *   warmUp,          272 px of Inter 400 at 12 px (5.9) on the Sing room's
 *   warmUpUsed       card. The Ear Lab tab has no Warm-up
 */
const BUDGETS = {
  runs: 23,
  runsLeft: 23,
  runsUsed: 21,
  warmUp: 46,
  warmUpUsed: 46,
} as const

export const FREE_TASTE = /* @__PURE__ */ defineCopy(
  'i18n:free-taste-cloud',
  EN,
  {
    es: () => import('./free-taste.cloud.messages.es'),
    de: () => import('./free-taste.cloud.messages.de'),
    fr: () => import('./free-taste.cloud.messages.fr'),
    it: () => import('./free-taste.cloud.messages.it'),
    hr: () => import('./free-taste.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
