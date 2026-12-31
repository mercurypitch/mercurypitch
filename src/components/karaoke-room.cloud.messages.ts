// ============================================================
// A song of the singer's own, the messages: Cloud's, in the Karaoke room,
// its studio and the studio's guide
// ============================================================
//
// TRANSLATOR NOTE. With Mercury Pitch Cloud a singer brings a song of their
// own: a sound file, which our server splits into its voice and its music,
// so that the singer can sing over it in the Karaoke room. These are the
// lines that say so around that room. The rest of the room's words are in
// karaoke-room.messages.ts and the guide's in karaoke-guide.messages.ts; how
// many songs are left, and what one costs, is in
// karaoke-songs.cloud.messages.ts.
//
//   import a song   to bring one in: say it as the button that does it,
//                   "Import a song"
//   separate, split to take a song apart into its voice and its music. The
//                   button that starts it says "Separate"
//   uses a song     the subscription brings a number of songs a month, and
//                   one of them is spent
//   the server      our own computer, never a person
//   the vocals, the backing
//                   the recorded singer's voice, and the song without it
//   stems           those two, one sound file for each
//   Files           the device's own Files app, as Apple names it in the
//                   language
//
// Karaoke and Mercury Sing are names and stay as they are. The app writes
// each placeholder, so it stays as it is.
//
// Read only behind KARAOKE_IMPORT, or behind `IS_NATIVE_BUILD &&
// !KARAOKE_IMPORT ? ... : ...` in the function that says the line, so a
// build without Cloud carries none of these words, in any language. The
// website's guide says the lines the two share.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The room ──
  // A small mark on the stage while songs are being split: how many.
  separating: plural({ other: 'Separating {n}' }),
  // Under "Your songs" while there are none.
  importsAppear: 'Songs you import appear here.',

  // ── A song that is no longer on the device ──
  // Each follows a sentence that says so (`gone`, karaoke-room.messages.ts)
  // in one notice. The server keeps a song for about a day: within it, this
  // line and this button.
  onServer: 'The server still has it, and downloading it again uses no song.',
  downloadAgain: 'Download again',
  // After that. The button beside it says "Remove" (`remove`, there).
  importAgain:
    'Remove it, then import it again from Files. Separating it again uses a song.',

  // ── The studio's Sing view ──
  // A link under it, for a singer who would rather add a song.
  importInstead: 'Import a song instead',

  // ── The guide's first step: what the Karaoke tab does ──
  // `{song}` is `songFile`, drawn in bold.
  turnsSong:
    'It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody.',
  songFile: 'a song file you own',
  // A short line beside a small picture. The four are the names of formats.
  bringYourOwn: 'Bring your own MP3, M4A, WAV or FLAC',
  // At the foot: a sentence in bold, then the rest.
  nothingStreamed: 'Nothing is streamed or downloaded for you.',
  youSupply: 'You supply the audio, and our server separates it.',

  // ── Its second step: how a song is added ──
  // The step's heading, then the heading over its three numbered lines, each
  // a phrase in bold over a sentence or two.
  addSong: 'Add a song',
  importSong: 'Import a song',
  tapImport: 'Tap Import a song',
  tapImportText: 'Above the songs here, and in the Karaoke room’s Songs list.',
  pickFromFiles: 'Pick songs from Files',
  pickFromFilesText:
    'MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate.',
  tapSeparate: 'Tap Separate',
  tapSeparateText:
    'Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got.',

  // ── Its last step: finding a song by singing it ──
  // `{name}` is Mercury Sing and `{sing}` the "Sing" of the studio's options,
  // both drawn in bold (karaoke-song-card.messages.ts,
  // karaoke-studio.messages.ts). "View" is a heading in those options.
  // "Knows" and "learns" a song: is able to find it.
  findsYourSong:
    '{name} finds one of your songs when you sing or hum it. In the studio it’s called {sing}, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room.',
} as const

export type KaraokeRoomCloudMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot.
 *
 *   separating    a mark on the stage, in one row with the song's title,
 *                 which it cuts short: half of the 320 px they share, less
 *                 the mark's own 32 px, of Inter 600 at 12 px (6.03 px a
 *                 character)
 *   downloadAgain a notice's button beside its words: 120 px of Inter 650 at
 *                 14 px (7.06). A longer one goes under them
 *   importInstead a link on a line of its own: 336.5 px of Inter 400 at 12 px
 *                 (5.93)
 *   addSong       a step's heading in the guide, cut short with "…":
 *                 238.5 px of Inter 600 at 13.12 px (6.58)
 *   importSong    the heading over that step's lines: 335 px of Inter 700 at
 *                 16 px (8.1)
 *
 * The rest wraps. `bringYourOwn` stands in a card of 79 px, of Inter 400 at
 * 13.6 px (6.71): a word of more than 11 characters makes the card wider and
 * the two beside it narrower.
 */
const BUDGETS = {
  separating: 21,
  downloadAgain: 16,
  importInstead: 56,
  addSong: 36,
  importSong: 40,
} as const

export const KARAOKE_ROOM_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-room-cloud',
  EN,
  {
    es: () => import('./karaoke-room.cloud.messages.es'),
    de: () => import('./karaoke-room.cloud.messages.de'),
    fr: () => import('./karaoke-room.cloud.messages.fr'),
    it: () => import('./karaoke-room.cloud.messages.it'),
    hr: () => import('./karaoke-room.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
