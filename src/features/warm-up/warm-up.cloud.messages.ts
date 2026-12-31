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

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   premium       alone under the path, after its 18 px padlock and an 8 px
 *                 gap: 293.2 px of Inter 600 at 17 px (8.54 px a character)
 *   freeUsed      the line under the chip, between the screen's 16 px
 *                 margins: 350.1 px of Inter 400 at 15 px (7.41), one line.
 *                 A second line would reach the top stop's orb, whose rim
 *                 starts 14.7 px under the first.
 */
const BUDGETS = {
  premium: 34,
  freeUsed: 47,
} as const

export const WARM_UP_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:warm-up-cloud',
  EN,
  {
    es: () => import('./warm-up.cloud.messages.es'),
    de: () => import('./warm-up.cloud.messages.de'),
    fr: () => import('./warm-up.cloud.messages.fr'),
    it: () => import('./warm-up.cloud.messages.it'),
    hr: () => import('./warm-up.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
