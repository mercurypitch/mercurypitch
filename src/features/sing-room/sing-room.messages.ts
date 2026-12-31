// ============================================================
// The Sing room, the messages: the room, its chips and its sheets
// ============================================================
//
// TRANSLATOR NOTE. The Sing room is a photograph of a room, a recording
// studio unless the singer picks another, with the singer's pitch drawn
// across the middle as a line while they sing. Over it sit a row of chips:
// the key, what the microphone is doing, the melody once one is loaded,
// and the pitch pill. Below sits one button, and a sheet opens from each
// chip.
//
//   the line      the singer's pitch, drawn on screen as it moves; never a
//                 line of text or a queue
//   the pill      the pitch pill: the note being sung and how far off it is
//   a take        one go at singing in the room, from start to stop, as in
//                 a recording studio
//   in tune       on the note; flat is under it, sharp over it
//   cents         a hundredth of a semitone, how far off a note is
//   a melody      a tune from the app's library to sing against
//   the scrims    the dark veils laid over the photograph so the line reads
//   Sing          the room's name, as its tab says it; never the verb
//
// `{note}` is a note's name with its octave ("A3"), never translated, or
// "--" when nothing is heard. `{key}` is a key's note name ("C", "B♭").
// `{cents}` is how far off the note is, a number with its unit as the app
// writes it ("12 cents", "+12 cents"). `{room}` is the name of the room's
// photograph ("Retro Analog Studio"), kept as it is. `{song}` is a
// melody's title, as it is.
//
// "Mercury Pitch" in `primingBody` is the app's name and stays as it is.
//
// The three headings, `restTitle`, `primingTitle` and `deniedTitle`, are
// large. A no-break space (`\u00a0`) before the last word keeps it from
// standing alone on a line, and the second sentence of `restTitle` has no
// other kind.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The room at rest ──
  // Over the photograph before the first run, while the microphone has
  // never been asked for.
  restTitle: 'Hum. The\u00a0line\u00a0is\u00a0you.',
  restBody: 'The microphone stays off until you tap.',
  // The one button under it: to start, and to go on with a melody loaded.
  singNote: 'Sing a note',
  continueMelody: 'Continue',

  // ── Before the microphone is asked for ──
  // One full screen, then the device's own question.
  primingTitle: 'Hear your voice as\u00a0a\u00a0line',
  primingBody:
    'Mercury Pitch listens while you sing and draws your pitch on screen. Only you can hear you.',
  primingContinue: 'Continue',
  // The picture on it, for a screen reader.
  primingArt:
    'Illustration: a dotted gray line wakes into a colored pitch line that rises to the right',

  // ── The microphone refused ──
  deniedTitle: 'The microphone is off, so this is a demo line, not\u00a0yours.',
  deniedBody:
    'Turn on the microphone in Settings and the line becomes yours. Every room still opens without it.',
  // "Settings" is the device's own settings, where the microphone is allowed.
  openSettings: 'Open Settings',
  exploreRooms: 'Explore the rooms',
  // A chip over the demo line.
  demoChip: 'This is what you would see',

  // ── The line, for a screen reader ──
  traceSilent:
    'Silent pitch trace, waiting for your first note. The microphone is off.',
  traceDemo: 'Demo pitch trace, pre-recorded. The microphone is off.',

  // ── The coach mark, once, under the pitch pill ──
  coachTitle: 'Your note',
  coachBody: 'How far off you are, in cents. Tap it for your takes.',

  // ── The chips ──
  // The pitch pill when nothing is heard, shown and spoken.
  noVoice: 'No voice',
  // How far off the note is, spoken: in tune, or `{cents}` under or over.
  pitchWords: select({
    in: 'in tune',
    flat: '{cents} flat',
    sharp: '{cents} sharp',
  }),
  // What a screen reader hears as the note changes: `{words}` is one of
  // `pitchWords`.
  heard: '{note}, {words}',
  // The pill's name: what it shows (`{note}`, `{cents}`), then `heard`,
  // then what a tap does.
  pill: '{note}, {cents}. {heard}. Tap for your takes',
  // The key chip: the key's note name, then its scale. A scale the singer
  // built, or was sent, is `ownScale`, with `{scale}` its own name.
  keyName: select({
    major: '{key} major',
    'natural-minor': '{key} natural minor',
    'harmonic-minor': '{key} harmonic minor',
    'melodic-minor': '{key} melodic minor',
    dorian: '{key} dorian',
    phrygian: '{key} phrygian',
    lydian: '{key} lydian',
    mixolydian: '{key} mixolydian',
    locrian: '{key} locrian',
    'pentatonic-major': '{key} pentatonic major',
    'pentatonic-minor': '{key} pentatonic minor',
    blues: '{key} blues',
    chromatic: '{key} chromatic',
  }),
  ownScale: '{key} {scale}',
  // The key chip's name: `{key}` is the chip's whole text, `keyName`.
  keyChip: 'Key: {key}. Tap to change it',
  // The microphone chip: one word for what the microphone is doing.
  listening: 'Listening',
  paused: 'Paused',
  micOff: 'Mic off',
  // Its name, which says what a tap does.
  micListening: 'Listening. Tap to mute the microphone',
  micOffListen: 'Microphone off. Tap to listen again',
  micOffStart: 'Microphone off. Tap to sing a note',
  // The melody chip's name.
  songChip: 'Melody: {song}. Tap for what to do with it',

  // ── The melody's sheet, from its chip ──
  songSheet: 'The loaded melody',
  // Its heading, and the options' Melody button, with no melody named.
  theMelody: 'The melody',
  pickSong: 'Pick a song',
  playAgain: 'Play again',
  changeSong: 'Change song',
  removeSong: 'Remove',

  // ── The room's sheet, from the room's name at the top ──
  pickerSheet: 'Choose your Sing room',
  pickerTitle: 'Your room',
  pickerCaption:
    'The room is the photograph behind your line. Your choice stays on this device.',
  // Said to a screen reader as a photograph is chosen.
  picked: '{room} selected.',
  // The slider that thins the scrims: its tip, its label, and its name.
  glassTip: 'How much of the room shows through the line',
  glass: 'Room visibility',
  // The slider's four stops, from the most veiled to the least.
  glassStop: select({
    focused: 'Focused',
    soft: 'Soft',
    clear: 'Clear',
    open: 'Open',
  }),
  // The slider's value to a screen reader: `{stop}` is one of `glassStop`.
  glassValue: '{stop} · {percent}% room visibility',
  glassNote:
    'Thins the scrims over the photograph. The line you are singing stays as bright as it was.',
} as const

