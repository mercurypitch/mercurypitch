// ============================================================
// The Sing room's options, the messages: the one sheet of settings
// ============================================================
//
// TRANSLATOR NOTE. The sheet that opens from the gear over the Sing room.
// It gathers the app's practice settings under short headings: the key, the
// melody and its tempo, what the singer hears, the microphone, a practice
// session when one is running, the per-note results, and a way on to every
// setting. Each row is a label on the left with its control on the right,
// so a label is short.
//
//   a melody      a tune from the app's library to sing against
//   the target    the line of notes a melody draws for the singer to follow
//     line
//   precount      the clicks counted in before a melody starts
//   a session     a practice session: a list of melodies and exercises the
//                 app plays one after another
//
// `{bpm}` is a tempo in beats per minute and `{volume}` a percentage, each a
// number. "BPM" and "bpm" are the unit as the English writes it; write the
// unit your language uses.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The sheet's name, for a screen reader.
  sheet: 'Practice options',

  // ── Key ──
  // The section's heading, then its first row.
  keySection: 'Key',
  key: 'Key',
  scale: 'Scale',
  // The four scales the row offers.
  major: 'Major',
  naturalMinor: 'Minor (Natural)',
  harmonicMinor: 'Harmonic Minor',
  melodicMinor: 'Melodic Minor',
  // The octave the melody is sung in, with a button each side: their names.
  octave: 'Octave',
  octaveDown: 'Octave down',
  octaveUp: 'Octave up',

  // ── Setup ──
  setup: 'Setup',
  // The row whose button names the melody, or says to pick one.
  melody: 'Melody',
  tempo: 'Tempo {bpm} BPM',
  // How fast the melody plays: its options are 0.5×, 1×, 2× and the like.
  speed: 'Speed',
  precount: 'Precount',

  // ── What you hear ──
  whatYouHear: 'What you hear',
  melodyVolume: 'Melody volume {volume}%',
  // The metronome's row, then its switch's name.
  metronomeRow: 'Metronome ({bpm} bpm)',
  metronome: 'Metronome',

  // ── Mic ──
  mic: 'Mic',
  // A switch: whether the microphone starts listening as the room opens.
  // The row's label, then the switch's name.
  micOnArrivalRow: 'Microphone: on when the room opens',
  micOnArrival: 'Microphone on when the room opens',
  // A button that listens to the room for a moment and sets how much sound
  // the microphone needs to hear a note.
  autoCalibrate: 'Auto-calibrate sensitivity',
  run: 'Run',

  // ── Session ──
  // Only while a practice session runs.
  session: 'Session',
  // The row names what the session is playing; this is the row when it has
  // no name.
  sessionUnnamed: 'Session',
  // Its two buttons: on to the next item, or stop the session.
  skip: 'Skip',
  end: 'End',

  // ── Per-note results ──
  perNote: 'Per-note results',
  // A switch, its row's label and its name: each note of the target line
  // lights up by how well it was sung.
  showAccuracy: 'Show accuracy on the target line',

  // ── Exercises ──
  exercises: 'Exercises',
  allExercises: 'All exercises',

  // ── More ──
  more: 'More',
  allSettings: 'All settings',
  // The button on the All exercises and All settings rows.
  open: 'Open',
} as const

export type SingOptionsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build at 390 by 844: a slot's width over the wider of an
 * English and a Spanish sample's average advance in its font. A row is
 * 350 px: its label, a 12 px gap, and its control as drawn.
 *
 *   headings        350 px of Inter 600 at 11.2 px in capitals, 0.14 em
 *                   apart (8.41 px a character)
 *   row labels      Inter 400 at 14.72 px (7.27), beside the control as
 *                   drawn: Key 281 px beside its select, Scale 204 px beside
 *                   "Harmonic Minor", Octave 206 px beside its stepper,
 *                   Melody 235.1 px beside "Pick a song", Tempo and Melody
 *                   volume 198 px beside a 140 px slider (German's
 *                   "Melodielautstärke 100 %" is 171 px), Speed 262 px,
 *                   Precount 302 px, a switch's row 294 px, Auto-calibrate
 *                   286.1 px beside Run, All exercises and All settings
 *                   276 px beside Open, and the session's row 223.4 px
 *                   beside Skip and End
 *   the scales      a select is 170 px at most: 128 px of Inter 500 at 12 px
 *                   (5.98), less its padding and arrow
 *   buttons         Inter 500 at 14 px (6.97), beside the row's English
 *                   label, less a button's padding: Run 138.7 px, Open
 *                   224.6 px on the All exercises row (235.5 px on All
 *                   settings), Skip and End 111.7 px each, half the room
 *                   "Session" leaves them
 *
 * `{bpm}` and `{volume}` are counted as written, longer than any number
 * they stand for.
 */
const BUDGETS = {
  keySection: 41,
  key: 38,
  scale: 28,
  major: 21,
  naturalMinor: 21,
  harmonicMinor: 21,
  melodicMinor: 21,
  octave: 28,
  setup: 41,
  melody: 32,
  tempo: 27,
  speed: 36,
  precount: 41,
  whatYouHear: 41,
  melodyVolume: 28,
  metronomeRow: 40,
  mic: 41,
  micOnArrivalRow: 40,
  autoCalibrate: 39,
  run: 19,
  session: 41,
  sessionUnnamed: 30,
  skip: 16,
  end: 16,
  perNote: 41,
  showAccuracy: 40,
  exercises: 41,
  allExercises: 37,
  more: 41,
  allSettings: 37,
  open: 32,
} as const

export const SING_OPTIONS = /* @__PURE__ */ defineCopy(
  'i18n:sing-options',
  EN,
  {
    es: () => import('./sing-options.messages.es'),
    de: () => import('./sing-options.messages.de'),
    fr: () => import('./sing-options.messages.fr'),
    it: () => import('./sing-options.messages.it'),
    hr: () => import('./sing-options.messages.hr'),
  },
  { budgets: BUDGETS },
)
