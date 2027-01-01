// ============================================================
// The rooms of the Room Hall by name, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Room Hall is a painted hall of white marble with six
// tall arches, and behind each arch is a room of the website. It fills the
// window on a first visit, and stands on Home as a card that can be dragged
// sideways (home-museum-card.messages.ts).
//
// Under each arch stands its room's name; three more rooms are buttons at the
// foot. "Ear Lab" and "Karaoke" are names. The others say what one plays or
// does there. The name of the place behind an arch, as "Afterglow Studio", is
// a venue's name and stays in English in every language (museum-data.ts).
//
// A swipe, an arrow key or the mouse wheel moves the hall from one arch to
// the next. Here the arches are doors: as one comes to the middle it opens,
// and a short note sounds.

import { defineCopy, select } from '@/lib/i18n/copy'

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

  // What one comes to an arch for. Under its name on Home's card, for the arch
  // in the middle alone. In the full hall small and in capitals, over the
  // title of the chosen room's card. `sing` is about the voice and about how
  // high or low it is.
  kicker: select({
    ear: 'Train your ear',
    piano: 'Play piano',
    drums: 'Play drums',
    karaoke: 'Sing songs',
    sing: 'Voice & pitch',
    guitar: 'Play guitar',
  }),
  // To a screen reader, of the arch that has come to the middle: its room's
  // name and which of the arches it is, counted from the left, "Ear Lab, 1 of
  // 6".
  nth: '{room}, {n} of {total}',
  // A switch with a musical note on it, by its name: the short notes that
  // sound as the hall goes from door to door.
  doorSounds: 'Door sounds',
} as const

export type MuseumRoomsMessages = typeof EN

/**
 * The longest name each place holds, measured in the web build where there is
 * least room for it.
 *
 *   the arches   in the full hall on a phone held sideways (844 by 390), a
 *                plate of Outfit 600 at 9.5 px (5 px a character) under each
 *                arch. "Ear Lab" and "Piano" are 9 px apart there, and the two
 *                hold 15 characters. On Home's card a name that has no room
 *                beside the middle one isn't shown
 *   the buttons  on Home's card at 320 px, one row of Outfit 600 at 11.5 px
 *                (5.9), 28 characters for the three. A longer name is cut
 *                there, with dots
 *   kicker       on Home's card at 320 px, Outfit 500 at 13.5 px (6.2), 124 px
 *                from the name on its left to the one on its right
 */
const BUDGETS = {
  ear: 8,
  piano: 7,
  drums: 10,
  karaoke: 12,
  sing: 17,
  guitar: 24,
  jam: 9,
  studio: 7,
  lessons: 12,
  kicker: 19,
} as const

export const MUSEUM_ROOMS = /* @__PURE__ */ defineCopy(
  'i18n:museum-rooms',
  EN,
  {},
  { budgets: BUDGETS },
)
