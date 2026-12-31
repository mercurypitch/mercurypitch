// ============================================================
// The Karaoke room, the messages: its sheets, and what it says by itself
// ============================================================
//
// TRANSLATOR NOTE. In the Karaoke room a song plays without its singer, and
// whoever holds the phone sings it. These are the words around the stage: the
// options behind the gear, the list of songs, the room's pictures, and the
// notices the room raises about a song. What stands on the stage itself is in
// karaoke-stage.messages.ts, and the songs left with Mercury Pitch Cloud, or
// lost and still on its server, are Cloud's own words
// (karaoke-room.cloud.messages.ts).
//
//   the stage         where the song plays: the lyrics, with the controls
//                     under them
//   the gear          the button at the top that opens the options
//   the vocal         the recorded singer's voice, a sound file of its own
//   notes             the notes of the melody, drawn over each word as it is
//                     to be sung: never written notes or notices
//   the pill          a button at the side of the stage that is dragged to
//                     set a level
//   the studio        where the songs are kept in groups and playlists; the
//                     row that opens it says "Manage songs"
//   example songs     the songs that come with the app
//
// Karaoke is the room's name and stays as it is. AirPlay, Control Center and
// Screen Mirroring are Apple's names for parts of the iPhone and the iPad:
// write each as Apple does in your language.
//
// The app writes each placeholder, so it stays as it is. `{title}` is a
// song's title, `{room}` the name of a picture ("Tokyo Cyber"), and
// `{receiver}` a TV or a speaker by the name its owner gave it ("LG C2").

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The options: the sheet behind the gear ──
  // Its heading. The gear itself says it too, to a screen reader.
  options: 'Karaoke options',

  // The first of three groups: its heading, then its rows.
  lyrics: 'Lyrics',
  // Over three buttons side by side: small, medium and large
  // (lyrics-size.messages.ts).
  textSize: 'Text size',
  // A switch, by its label and to a screen reader. The line under it says
  // what the song on the stage has: its notes; or none yet, which the switch
  // then works out from the vocal.
  showNotes: 'Show notes over the lyrics',
  hasNotes: 'This song has its notes',
  readsNotes: 'Turning this on reads them from the vocal',

  // The second group.
  playing: 'Playing',
  // A switch: once a song is over, the next in the list starts.
  playNext: 'Play the next song automatically',
  // Under "Key" (key-shift.messages.ts): what the buttons beside it do. "The
  // number" stands between them and says how far the song has moved.
  keyHint:
    "Moves the song to suit your voice. Tap the number for the song's own key.",
  // Under "Music level" (karaoke-stage.messages.ts): what sets it, then the
  // button that puts it back, by its name to a screen reader and its label.
  musicLevelHint: 'The speaker button sets it while you sing',
  resetMusic: 'Reset the music level to 100%',
  reset: 'Reset',

  // The third group, whose heading is the studio's (karaoke-studio.messages.ts).
  // A choice of one option to have as a button of its own at the top of the
  // room, next to the gear, and the line under it.
  besideGear: 'Beside the gear',
  besideGearHint: 'One option, a tap away',
  // What can stand there: none, or one of the options above.
  pinned: select({
    none: 'Nothing',
    'lyrics-size': 'Text size',
    notes: 'Notes over the lyrics',
    'play-next': 'The next song by itself',
  }),
  // That button while it is the text size, to a screen reader: a tap takes
  // the next of the three sizes. `{size}` is the one in use, as its button
  // above says it.
  textSizeShown: 'Text size: {size}',
  // A row's button to a screen reader, whole: `{label}` is the row's label
  // and `{value}` what stands on the button. "Songs this month: 18 of 20
  // left".
  songsLeft: '{label}: {value}',
  // The way to the studio: the row, and the line under it.
  manageSongs: 'Manage songs',
  manageSongsHint: 'The studio: your groups, playlists and lyrics',
  // The way to Settings, and its button to a screen reader.
  allSettings: 'All settings',
  openAllSettings: 'Open all settings',
  // The button on both rows.
  open: 'Open',

  // ── The songs: the sheet the song's title opens ──
  // Its heading, and the one over the singer's own songs, are the studio's
  // (karaoke-studio.messages.ts). At its head, a way to a song by singing it:
  // the row, and the line under it.
  findBySinging: 'Find by singing',
  findBySingingHint: 'Sing a bit of a song, and it plays from there',
  // Over the example songs, and the line under them.
  examples: 'Examples',
  examplesNote: select({
    phone: 'Part of the app: they play with the phone offline.',
    iPad: 'Part of the app: they play with the iPad offline.',
    tablet: 'Part of the app: they play with the tablet offline.',
  }),
  // The three dots on one of the singer's own songs, to a screen reader, and
  // the one thing they offer.
  moreFor: 'More for {title}',
  removeFrom: select({
    phone: 'Remove from this phone',
    iPad: 'Remove from this iPad',
    tablet: 'Remove from this tablet',
  }),
  // The title of a song whose file has no name. What the finder learns of a
  // song keeps the title it had that day, in the language of that day.
  untitledSong: 'Untitled song',

  // ── The room's pictures: the sheet the room's name opens ──
  // The sheet to a screen reader, its heading, and the line under it.
  pickerSheet: 'Choose your Karaoke room',
  yourRoom: 'Your room',
  pickerCaption: select({
    phone:
      'The room is the picture behind your songs. Your choice stays on this phone.',
    iPad: 'The room is the picture behind your songs. Your choice stays on this iPad.',
    tablet:
      'The room is the picture behind your songs. Your choice stays on this tablet.',
  }),
  // Said to a screen reader as a picture is chosen.
  picked: '{room} selected.',

  // ── A song that cannot come on the stage ──
  // A notice: its sound files are gone from the device. Its button takes the
  // song off the list.
  gone: select({
    phone: '{title} is no longer on this phone.',
    iPad: '{title} is no longer on this iPad.',
    tablet: '{title} is no longer on this tablet.',
  }),
  remove: 'Remove',
  // Another: they may be there, and did not open this time.
  unreadable: select({
    phone:
      '{title} could not be read from this phone. Try it again in a moment.',
    iPad: '{title} could not be read from this iPad. Try it again in a moment.',
    tablet:
      '{title} could not be read from this tablet. Try it again in a moment.',
  }),

  // ── A song that stopped by itself ──
  // A card over the stage: one line on what happened, by where the sound
  // went, and a button that starts the song again.
  stopped: 'The sound stopped.',
  stoppedOnAirPlay: 'The sound went over AirPlay and stopped.',
  stoppedOn: 'The sound went to {receiver} over AirPlay and stopped.',
  // Under either line on AirPlay: how to hear the song on the device in hand.
  // The iPhone lists itself under AirPlay in Control Center.
  hearItHere: select({
    phone:
      'To hear it here, choose this phone under AirPlay in Control Center.',
    iPad: 'To hear it here, choose this iPad under AirPlay in Control Center.',
    tablet:
      'To hear it here, choose this tablet under AirPlay in Control Center.',
  }),
  playAgain: 'Play again',

  // ── A song that plays over AirPlay ──
  // A card at the top of the stage: where the song plays, where the lyrics
  // are, and how to have them on the TV as well.
  playingOnAirPlay: 'The song is playing over AirPlay.',
  playingOn: 'The song is playing on {receiver} over AirPlay.',
  lyricsStay: select({
    phone: 'The lyrics stay on this phone.',
    iPad: 'The lyrics stay on this iPad.',
    tablet: 'The lyrics stay on this tablet.',
  }),
  mirroring:
    'Screen Mirroring puts the stage on the TV: open Control Center, tap Screen Mirroring, then choose your TV.',

  // ── The lock screen ──
  // Under the song's title, where its artist would be, for a song without
  // one.
  unknownArtist: 'Unknown artist',
} as const

