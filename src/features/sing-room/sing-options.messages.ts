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

export const SING_OPTIONS = /* @__PURE__ */ defineCopy('i18n:sing-options', EN)
