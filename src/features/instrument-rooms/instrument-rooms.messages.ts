// ============================================================
// The Piano and Guitar rooms of the phone app, the messages
// ============================================================
//
// TRANSLATOR NOTE. In these two rooms a player opens a song, sees its notes
// come towards them and plays along on an instrument of their own. Notes fall
// onto a row of piano keys, or run down the six strings of a guitar neck.
// Afterwards the room says how many of the notes it asked for were played.
//
//   the door         the room before a song is on: its picture, a sentence,
//                    one button
//   a part           one instrument of the song: "Rhythm Guitar", "Left hand"
//   a tab            guitar music written as strings and frets
//   the bar          a measure of music, never a place to drink
//   landed           a note that was played, the right one and in time. Not
//                    points, and not a grade
//   underneath       a part that sounds while the player plays another
//   a run            the song played once, from a start to a stop
//
// Guitar Pro and MIDI are names of file formats and stay as they are. The app
// writes each placeholder: `{song}` and `{part}` are names out of the
// player's file, `{file}` the file's own name, `{bar}` a number.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The door ──
  // Under the room's name, which is its picture's: the instrument.
  piano: 'Piano',
  guitar: 'Guitar',
  pianoPromise:
    'Open a song and play it as the notes come down. One hand or both.',
  guitarPromise:
    'Open a tab and play it bar by bar. The room listens and marks what landed.',
  // Two lines on what the room takes in and what it sends away.
  // The second where the phone can take a keyboard on a cable.
  pianoReads: select({
    keys: 'Reads: the keys here, or your piano through the microphone.',
    cable:
      'Reads: the keys here, your own on a cable, or your piano through the microphone.',
  }),
  guitarReads: 'Reads: your guitar, through the microphone.',
  sends: select({
    phone: 'Sends: nothing. The file stays on the phone.',
    iPad: 'Sends: nothing. The file stays on the iPad.',
    tablet: 'Sends: nothing. The file stays on the tablet.',
  }),
  pickSong: 'Pick a song',
  // The way back into a song that was left in the middle.
  carryOnWith: 'Carry on with {song}, bar {bar}',

  // ── The songs: a sheet with three groups ──
  songs: 'Songs',
  carryOn: 'Carry on',
  inTheRoom: 'In the room',
  yourFiles: 'Your files',
  openFile: 'Open a file',
  guitarFiles: 'A Guitar Pro file',
  pianoFiles: 'A MIDI or Guitar Pro file',
  // Under a song: where it was left, how long it is, what a file holds.
  leftAt: '{part}, bar {bar} of {bars}',
  bars: plural({ one: '{n} bar', other: '{n} bars' }),
  partsAdded: plural({
    one: '{n} part, added {date}',
    other: '{n} parts, added {date}',
  }),
  // The dots beside a song of the player's own, to a screen reader, and what
  // they offer.
  moreFor: 'More for {song}',
  remove: 'Remove from the room',

  // ── Reading a file: a card over the room ──
  reading: 'Reading {file}',
  found: '{parts}, {bars}',
  parts: plural({ one: '{n} part', other: '{n} parts' }),
  // A file that did not open. Its name is in the heading; then what is wrong
  // with it, then what the room does open.
  stayedShut: '{file} stayed shut',
  whatItIs: select({
    midi: 'It is a MIDI file, which names no strings or frets.',
    musicxml: 'It is a MusicXML file.',
    other: 'It is not a kind of song this room reads.',
    'no-notes': 'It has no notes in it.',
    'no-strings': 'None of its parts is written on strings.',
    damaged: 'It broke off partway. The file may be damaged.',
    'too-slow': 'It took too long to read.',
    'too-big': 'It is larger than any song this room knows.',
  }),
  guitarOpens:
    'This room opens Guitar Pro files (.gp, .gp3, .gp4, .gp5 and .gpx).',
  pianoOpens:
    'This room opens MIDI files (.mid) and Guitar Pro files (.gp, .gp3, .gp4, .gp5 and .gpx).',
  cancel: 'Cancel',
  pickAnother: 'Pick another',
  // A notice: the song plays, but the phone is full.
  notKept: 'No space left to keep {song}. It plays now and is gone afterwards.',

  // ── Which part, which hands: a sheet before a song ──
  whichPart: 'Which part of {song}?',
  // Under a part: its strings, low to high ("E A D G B E"), and its notes.
  partLine: '{tuning}, {notes}',
  partCapo: '{tuning}, capo {fret}, {notes}',
  notes: plural({ one: '{n} note', other: '{n} notes' }),
  // Over the other parts, each with a switch, and a switch to a screen
  // reader.
  underneath: 'Plays underneath',
  hearPart: 'Hear {part}',
  // The button that starts the song, and what it says to a screen reader.
  play: 'Play',
  playPart: 'Play {part}',
  whichHands: 'Which hands?',
  // The hands on a track of three, beside the octave's steps.
  left: 'Left',
  both: 'Both',
  right: 'Right',
  leftHand: 'Left hand',
  bothHands: 'Both hands',
  rightHand: 'Right hand',
  // Parts of the room's own song, beside "Guitar" above.
  bass: 'Bass',
  drums: 'Drums',
  // Under a hand: the part of the file it was taken from, and its notes.
  handLine: '{part}, {notes}',

  // ── The stage ──
  barOf: 'Bar {bar} of {bars}',
  landed: plural({ other: '{n} landed' }),
  // The song's name in the header, with the part beside it.
  songAndPart: '{song} · {part}',
  // That button to a screen reader: `{songAndPart}` is what it shows.
  chipToSongs: '{songAndPart}. Tap to choose another song',
  options: 'Room options',
  pause: 'Pause',
  stop: 'Stop and see the run',
  // The button that steps the speed: 1, three quarters, half.
  speed: select({
    '1': 'Speed, as written',
    '0.75': 'Speed, three quarters',
    '0.5': 'Speed, half',
  }),
  noteNames: 'Note names',
  octaveDown: 'An octave down',
  octaveUp: 'An octave up',
  // The keys on the screen, first and last: "C4 to C5".
  keyRange: '{from} to {to}',
  keys: 'Piano keys',
  noSound: 'No sound came out. Press play again.',
  // The microphone's button: on, a tap stops it; off, a tap starts it.
  stopListening: 'Stop listening',
  listen: 'Listen to me play',
  // Beside the count, while the room listens and the sound comes out of the
  // phone: what is still heard of the other parts.
  speaker: select({
    drums: 'Speaker: drums only',
    none: 'Speaker: off',
  }),
  // The microphone was refused, or another app has it. After either comes
  // what still works, then `settings`, a button to the phone's own settings.
  notListening: 'Not listening.',
  micBusy: 'The microphone is in use elsewhere.',
  guitarStill: 'The song plays and nothing is marked.',
  // The keys on the phone's own screen, over this line whichever way it is
  // held: a note played there is still marked.
  pianoStill: 'The keys on the screen still mark.',
  settings: 'Settings',
  // It cannot tell notes apart that are held over each other: with both
  // hands on, or in one part that does the same.
  followsOnly: select({
    hands: 'The microphone follows one hand at a time.',
    part: 'Too many notes overlap here for the microphone to follow.',
  }),

  // ── Paused: a plate over the stage ──
  pausedAt: 'Paused at bar {bar}',
  backTo: 'Back to bar {bar}',
  playFrom: 'Play from {bar}',
  fromTheTop: 'Start again from the top',

  // ── After a run ──
  // The whole count, large. Then what it is a count of, and how fast.
  ofAsked: '{landed} of {asked}',
  notesLanded: select({
    '1': 'notes landed',
    '0.75': 'notes landed, at three quarter speed',
    '0.5': 'notes landed, at half speed',
  }),
  // Against the last run like it. `{by}` carries its sign: "+14".
  since: '{by} on your run of {date}',
  sameAs: 'The same as your run of {date}',
  // Where that run was at another speed.
  sinceAt: select({
    '1': '{by} on your run of {date}, at full speed',
    '0.75': '{by} on your run of {date}, at three quarter speed',
    '0.5': '{by} on your run of {date}, at half speed',
  }),
  // A button that starts at the bar with the most notes gone.
  caught: 'Bar {bar} caught you',
  caughtCount: '{landed} of {asked} notes',
  cleanest: 'Cleanest, bars {from} to {to}',
  allOf: 'all {n}',
  playBar: 'Play bar {bar}',
  playAgain: 'Play it all again',
  addHand: select({
    left: 'Add the left hand',
    right: 'Add the right hand',
  }),
  // A run nothing marked.
  nothingMarked: 'Nothing was marked',
  pianoUnmarked: select({
    heard: 'No key was pressed, and no note reached the microphone.',
    shut: 'No key was pressed, here or on a keyboard.',
  }),
  guitarUnmarked: select({
    heard: 'No note reached the microphone.',
    shut: 'The room was not listening.',
  }),

  // ── The options: a sheet behind the gear ──
  practice: 'Practice',
  songSpeed: 'Speed',
  hearMine: 'Hear my part',
  // Under it, where the switch does nothing: the room listens and would hear
  // the phone's own playing.
  onlyInEars: 'In headphones, while the room listens',
  hands: 'Hands',
  part: 'Part',
  change: 'Change',
  // A piano or keyboard joined to the phone by a cable, and the button that
  // looks for one. Once found, its name stands in the button's place.
  cable: 'Keyboard on a cable',
  connect: 'Connect',
  // The room's pictures: the sheet its name opens.
  pickerSheet: 'Choose the room',
  yourRoom: 'Your room',
  pickerCaption: 'The room is the picture behind your songs.',
  picked: '{room} selected.',
} as const

export type InstrumentRoomsMessages = typeof EN

/**
 * Characters each of these may have, measured on a phone 360 px wide.
 *
 *   left, both, right   a third of 174 px each, beside the octave's steps.
 *                       Italian's "Sinistra", of 8, is 47.5 px: the three
 *                       take 187, and the row still ends inside its margin
 *   speaker             a second line under the bar, clear of the neck, on a
 *                       phone held sideways
 *   pausedAt            the plate's one line
 *   playFrom, playBar   a button beside another
 */
const BUDGETS = {
  left: 8,
  both: 6,
  right: 6,
  speaker: 28,
  pausedAt: 26,
  playFrom: 22,
  playBar: 22,
} as const

export const ROOMS = /* @__PURE__ */ defineCopy(
  'i18n:instrument-rooms',
  EN,
  {
    es: () => import('./instrument-rooms.messages.es'),
    de: () => import('./instrument-rooms.messages.de'),
    fr: () => import('./instrument-rooms.messages.fr'),
    it: () => import('./instrument-rooms.messages.it'),
    hr: () => import('./instrument-rooms.messages.hr'),
  },
  { budgets: BUDGETS },
)
