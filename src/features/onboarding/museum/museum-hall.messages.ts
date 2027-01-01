// ============================================================
// The Room Hall on a first visit, the messages
// ============================================================
//
// TRANSLATOR NOTE. The first thing somebody new sees of the website: a
// painted hall of white marble, full screen, with six tall arches. Behind
// each arch is a room to sing, play or train in, and three more rooms are
// small buttons at the foot. One room is always chosen, and a card shows what
// it is and has the button that opens it. Merc, the small figure who lives on
// the website, stands in the hall and looks at the chosen room. The rooms'
// names are in museum-rooms.messages.ts.
//
//   ear       trains the ear: two notes, two clicks or a chord, and how small
//             a difference one still hears. A cent is a hundredth of a
//             semitone
//   piano, drums, guitar   three rooms to play an instrument in
//   karaoke   one's own songs, with the singer's voice taken out of them
//   sing      the stage that draws every note as it is sung. For somebody new
//             it starts with one note and a short check of the voice
//   jam       several people in one room, each at home
//   studio    one's own songs, recorded voice by voice
//   lessons   Find Your Pitch, a course of short lessons
//
// Names, kept as they are: Voice Mirror (the page that measures a voice),
// Find Your Pitch, MIDI, Guitar Pro, WAV. The places behind the arches, as
// "Afterglow Studio", are names as well (museum-data.ts).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The title, in very large letters ──
  // Two short orders, each on a line of its own.
  pickARoom: 'Pick a room.',
  makeASound: 'Make a sound.',

  // ── The card of the chosen room ──
  // Small, in capitals, over the card's title: what one comes here for.
  // `sing` is about the voice and about how high or low it is.
  kicker: select({
    ear: 'Train your ear',
    piano: 'Play piano',
    drums: 'Play drums',
    karaoke: 'Sing songs',
    sing: 'Voice & pitch',
    guitar: 'Play guitar',
    jam: 'Play together',
    studio: 'Record & mix',
    lessons: 'Learn fundamentals',
  }),
  // The card's title is the room's name, a dot and a place: "Piano ·
  // Afterglow Studio". A room at the foot of the hall has one of these in the
  // place's stead. P2P: the sound goes straight from one singer's computer to
  // the other's. Local: everything stays on this computer.
  place: select({
    jam: 'Live P2P Session',
    studio: 'Local Multitrack',
    lessons: 'Find Your Pitch',
  }),
  // What one does there, in a sentence or two.
  line: select({
    ear: 'Cents, milliseconds and chords. Measured in real units.',
    // The notes fall onto the keys, or stand on a staff, or light up on the
    // keys alone.
    piano:
      'Falling notes, staff or keys. Connect a MIDI keyboard or play on screen.',
    // An e-kit is an electronic drum kit.
    drums: 'Touch, keys or an e-kit. See every hit timed in milliseconds.',
    karaoke:
      'Lift the vocal from your songs, sing with synced lyrics and live pitch.',
    // The number is how many drills the website has.
    sing: 'Live pitch stage, 21 vocal drills and a 60-second Voice Mirror check.',
    // A highway is a road the notes come down, toward whoever plays.
    guitar:
      'Guitar Pro and MIDI tabs on a highway, tuner and phrase listening.',
    jam: 'Sing or plug in guitar, keys, bass or drums with live audio and video.',
    studio:
      'Layer kept takes and audio files, mix tracks and export WAV locally.',
    // Sound toys: small things on the page to touch and hear.
    lessons:
      'Short interactive lessons in music theory and singing with sound toys.',
  }),
  // The card's button. The rooms for piano, drums and guitar open with the
  // words of Home's gallery, "Enter Piano Night" (`action` in
  // src/features/home/destination-gallery.messages.ts).
  enter: select({
    ear: 'Open Ear Lab',
    karaoke: 'Enter Karaoke Night',
    sing: 'Start singing',
    jam: 'Open Jam Rooms',
    studio: 'Open Studio',
  }),
  // The same button for the lessons. It opens the first lesson the visitor has
  // not done yet, {n}, and the list of all lessons once every one is done.
  startLesson: 'Start Lesson {n}',
  openLessons: 'Open the lessons',
  // The two buttons of `sing` for somebody who has sung here before: to the
  // page to sing on, and to have the voice measured again.
  openSinging: 'Open Singing',
  newVoiceprint: 'New voiceprint',

  // ── Under the card ──
  // To a screen reader: the row of small buttons that choose a room, and the
  // row of the three rooms at the foot.
  jumpToRoom: 'Jump to room',
  moreRooms: 'More surfaces',
  // Small, in front of that row.
  alsoOpen: 'Also open',
  // An arch, to a screen reader: its room and the place behind it, "Piano,
  // Afterglow Studio".
  arch: '{room}, {venue}',

  // ── At the top right ──
  // A switch for the sky over the hall, by its name to a screen reader, and
  // its three choices: as the clock has it, a sky by day, a sky by night.
  sky: 'Sky atmosphere',
  skyAuto: 'Auto',
  skyDay: 'Day',
  skyNight: 'Night',
  // The button that leaves the hall, and its name to a screen reader. For
  // somebody who has been here before it says the name of the page it goes to,
  // `home` of src/lib/tab-names.messages.ts.
  skipIntro: 'Skip the intro',
  skipToHome: 'Skip to Home',
} as const

export type MuseumHallMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px,
 * and on a window of 1000 px, where a room's card is narrower still. The
 * title, the sky's switch and the way out share the top of the hall.
 *
 *   pickARoom,     a line each of 155 px, Outfit 700 at 20 px (9.1 px a
 *   makeASound     character). A third line covers the hall
 *   skyAuto,       one switch of Outfit 500 at 10.5 px (5.3), 22 characters
 *   skyDay,        for the three. More, and it reaches the website's name
 *   skyNight
 *   skipToHome     Outfit 500 at 11 px (5), up to the title
 *   kicker         one line of 217 px, Outfit 600 at 11 px in capitals (7.4)
 *   place          Gabarito 600 at 16 px (7), on one line of 272 px behind a
 *                  room's name of 13 characters
 *   line           three lines of 272 px, Inter 400 at 12 px (5.8)
 *   enter          one button that never wraps, with 201 px at 1000 px, Outfit
 *                  700 at 12.5 px (5.9)
 *   openSinging,   two beside each other that never wrap either, the second at
 *   newVoiceprint  500. They have 182 px between them there, 31 characters
 *   alsoOpen       one line with the three rooms behind it, from 821 px up,
 *                  Outfit 600 at 11 px in capitals (7.4)
 */
const BUDGETS = {
  pickARoom: 16,
  makeASound: 16,
  skyAuto: 8,
  skyDay: 7,
  skyNight: 7,
  skipToHome: 20,
  kicker: 28,
  place: 22,
  line: 120,
  enter: 34,
  startLesson: 34,
  openLessons: 34,
  openSinging: 14,
  newVoiceprint: 17,
  alsoOpen: 24,
} as const

export const MUSEUM_HALL = /* @__PURE__ */ defineCopy(
  'i18n:museum-hall',
  EN,
  {},
  { budgets: BUDGETS },
)
