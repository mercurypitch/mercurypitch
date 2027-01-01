// ============================================================
// The gallery of rooms on the website's Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. The lower half of Home: a heading, and under it a large
// card for each room of the website. A picture fills the card, with a small
// caption or two on it. Over the picture's foot stand four texts: a small
// line in capitals (`eyebrow`), the room's name (`title`), a sentence on what
// one does there (`line`), and what a click does, with an arrow (`action`).
// The whole card is one link.
//
//   practice       the page to sing or play from, with the pitch drawn as it
//                  is heard
//   karaoke        Karaoke Night, for songs with their lyrics
//   pianoNight,    three rooms to play an instrument in
//   guitarNight,
//   drumNight
//   jam            rooms that several people share, each at home
//   earLab         Ear Lab, which trains the ear and measures it. It is
//                  drawn as the workshop of a maker of chronometers, the
//                  most exact of clocks
//   hearYourself   the takes the singer has kept on this device. Its card is
//                  covered by a veil with a question mark, until a mouse is
//                  over it
//   analysis       the voice in graphs
//   exercises      short drills, scored
//
// Names: MercuryPitch, Karaoke, Ear Lab, Piano Night, Guitar Night, Drum
// Night. The Jam Doctor listens to a guitarist and names what to work on, and
// Pocket, Drummer Seat and Score are the three views of Drum Night. The
// Glassworks card has a module of its own (glassworks-card.messages.ts).

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Over the cards ──
  // A small line in capitals, the heading under it, and a sentence beside
  // the two.
  explore: 'Explore MercuryPitch',
  heading: 'Choose your next room',
  intro:
    'Move from daily practice into performance, focused drills, or a deeper look at your voice.',

  // ── The four texts of a card ──
  eyebrow: select({
    practice: 'Live workspace',
    karaoke: 'Your song, your stage',
    pianoNight: 'New room',
    guitarNight: 'New room',
    drumNight: 'New room',
    jam: 'Sing together, live',
    earLab: 'Measured, not scored',
    hearYourself: 'Private take history',
    analysis: 'Voice lab',
    exercises: 'Pitch, ear and timing',
  }),
  // Karaoke, Ear Lab, Hear Yourself and Exercises are called what their tabs
  // are (src/lib/tab-names.messages.ts).
  title: select({
    practice: 'Practice Engine',
    pianoNight: 'Piano Night',
    guitarNight: 'Guitar Night',
    drumNight: 'Drum Night',
    jam: 'Jam Rooms',
    analysis: 'Advanced Vocal Analysis',
  }),
  line: select({
    practice:
      'Shape every note with live pitch guidance and an instrument-grade practice stage.',
    karaoke:
      'Load a song, separate the vocal, and perform with lyrics and scoring.',
    pianoNight:
      'A room for keyboard players: your own music, a connected MIDI keyboard, and falling notes sized for the screen propped on the piano.',
    guitarNight:
      'A room for guitarists: play along on a 3D stage, a flat fretboard or written tab, with a tuner and a Jam Doctor that listens phrase by phrase.',
    drumNight:
      'Play four drum-kit flavors with touch, keys or an e-kit. Open MIDI or Guitar Pro percussion in Pocket, Drummer Seat or written Score views.',
    jam: 'Create a room, share the code, and practice together: synced playback with live pitch from every singer.',
    // Cents are hundredths of a semitone. The one number is the Mercury
    // Index.
    earLab:
      'A chronometer workshop for the ear: thresholds in cents and milliseconds, chords named, one number that moves only when your ear does.',
    // Night-stage takes are the ones from Karaoke Night and the three rooms
    // for an instrument.
    hearYourself:
      'Keep voice and Night-stage takes on your device, return to familiar practice contexts, and replay the performances you chose.',
    analysis:
      'Inspect pitch traces, harmonics, range and consistency in plain language.',
    exercises:
      'Train intervals, range, agility and control with focused musical drills.',
  }),
  action: select({
    practice: 'Open live practice',
    karaoke: 'Enter Karaoke',
    pianoNight: 'Enter Piano Night',
    guitarNight: 'Enter Guitar Night',
    drumNight: 'Enter Drum Night',
    jam: 'Start a jam',
    earLab: 'Open the Ear Lab',
    hearYourself: 'Open take history',
    analysis: 'Open analysis lab',
    exercises: 'Browse exercises',
  }),

  // The card's name to a screen reader: `{action}` and `{room}` are its
  // `action` and its `title`, above. "Open live practice: Practice Engine".
  card: '{action}: {room}',
  // After a click, while the room's page is on its way: a wheel turns in the
  // arrow's place, and this says so to a screen reader.
  opening: 'Opening {room}…',

  // ── The veiled card ──
  // Its name to a screen reader, veil or no veil.
  veiledCard: 'Open Hear Yourself take history',
  // On the veil: under a large question mark, a line in capitals, and what to
  // do, for a mouse and for a finger.
  veil: 'Something new is being tuned',
  veilHint: select({ hover: 'Hover to peek', tap: 'Tap to open' }),

  // ── The captions on the pictures ──
  // Small print in a pill, one on each picture: two or three things the room
  // has, with a dot between them. `ascent` is a path of seven weeks, drawn as
  // a climb with a glowing ball for each: its picture is on the map that ends
  // a first visit.
  caption: select({
    practice: 'Voice · guitar · keys',
    pianoNight: 'MIDI ready · falling notes',
    guitarNight: 'Tuner · tab · Jam Doctor',
    drumNight: 'Pocket · kit · score',
    earLab: 'Cents · milliseconds · chords',
    exercises: 'Hear it · match it · own it',
    ascent: 'Seven weeks · one orb at a time',
  }),
  // Three pills in a row on Karaoke's picture. Stems are a song's parts, the
  // voice and the instruments, each on its own.
  karaokeCaption: select({
    lyrics: 'Live lyrics',
    score: 'Pitch score',
    stems: 'Stem-ready',
  }),
  // The same on the picture of the Jam Rooms.
  jamCaption: select({
    rooms: 'Live rooms',
    pitch: 'Synced pitch',
    talk: 'Chat + camera',
  }),
  // In the drawing of the exercises, in small capitals over two notes: how
  // far apart they are.
  interval: 'perfect 5th',
  // On the picture of the analysis, one of three small readings: "+6 cents"
  // is a note sung a little high.
  cents: plural({ other: '{n} cents' }),
} as const

export type DestinationGalleryMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px,
 * where a card has 273 px for its words. They stand on the picture's foot and
 * grow upward: under a title of two lines, a `line` of five runs into the
 * caption.
 *
 *   eyebrow   one line, Inter 700 at 10.4 px in capitals (8 px a character)
 *   title     one line, Outfit 650 at 24.8 px (10.54)
 *   line      five lines, Inter 400 at 12.8 px (6.14)
 *   action    one line, Inter 650 at 11.84 px, in capitals on the veiled card
 *             (8.16). The others have room for 39
 *   veil      one line, Inter 600 at 11.52 px in capitals (8.74), in the
 *             middle of the card. A second would start at the left
 *   caption   one line, Inter 600 at 9.6 px (5.07)
 */
const BUDGETS = {
  eyebrow: 32,
  title: 24,
  line: 195,
  action: 32,
  veil: 31,
  caption: 51,
} as const

export const DESTINATION_GALLERY = /* @__PURE__ */ defineCopy(
  'i18n:destination-gallery',
  EN,
  {},
  { budgets: BUDGETS },
)
