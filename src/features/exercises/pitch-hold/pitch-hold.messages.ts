// ============================================================
// Pitch Hold, the messages
// ============================================================
//
// TRANSLATOR NOTE. Pitch Hold is a drill of the website's Exercises page. The
// singer holds one note, and has to stay inside the zone, a band around it
// that gets narrower while the run goes on. Its name comes from
// src/stores/exercise-titles.messages.ts.
//
// A check of the voice may ask for it too, as a GUIDED drill: three short
// holds of one note, without a score and with a zone that keeps its width.
// Say what belongs to that as a teacher does who looks after a voice. It is no
// medical advice. The panel over it is in exercise-shell.messages.ts.
//
//   hold    one time that the note is held
//   {cents} a number of cents, hundredths of a semitone, with its sign: "38¢"
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Keep your pitch locked inside the target zone as it shrinks over time.',
  // Merc's line while he plays the note once.
  example: 'Listen: {note}. That is the note to stay on.',

  // ── The guided drill ──
  // Its brief, and the buttons that start a hold and end it. The singer stops
  // whenever something feels wrong.
  guidedBrief: 'Meet {note} gently, then keep it centered for each short hold.',
  guidedStart: 'Begin first hold',
  guidedStop: 'Stop now',

  // ── Three seconds before a hold ──
  // A small line, the count of 3, 2, 1 in large figures with a word for each
  // of them, and a small line again. While the microphone opens there is no
  // count yet, and two lines say so.
  before: 'Before the hold',
  opening: 'Preparing microphone',
  openingNote: 'The count begins when your microphone is ready.',
  breathe: 'Take a slow breath',
  find: 'Find {note}',
  ready: 'Ready to hold',
  recording: 'Recording starts after the count.',

  // ── A run ──
  // One line over the picture, with the note before it and the clock after it.
  zone: 'Zone: ±{cents}',
  // Two readouts side by side, each a small label over a figure: how much of
  // the run was inside the zone, in percent, and how wide the zone is now.
  inZone: 'In Zone',
  zoneSize: 'Zone Size',

  // ── After a run ──
  // One line under the score: the first readout again, and how long the run
  // lasted, in seconds.
  summary: 'In Zone: {inZone}% · Survived: {seconds}s',
} as const

export type PitchHoldMessages = typeof EN

export const PITCH_HOLD = /* @__PURE__ */ defineCopy('i18n:pitch-hold', EN)
