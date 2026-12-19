// ============================================================
// The Warm-up with Cloud, the messages: its padlock
// ============================================================
//
// TRANSLATOR NOTE. A build with Mercury Pitch Cloud sells Merc's exercises
// as Premium, a subscription, with a free taste of each room first; the
// Warm-up's taste is one run. Once it is used, the Warm-up's path shows a
// line under its chip and, in place of Start warm-up, a button with a
// padlock that opens the offer. Premium is the subscription's name as the
// store sells it: translate it only where the store's own page does.
//
// Read only where PREMIUM_GATE is on (path-view.ts), so a build without
// Cloud carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The button in place of Start warm-up, beside its padlock.
  premium: 'Warm up with Premium',
  // The line under the chip.
  freeUsed: "You've used your free warm-up.",
} as const

export type WarmUpCloudMessages = typeof EN

export const WARM_UP_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:warm-up-cloud',
  EN,
)
