// ============================================================
// The rooms' pictures, the messages: choosing the one behind the singer
// ============================================================
//
// TRANSLATOR NOTE. Sing, Karaoke, the Ear Lab, Piano and Guitar are each
// drawn before a picture of a room, and the singer picks which. A phone lists
// them as cards: the picture, the room's name, a line that sets the scene, and
// whether it comes with the app. The rooms' names (Mercury Theatre, Tokyo
// Cyber, Choir Room) are names of places and stay in English in every
// language. The lines under them are yours: a glimpse of the room, not a
// description of the picture, with no full stop.
//
// The website lists many more, and the words only it draws are not here yet.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The list to a screen reader, by the part of the app it is for, then the
  // group of cards in it. Ear Lab and Sing are names; Piano and Guitar are
  // the rooms' names too, and the instruments. The Karaoke room's picture is a
  // stage.
  choose: select({
    karaoke: 'Choose your karaoke stage',
    ear: 'Choose your Ear Lab room',
    sing: 'Choose your Sing room',
    piano: 'Choose your Piano room',
    guitar: 'Choose your Guitar room',
  }),
  available: 'Available backgrounds',

  // ── On a card ──
  // Beside the name, after a check mark: this is the room behind the singer.
  selected: 'Selected',
  // The line under the room's name, by the room.
  line: select({
    // Mercury Theatre says only that it is part of the app.
    'karaoke-theatre': 'Included stage',
    'karaoke-tokyo-cyber': 'Rain-slick neon, three floors up',
    'karaoke-broadway-theater': 'A gilded proscenium arch and an empty house',
    // The Regulator Room: a regulator is the clock others are set by, and a
    // chronometer a clock of great accuracy, for ships.
    'ear-regulator-room':
      'A chronometer workshop after hours, one lamp on the bench',
    // Glasshouse Bench stands beside the Regulator Room in the list, and "the
    // same bench" is that room's.
    'ear-glasshouse-bench':
      'The same bench in a Victorian glasshouse at morning',
    // The console is a recording studio's mixing desk, and a pendant a lamp
    // that hangs from the ceiling.
    'sing-retro-analog-studio':
      'A walnut control room, the console lit under one pendant',
    'sing-rehearsal-attic':
      'Oak rafters, an upright piano, one brass lamp at night',
    // Risers are the steps a choir stands on.
    'sing-choir-room': 'Empty risers after hours, one lamp by the music stand',
    // The blue hour is the light just after sunset. A concert grand is the
    // longest piano there is.
    'piano-afterglow': 'Blue-hour focus around a concert grand',
    'piano-morning-conservatory':
      'Warm daylight for an unhurried practice session',
    'piano-nocturne-studio':
      'A blue-black studio shaped for quiet evening practice',
    'piano-brick-practice-loft': 'An open rehearsal loft in warm brick',
    'piano-quiet-music-library':
      'A book-lined practice room with a soft after-hours glow',
    'piano-ambient-led-studio': 'A dark studio washed in slow color',
    'velvet-rehearsal': 'Amber lamps, curtains drawn',
    // The glass is an amplifier's valves, which glow, and the cabinets are
    // its loudspeaker boxes.
    'valve-corner': 'Warm glass, stacked cabinets',
    'blue-hour-roof': 'City dusk, open air',
    'daylight-loft': 'Bright windows, bare floor',
    // An amp is a guitar's amplifier.
    'guitar-midnight-canyon': 'Desert rock, one amp, and the night sky',
  }),
  // At the card's foot: the room comes with the app.
  included: 'Included',

  // ── After a press on a card ──
  // While the picture loads, in Karaoke and then in the other two.
  preparingStage: 'Preparing your stage…',
  preparingRoom: 'Preparing your room…',
  // It could not be put in place.
  notSelected: 'That background could not be selected. Try again.',
} as const

export type RoomPicturesMessages = typeof EN

/** The rooms whose line is a message: those a phone lists. */
export type PicturedRoom = keyof (typeof EN)['line']['cases']

/** The English, for the code that asks which rooms have a line here. */
export const ROOM_PICTURES_ENGLISH: RoomPicturesMessages = EN

/**
 * The longest text a phone's card holds, measured in a store-contents build
 * at 390 by 844 and on a phone 320 px wide.
 *
 *   selected      beside the room's name, which gives way, in Inter 700 at
 *                 9.76 px. At 390 px the longest name stands whole beside 13
 *                 letters. At 320 px the English cuts it already, so the
 *                 English's length, no more
 *   line          two lines, cut off after them, of Inter 400 at 10.88 px
 *                 (5.37 px a character): 219 px at 390, 80 characters for the
 *                 two, and 149 px at 320, 54. The longest English is over
 *                 that already and loses its last word there
 *   included      one line of 149 px at 320, of Inter 650 at 9.92 px (5 px)
 *
 * The lines under the cards wrap, and the sheet scrolls.
 */
const BUDGETS = {
  selected: 8,
  line: 57,
  included: 28,
} as const

export const ROOM_PICTURES = /* @__PURE__ */ defineCopy(
  'i18n:room-pictures',
  EN,
  {
    es: () => import('./room-pictures.messages.es'),
    de: () => import('./room-pictures.messages.de'),
    fr: () => import('./room-pictures.messages.fr'),
    it: () => import('./room-pictures.messages.it'),
  },
  { budgets: BUDGETS },
)
