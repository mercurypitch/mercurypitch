// ============================================================
// The Karaoke room's stage, the messages: the song, the controls, the notices
// ============================================================
//
// TRANSLATOR NOTE. In the Karaoke room a song plays without its singer, and
// whoever holds the phone sings it: the lyrics fill the screen and follow
// the song, with the controls under them. These are the stage's own words,
// from the card over a song that is still loading to the notices the room
// raises while one plays.
//
//   the vocals          the recorded singer's voice in the song. The pill at
//                       the side takes them away or brings them back
//   guide vocals        the same voice, left in quietly to sing along with
//   the backing track   the song without that voice; "the music" too
//   the ribbon          the strip over the lyrics where a line drawn from
//                       the microphone rides over the notes of the melody
//   synced lyrics       lyrics that carry their times, so each line lights
//                       up as it is sung
//   the key             what the song is played in, moved up or down to suit
//                       the singer's voice: never a key on a keyboard
//   stems               a song taken apart into its voice and its
//                       instruments, one sound file for each
//
// LRCLIB is the name of a website that keeps lyrics; it, iOS, iPadOS,
// Android System WebView and Google Play stay as they are. "Settings,
// General, Software Update" is a path through the iPhone's own settings:
// write each word as the iPhone shows it in your language.
//
// The app writes each placeholder, so it stays as it is. `{title}` is a
// song's title, `{loaded}` and `{total}` are file sizes ("3.2 MB"),
// `{percent}` a percentage with its sign ("43%") and `{n}` a whole number.
// `{system}` is "iOS" or "iPadOS", and `{reason}` what went wrong, in
// English.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The song on its way ──
  // The card over the stage while a song loads: its headline while the song
  // comes, then while it is made ready to play.
  curtain: 'Raising the curtain…',
  almostReady: 'Almost ready…',
  // Under the bar on that card, and what a screen reader hears of the bar:
  // what the app is doing. `downloaded` stands there while the song comes.
  reaching: 'Reaching the song library',
  downloading: 'Downloading',
  downloaded: '{loaded} of {total}',
  decoding: 'Decoding audio',
  // The bar's name to a screen reader.
  loadingSong: 'Loading the song',

  // ── A song that cannot play ──
  // The card's two buttons, under the reason. The studio's Sing view has the
  // first one too: on its card, beside Cancel, and under the songs it found.
  tryAgain: 'Try again',
  chooseSong: 'Choose another song',
  // The reasons. The song's sound files did not come; also a notice.
  stemsLost:
    'Stems could not be loaded. The audio may no longer be on this device.',
  // Something else went wrong and did not say what.
  loadFailed: 'Failed to load stems',
  // The notice over the card, with what went wrong.
  loadFailedWhy: 'Stem loading failed: {reason}',
  // The song needs more memory than the device in hand has. One of the
  // three lines after it says what would help.
  tooBig: select({
    phone: 'This song is too big for this phone to play in one piece.',
    iPad: 'This song is too big for this iPad to play in one piece.',
    tablet: 'This song is too big for this tablet to play in one piece.',
  }),
  updateSystem:
    '{system} 26 or later streams it: update {system} in Settings, General, Software Update. Or choose another song.',
  updateWebView:
    'An updated Android System WebView streams it: update it in Google Play. Or choose another song.',
  chooseOther: 'Choose another song.',

  // ── The song's line, at the top ──
  // Its title when the song has none, and the name of one Mercury Sing finds
  // that has none.
  untitled: 'Your song',
  // The whole line, to a screen reader: what a tap does.
  openSongs: '{title}. Open the songs',

  // ── The lyrics ──
  findingLyrics: 'Finding the lyrics…',
  // The finder where a song has none: a heading, the line under it, a
  // search, and between the search and the ways to add your own, `orAdd`.
  noLyrics: 'No synced lyrics yet',
  noLyricsHint: 'Find them on LRCLIB, or add your own.',
  orAdd: 'or add your own',
  // A notice: lyrics that had no times got them from the melody.
  linesTimed: 'Lines timed to the singing',

  // ── The ribbon ──
  ribbon: 'Live pitch: green means you are on the note',
  // While the app works the melody out of the recorded voice; also under
  // the notes' switch in the room's options.
  findingNotes: 'Reading the vocal to find the notes: {percent}',
  // A notice: it cannot, on the device in hand.
  tooLong: select({
    phone:
      'This song is too long for this phone to find its notes. The music and the lyrics still play.',
    iPad: 'This song is too long for this iPad to find its notes. The music and the lyrics still play.',
    tablet:
      'This song is too long for this tablet to find its notes. The music and the lyrics still play.',
  }),

  // ── The controls ──
  // The pill at the side: its name to a screen reader, then its tip while
  // the vocals are out, and while they play.
  vocals: 'Toggle guide vocals (drag to set their level)',
  vocalsBack: 'Bring the vocals back',
  vocalsOut: 'Mute the vocals and sing it',
  // The microphone button: its name, then its tip while it is on, and off.
  mic: 'Toggle your microphone',
  micOn: 'Mic is live: the ribbon follows your pitch. Tap to turn it off.',
  micOff: 'Sing with the mic and watch your pitch ride the notes',
  // The music button beside it: its name, its level as a screen reader
  // hears it, and its tip, which names the device in hand.
  musicLevel: 'Music level',
  musicPercent: plural({ other: '{n} percent' }),
  musicTip: select({
    phone:
      'Music level: drag to turn the backing track back up if your phone quietened it',
    iPad: 'Music level: drag to turn the backing track back up if your iPad quietened it',
    tablet:
      'Music level: drag to turn the backing track back up if your tablet quietened it',
  }),
  // The transport, left to right. The first button's name, then its tip.
  toStart: 'Back to the start of the song',
  toStartTip: 'Back to start (press again to go to the previous song)',
  play: 'Play',
  pause: 'Pause',
  nextSong: 'Next song',

  // ── Notices ──
  // The first time the microphone goes on: the device turns every other
  // sound down while it listens.
  micQuietens: select({
    phone:
      "Your phone's noise cancelling turns the backing track down while the mic is on. The music button next to the mic turns it back up.",
    iPad: "Your iPad's noise cancelling turns the backing track down while the mic is on. The music button next to the mic turns it back up.",
    tablet:
      "Your tablet's noise cancelling turns the backing track down while the mic is on. The music button next to the mic turns it back up.",
  }),
  micUnavailable: 'Microphone unavailable',
  micLost: 'Microphone was disconnected.',
  musicStopped: 'The music stopped playing. Press play to carry on.',
  keyUnavailable:
    'Changing the key is not available right now, so the song plays in its original key.',
} as const

