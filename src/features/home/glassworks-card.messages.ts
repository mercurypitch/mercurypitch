// ============================================================
// The Glassworks card on the website's Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. One card of the gallery of rooms
// (destination-gallery.messages.ts, which says how a card is laid out). It
// opens Glassworks, a game that takes place in a museum of glass: Merc shows
// the way from one gallery to the next, and an exhibit opens when the player
// sings its note. Glassworks is the game's name and Merc the guide's.
//
// A module by itself, and read only behind GLASSWORKS_LISTED: the website's
// own build does not list the game, and carries none of these words
// (scripts/assert-glassworks-listing.mjs).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  eyebrow: 'A museum that listens',
  title: 'Glassworks',
  line: 'Explore four galleries with Merc, learn the notes that fit your voice, and sing each glass exhibit open.',
  action: 'Play Glassworks',
} as const

export type GlassworksCardMessages = typeof EN

/** The longest text each slot holds, as for the other cards of the gallery
 *  (destination-gallery.messages.ts). */
const BUDGETS = {
  eyebrow: 32,
  title: 24,
  line: 195,
  action: 39,
} as const

export const GLASSWORKS_CARD = /* @__PURE__ */ defineCopy(
  'i18n:glassworks-card',
  EN,
  {},
  { budgets: BUDGETS },
)
