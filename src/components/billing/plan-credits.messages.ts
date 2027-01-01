// ============================================================
// What a plan says about credits, the messages
// ============================================================
//
// TRANSLATOR NOTE. To sing a song in Karaoke Night, it is first separated
// into the voice and the band, and one credit pays for one song. Where a plan
// for the day leads to Karaoke Night, and at the end of the tour through it,
// two lines say where the singer stands: how many credits they have, or what
// a pack of them costs at the least. For somebody without an account a gift
// stands there instead (launch-gift.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The first line, one of two.
  balance: plural({
    one: 'You have {n}\u00a0credit',
    other: 'You have {n}\u00a0credits',
  }),
  from: 'Credits from {price}',
  // The second line. {n} is a length in minutes: 12.
  buys: plural({
    other: 'One credit splits a song of up to {n} minutes into voice and band.',
  }),
} as const

export type PlanCreditsMessages = typeof EN

export const PLAN_CREDITS = /* @__PURE__ */ defineCopy('i18n:plan-credits', EN)
