// ============================================================
// Mercury Sing in the Karaoke room, the messages: finding a song by singing
// ============================================================
//
// TRANSLATOR NOTE. "Find by singing" in the room's list of songs opens a
// sheet that listens: the singer sings a bit of a song, any part of it, and
// the song that fits is found and plays from where they are. The sheet says
// what it is doing, lists the songs it listens for, then the ones that come
// closest.
//
//   its notes     the notes of a song's melody, worked out from the recorded
//                 singer's voice. A song is found by them, so one without
//                 them cannot be found yet
//   get ready     the app works a song's notes out, so that it can be found
//   the room      the Karaoke room, and the songs in it
//
// Merc is the app's singing companion. Its name, and Mercury Sing, the name
// of the sheet (karaoke-song-card.messages.ts), stay as they are. The app
// writes each placeholder, so it stays as it is: `{percent}` is a percentage
// with its sign ("43%").

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── What the sheet is doing, under its title ──
  starting: 'Getting the microphone ready.',
  listening: 'Sing a bit of any song in the list, any part.',
  // The singer has been silent for a while: it no longer listens, and
  // `listenAgain` is the button that starts it again.
  quiet: 'Stopped listening when the singing stopped.',
  listenAgain: 'Listen again',
  // The device does not let the app use the microphone.
  micDenied: 'Merc needs the microphone to hear you.',
  noSongs: 'There are no songs to listen for yet.',
  // A song is found and about to play where the singer has got to.
  joining: 'Joining you.',

  // ── The songs it listens for ──
  // Over the list, until something comes close, and the line under it.
  listeningFor: 'Listening for',
  fromTheTop: 'A tap plays a song from the top.',

  // ── A song in that list it cannot find yet: a line under its title ──
  // Its notes are being worked out: by how far that has got, then without.
  readying: 'Getting ready to find, {percent}',
  willReady: 'Getting ready to find',
  // The same, once something else is over: the singing, another use of the
  // microphone, the song on the stage.
  readyAfterSinging: 'Gets ready when you stop singing',
  readyAfterMic: 'Gets ready when the microphone is free',
  readyAfterSong: 'Gets ready when the song is paused',
  // The app looks whether it has the song's notes.
  looking: 'Looking for its notes',
  // It has them by now, which this listening does not know yet.
  readyNext: 'Ready to find when you listen again',
  // Why it cannot be found. The song is too long for the app to work its
  // notes out; nobody sings in it; its sound file did not open; and nothing
  // works its notes out until the singer turns them on: "Show notes over the
  // lyrics", in the room's options.
  tooLong: 'Too long to find by singing',
  noSinging: 'No singing found in it to find it by',
  unreadable: 'Could not be read',
  turnNotesOn: 'Turn its notes on once to find it by singing',

  // ── The songs that come closest ──
  // Over the list, and the line under it.
  closest: 'Closest',
  fromWhereYouAre: 'Tap your song, and it plays from where you are.',
  // At the end of each row: what a tap on the song does, a button's word and
  // not the name of what is playing; or a question, on the one that is about
  // to play by itself.
  play: 'Play',
  thisOne: 'This one?',

  // ── A notice ──
  // The song found was removed since the sheet opened.
  songGone: 'That song is not in the room any more.',
} as const

export type KaraokeFindMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot.
 *
 *   listeningFor, closest
 *                 the heading over the songs: 350 px of Inter 600 at 13 px in
 *                 capitals, 1.04 px apart (8.99 px a character)
 *   listenAgain   a button alone: 314.6 px of Inter 600 at 15 px (7.53)
 *   play, thisOne at the end of a song's row: half of the 272 px it shares
 *                 with the song's title, of Inter 400 at 13 px (6.39)
 *
 * The line under the sheet's title, a song's own line and the notes under the
 * two lists wrap.
 */
const BUDGETS = {
  listenAgain: 41,
  listeningFor: 38,
  closest: 38,
  play: 21,
  thisOne: 21,
} as const

export const KARAOKE_FIND = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-find',
  EN,
  {
    es: () => import('./karaoke-find.messages.es'),
    de: () => import('./karaoke-find.messages.de'),
    fr: () => import('./karaoke-find.messages.fr'),
    it: () => import('./karaoke-find.messages.it'),
    hr: () => import('./karaoke-find.messages.hr'),
  },
  { budgets: BUDGETS },
)