export type SingRoomMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build at 390 by 844: a slot's width over the wider of an
 * English and a Spanish sample's average advance in its font.
 *
 *   the capsule     314 px of Inter 600 at 17 px (8.45 px a character), the
 *                   capsule's 358 less its padding: Sing a note and
 *                   Continue at rest, Continue before the microphone is
 *                   asked for, Open Settings when it was refused, and the
 *                   melody's sheet's three buttons
 *   the link        Explore the rooms, 342 px of Inter 500 at 15 px (7.47)
 *   the demo chip   334 px of Inter 500 at 13 px (6.48)
 *   row 1           Inter 500 at 13 px (6.48). The key chip and the
 *                   microphone's chip never shrink, and the melody's chip
 *                   takes a line of its own when they leave it less than
 *                   its floor, so the two share the row's 358 px: the key
 *                   has 197.5 px beside "Listening" (a 104.5 px chip), less
 *                   an 8 px gap and its own padding and icon (48 px); the
 *                   microphone's word has 129.4 px beside the widest
 *                   English key, "C♯ pentatonic minor" (a 172.6 px chip)
 *   No voice        272.8 px of Inter 500 at 13 px: the row less the pitch
 *                   pill's padding and its note and mark
 *   the coach mark  204 px inside its 230 px cap: a line of Inter 600 at
 *                   12 px (6.03) for its title, and for its body two lines
 *                   of Inter 400 at 13 px (6.42), where the English already
 *                   takes two
 *   headings        358 px of Inter 600 at 20 px (9.85): the melody's sheet
 *                   with no melody named, and the room's sheet
 *   Pick a song     the options' Melody row: 260.4 px of Inter 500 at 14 px
 *                   (6.97) beside the row's label, less the button's padding
 *   the glass       its label, 328 px of Inter 500 at 12 px (5.98) over the
 *                   slider; a stop, the 7ch box at the slider's end, 58.7 px
 *                   of Inter 500 at 13 px (6.48)
 *
 * `{key}` and `{scale}` are counted as written: a key's name ("C♯") is
 * shorter than `{key}`.
 */
const BUDGETS = {
  singNote: 37,
  continueMelody: 37,
  primingContinue: 37,
  openSettings: 37,
  exploreRooms: 45,
  demoChip: 51,
  coachTitle: 33,
  coachBody: 63,
  noVoice: 42,
  keyName: 30,
  ownScale: 30,
  listening: 19,
  paused: 19,
  micOff: 19,
  theMelody: 36,
  pickSong: 37,
  playAgain: 37,
  changeSong: 37,
  removeSong: 37,
  pickerTitle: 36,
  glass: 54,
  glassStop: 9,
} as const

export const SING_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:sing-room',
  EN,
  {
    es: () => import('./sing-room.messages.es'),
    de: () => import('./sing-room.messages.de'),
    fr: () => import('./sing-room.messages.fr'),
    it: () => import('./sing-room.messages.it'),
    hr: () => import('./sing-room.messages.hr'),
  },
  { budgets: BUDGETS },
)
