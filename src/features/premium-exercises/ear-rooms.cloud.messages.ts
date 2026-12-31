// ============================================================
// The Ear rooms with Cloud, the messages: the Premium tag
// ============================================================
//
// TRANSLATOR NOTE. A build with Mercury Pitch Cloud sells Merc's exercises
// as Premium, a subscription, with a free taste of each room first. The
// tag sits beside the Ear rooms' heading on the Ear Lab tab and says the
// rooms come with it. Premium is the subscription's name as the store sells
// it: translate it only where the store's own page does.
//
// Read only where PREMIUM_GATE is on (EarRoomsRow.tsx), so a build without
// Cloud carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The tag beside the heading.
  premium: 'Premium',
} as const

export type EarRoomsCloudMessages = typeof EN

/**
 * The tag shares its row with the heading (exercises.messages.ts
 * `earRooms`): measured in a store-contents build at 390 px, the two hold
 * 311 px of text between them, in Inter 600 at 13 px for the tag (6.53 px
 * a character, the wider of an English and a Spanish sample). The tag
 * keeps 78 px of it, and the heading the rest.
 */
const BUDGETS = {
  premium: 12,
} as const

export const EAR_ROOMS_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:ear-rooms-cloud',
  EN,
  {
    es: () => import('./ear-rooms.cloud.messages.es'),
    de: () => import('./ear-rooms.cloud.messages.de'),
    fr: () => import('./ear-rooms.cloud.messages.fr'),
    it: () => import('./ear-rooms.cloud.messages.it'),
    hr: () => import('./ear-rooms.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
