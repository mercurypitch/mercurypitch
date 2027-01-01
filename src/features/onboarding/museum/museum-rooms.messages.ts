// ============================================================
// The rooms of the Room Hall by name, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Room Hall is a painted hall of white marble with six
// tall arches, and behind each arch is a room of the website. It fills the
// window on a first visit, and stands on Home as a card that can be dragged
// sideways (home-museum-card.messages.ts).
//
// Under each arch stands its room's name, on a small plate; three more rooms
// are buttons at the foot. "Ear Lab" and "Karaoke" are names. The others say
// what one plays or does there. The name of the place behind an arch, as
// "Afterglow Studio", is a venue's name and stays in English in every
// language (museum-data.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The six arches, from left to right. `sing` is the page to sing on.
  ear: 'Ear Lab',
  piano: 'Piano',
  drums: 'Drums',
  karaoke: 'Karaoke',
  sing: 'Sing',
  guitar: 'Guitar',
  // The three buttons. The studio records and mixes, on this device.
  jam: 'Jam Rooms',
  studio: 'Studio',
  lessons: 'Free Lessons',
} as const

export type MuseumRoomsMessages = typeof EN

/**
 * The longest name each place holds, measured in the web build on Home's card
 * at 390 px, where the arches stand closest.
 *
 *   the arches   a plate of Outfit 600 at 11 px (6.1 px a character), centered
 *                under its arch, with its neighbors in English: a longer one
 *                touches the next. "Ear Lab" and "Piano" are 3 px apart, so
 *                `piano` holds six letters if none is wide: "Klavir" stands
 *                there and "Klavier" does not. Beside six, `drums` holds nine
 *   the buttons  one row of Outfit 500 at 11.5 px (5.09), 35 characters for
 *                the three. More, and the card grows wider than the window,
 *                and the page with it
 */
const BUDGETS = {
  ear: 7,
  piano: 6,
  drums: 10,
  karaoke: 13,
  sing: 18,
  guitar: 35,
  jam: 12,
  studio: 7,
  lessons: 16,
} as const

export const MUSEUM_ROOMS = /* @__PURE__ */ defineCopy(
  'i18n:museum-rooms',
  EN,
  {},
  { budgets: BUDGETS },
)
