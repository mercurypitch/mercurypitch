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

export const EAR_ROOMS_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:ear-rooms-cloud',
  EN,
)
