// ============================================================
// The Room Hall's card on the website's Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Room Hall, a marble hall with six arches and a room of
// the website behind each. One arch stands in the middle of the card, and a
// swipe brings the next one there. The rooms' names, and what the two halls
// say of an arch, are in museum-rooms.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // At the top left, on a pill.
  badge: 'Room Hall',
  // To a screen reader: the card's name, the six arches together, and the
  // three buttons at the foot together.
  card: 'MercuryPitch Room Hall',
  arches: 'Practice rooms',
  moreRooms: 'More rooms',

  // At the top right, a round button with a sun or a moon, which turns the
  // sky over the hall. Each has the sky it turns to: `day` or `night`. The
  // first is its name to a screen reader, the second its tip.
  switchSky: select({
    day: 'Switch hall sky to daylight',
    night: 'Switch hall sky to starry night',
  }),
  sky: select({ day: 'Daylight sky', night: 'Starry night' }),
  // Beside it, a button that opens the hall over the whole window, and its
  // name to a screen reader.
  fullHall: 'Full hall',
  openFullHall: 'Open full-screen room hall',

  // The two arrows beside the dots under the arches, by their names to a
  // screen reader: each brings the next arch on that side to the middle.
  beside: select({ left: 'Room to the left', right: 'Room to the right' }),
} as const

export type HomeMuseumCardMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px.
 * The pill and the two buttons stand over the picture, each at its corner, and
 * neither wraps: past 25 characters for the two they run into each other. Both
 * are Outfit 600 at 12 px (5.9 px a character).
 */
const BUDGETS = {
  badge: 12,
  fullHall: 13,
} as const

export const HOME_MUSEUM_CARD = /* @__PURE__ */ defineCopy(
  'i18n:home-museum-card',
  EN,
  {},
  { budgets: BUDGETS },
)
