// ============================================================
// The Room Hall's card on the website's Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. A wide picture of the Room Hall, a marble hall with six
// arches and a room of the website behind each. It is wider than the card: a
// finger or a mouse drags it sideways. The rooms' names are in
// museum-rooms.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // At the top left, in small capitals on a pill.
  badge: 'Room Hall',
  // To a screen reader: the card's name, the six arches together, and the
  // three buttons at the foot together.
  card: 'MercuryPitch Room Hall',
  arches: 'Practice rooms',
  moreRooms: 'More rooms',
  // One arch, to a screen reader: `{room}` is its room's name and `{venue}`
  // the place behind it, "Enter Piano, Afterglow Studio".
  enter: 'Enter {room}, {venue}',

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

  // An arrow at each edge of the picture, by its name to a screen reader: it
  // moves the hall that way.
  pan: select({ left: 'Pan hall left', right: 'Pan hall right' }),
} as const

export type HomeMuseumCardMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px.
 * The pill and the two buttons stand over the picture, each at its corner, and
 * neither wraps: past 22 characters for the two they run into each other.
 *
 *   badge      Outfit 600 at 11 px in capitals (7.15 px a character)
 *   fullHall   Outfit 600 at 11.5 px (5.17)
 */
const BUDGETS = {
  badge: 11,
  fullHall: 11,
} as const

export const HOME_MUSEUM_CARD = /* @__PURE__ */ defineCopy(
  'i18n:home-museum-card',
  EN,
  {},
  { budgets: BUDGETS },
)