export type KaraokeRoomMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. In a row of the options the words wrap
 * and the control keeps its size, so a control leaves its row's words half of
 * the 350 px.
 *
 *   options, yourRoom
 *                 a sheet's heading on one line: 348 px of Inter 600 at 20 px
 *                 (9.85 px a character)
 *   lyrics, playing
 *                 a group's heading: 341 px of Inter 600 at 11.2 px in
 *                 capitals, 1.57 px apart (8.41)
 *   reset         beside "100%": 88 px of Inter 500 at 14 px (6.97).
 *                 French's "Réinitialiser" is 77.1 px
 *   pinned        a closed list as wide as its longest choice, up to 148 px
 *                 of Inter 500 at 12 px (5.98). The words beside it wrap in
 *                 what it leaves them, so the longest English, 23, is the
 *                 budget
 *   open          137 px of Inter 500 at 14 px (6.97)
 *   examples      a group's heading: 350 px of Inter 600 at 13 px in
 *                 capitals, 1.04 px apart (8.99)
 *   removeFrom    a line of its own: 322 px of Inter 500 at 15 px (7.47)
 *   remove        a notice's button beside its words: 120 px of Inter 650 at
 *                 14 px (7.06). A longer one goes under them
 *   playAgain     a card's button: 236 px of Inter 600 at 15 px (7.53)
 *
 * The rows, the notices and the two cards wrap. A button's name to a screen
 * reader has no slot on a phone, and the lock screen is the device's own.
 */
const BUDGETS = {
  options: 35,
  lyrics: 40,
  playing: 40,
  reset: 13,
  pinned: 23,
  open: 19,
  examples: 38,
  removeFrom: 43,
  yourRoom: 35,
  remove: 16,
  playAgain: 31,
} as const

export const KARAOKE_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-room',
  EN,
  {
    es: () => import('./karaoke-room.messages.es'),
    de: () => import('./karaoke-room.messages.de'),
    fr: () => import('./karaoke-room.messages.fr'),
    it: () => import('./karaoke-room.messages.it'),
    hr: () => import('./karaoke-room.messages.hr'),
  },
  { budgets: BUDGETS },
)