export type KaraokeStageMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font.
 *
 *   curtain, almostReady
 *                 the card's headline on one line: 320 px of Inter 600 at
 *                 16 px (8.04 px a character)
 *   reaching, downloading, downloaded, decoding
 *                 the line under the bar: 320 px of Inter 500 at 13.12 px
 *                 (6.53)
 *   tryAgain, chooseSong
 *                 the card's two buttons side by side: 237.6 px of Inter 600
 *                 at 13.76 px (6.91) for the two, 34 characters. In a longer
 *                 pair the second goes under the first. tryAgain stands on
 *                 the Sing view's card too, beside Cancel's 10: 149 px of
 *                 Inter 400 at 14 px (6.91) for the two
 *   untitled      the song's title, cut short with "…" after 328.5 px of
 *                 Inter 700 at 16 px (8.1)
 *   noLyrics      the finder's heading on one line: 318 px of Inter 600 at
 *                 16.8 px (8.43)
 *   orAdd         between two rules, 24 px of each left: 250.8 px of Inter
 *                 400 at 12 px in capitals, 0.96 px apart (8.26)
 *   findingNotes  one line over the lyrics: 342 px of Inter 400 at 10.88 px
 *                 (5.59); and under the notes' switch in the room's options,
 *                 294 px at 12 px (5.93), the smaller of the two. `{percent}`
 *                 draws 4 characters at the most ("100%"), so the budget
 *                 gives 5 back
 *
 * The song's lines and the notices wrap. A button's name to a screen reader
 * and a tip have no slot on a phone.
 */
const BUDGETS = {
  curtain: 39,
  almostReady: 39,
  reaching: 49,
  downloading: 49,
  downloaded: 49,
  decoding: 49,
  tryAgain: 11,
  chooseSong: 21,
  untitled: 40,
  noLyrics: 37,
  orAdd: 30,
  findingNotes: 54,
} as const

export const KARAOKE_STAGE = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-stage',
  EN,
  {
    es: () => import('./karaoke-stage.messages.es'),
    de: () => import('./karaoke-stage.messages.de'),
    fr: () => import('./karaoke-stage.messages.fr'),
    it: () => import('./karaoke-stage.messages.it'),
    hr: () => import('./karaoke-stage.messages.hr'),
  },
  { budgets: BUDGETS },
)
