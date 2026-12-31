// ============================================================
// The Guitar room's 3D view, the messages
// ============================================================
//
// TRANSLATOR NOTE. The 3D view shows a song for guitar in depth: the notes
// come from far away along the six strings and land on the neck at the
// front, where the player plays them. A bar floats over it with the song's
// transport and a row of small buttons, a dial in a corner turns the view,
// and a finished run ends on a card with its score.
//
//   a tab            a song written down for guitar, by string and fret
//   the neck         the long part of a guitar, under its strings
//   the play line    where a note stands when it is time to play it
//   the camera       where the player looks from, moved by dragging
//   a loop           a stretch of the song played over and over, from A to
//                    B. The letters are kept as they are
//   a combo          notes hit one after another without a miss
//   st               semitones, shortened
//
// The website's Guitar Night draws the view too, without the bar, the dial
// and the card. A note's name ("E4") is written as it is in every language.
// Play, Pause, BPM and the zoom's two buttons are the bar's of the other
// views (instrument-bar.messages.ts), and "Complete" on the card is
// run-score.messages.ts's.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── What a screen reader says of the view ──
  // Its name, then what kind of thing it is, said after the name, then the
  // keys that move it. "R", "zero" and "Home" are keys: Home by the name the
  // language's keyboards give it.
  viewName: '3D performance view controls',
  viewKind: 'interactive performance view',
  viewKeys:
    'Use the arrow keys to orbit the view, Shift plus the arrow keys to pan, plus or minus to zoom, and R, zero, or Home to reset it.',
  // The picture itself: its name, and what it shows.
  canvasName: 'Interactive guitar tab fretboard',
  canvasText:
    'An interactive guitar fretboard with notes approaching the play line.',

  // ── The dial in the corner, all of it names and tips ──
  // What dragging the dial does now: it turns the view, or moves it sideways
  // while the button with four arrows is on.
  drag: select({ rotate: 'Drag to rotate', pan: 'Drag to pan' }),
  // One of the dial's three balls, "X", "Y" or "Z": look along that axis.
  alongAxis: 'View along the {axis} axis',
  // The button with four arrows, and the one that puts the view back.
  pan: 'Pan (drag the dial to move)',
  resetView: 'Reset view',

  // ── The bar: what it says of the song ──
  // The tip of the bar's grip: a drag moves the bar, a click puts it at the
  // other edge of the view.
  moveBarHow: 'Drag to move (top/bottom) · click to flip',
  // A tab whose file gave it no name.
  untitled: 'Untitled tab',
  // Labels in small capitals, each before its value: the bar and the beat
  // the song is at ("3.2"), how far it is moved up or down (in semitones),
  // the points, the combo ("4×"), and the note the player plays now.
  bar: 'Bar',
  shift: 'Shift',
  score: 'Score',
  combo: 'Combo',
  you: 'You',
  // A number of semitones, with its sign after "Shift" ("+2 st") and with a
  // decimal beside a bent string ("1.5 st").
  semitones: plural({ other: '{n} st' }),

  // ── The bar: its numbers, each a label in small capitals with buttons ──
  speed: 'Speed',
  // Moves the whole song up or down, a semitone at a time.
  transpose: 'Transpose',
  // The buttons beside a number, by their names and tips: one less, one
  // more, and for `transpose` twelve semitones at once.
  down: 'Down',
  up: 'Up',
  octaveDown: 'Octave down',
  octaveUp: 'Octave up',

  // ── The bar: its switches, a symbol and one short word each ──
  // The names of the notes on them, in place of the frets.
  names: 'Names',
  // The neck drawn at the front of the view.
  neck: 'Neck',
  // The dial in the corner, with its three axes.
  axes: 'Axes',
  // The panel below, with the loop.
  loop: 'Loop',
  // The microphone, and a keyboard or a guitar that sends MIDI.
  mic: 'Mic',
  midi: 'MIDI',
  // The monitor below, which shows what the microphone or MIDI hears.
  signal: 'Signal',

  // ── The panel of the loop ──
  // Beside A and B, each a beat of the song: put it where the song is now.
  toPlayhead: 'Set to playhead',
  // A switch: each time through the loop is faster than the one before. Then
  // the two numbers it goes by: the speed it starts from, and how much it
  // gains each time.
  ramp: 'Ramp',
  from: 'From',
  step: 'Step',
  startLoop: 'Start loop',
  exitLoop: 'Exit loop',

  // ── The card with the score of a finished run ──
  // The card's name, for a screen reader.
  runName: 'Session score',
  // The grade, by the share of the score over it ("92%"): from 90 in 100,
  // from 80, from 65, from 50, and under it. "Pitch perfect!" is a play on
  // words: every note in tune.
  grade: select({
    perfect: 'Pitch perfect!',
    excellent: 'Excellent!',
    good: 'Good!',
    okay: 'Okay!',
    practice: 'Keep practicing!',
  }),
  // `{n}` counts the notes the song asked for, and `{combo}` is the longest
  // combo of the run.
  facts: plural({
    one: '{n} note · {combo}× combo',
    other: '{n} notes · {combo}× combo',
  }),
  // Its two buttons: the song again from the start, and the card away.
  playAgain: 'Play again',
  dismiss: 'Dismiss',

  // ── The monitor of the input ──
  // Its name for a screen reader, then its heading, in small capitals, with
  // where the notes come from beside it: the microphone, a MIDI instrument,
  // or the computer's keyboard, which stands there while neither is on.
  monitorName: 'Input signal monitor',
  monitor: 'Input monitor',
  inputMode: select({ keyboard: 'keyboard', mic: 'mic', midi: 'midi' }),
  // Its lines, a label and a value each, under `you` with the note it hears:
  // the note that is due, whether the two are the same, and how well the
  // last note was timed, from the best down.
  target: 'Target',
  match: 'Match',
  matches: select({ yes: 'yes', no: 'no' }),
  last: 'Last',
  timing: select({
    perfect: 'perfect',
    great: 'great',
    good: 'good',
    miss: 'miss',
  }),

  // ── Beside a note on the canvas: how far its string is bent ──
  // A bend is written as guitar tablature writes it, very small: "¼" and "½"
  // by code, a whole tone as `fullBend`, and more as `semitones` above.
  fullBend: 'full',
  // `{amount}` is one of those: a string bent before it is struck, let back
  // down, or held where it is.
  bend: select({
    pre: 'pre {amount}',
    release: 'rel {amount}',
    hold: 'hold {amount}',
  }),
} as const

export type Guitar3DMessages = typeof EN

/**
 * The longest text each slot holds, measured in a store-contents build at 390
 * by 844: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. What is not listed is a name or a tip.
 *
 *   the status    beside the bar, 190 px on a phone. `untitled` is Inter 650
 *                 at 12 px (6.05 px a character), cut off at its end. The
 *                 stats under it are labels of Inter 700 at 8.5 px in
 *                 capitals, 0.6 px between letters (5.8), with 12 px between
 *                 two stats: "BAR 3.2 BPM 120 SHIFT +2 st", and "SCORE 0
 *                 COMBO 12x YOU E4" while the song plays. The English has
 *                 three to a row. One without room goes to a row of its own,
 *                 label and value together, and the bar grows by that row; at
 *                 eight letters two still share one beside their longest
 *                 values ("+12 st", "12500", "125x")
 *   the bar, the loop's panel
 *                 a row each that scrolls sideways, so no word is cut off:
 *                 the limits keep what belongs together in its 338 px at
 *                 once. Three switches (`names` to `signal`, and `ramp`),
 *                 Inter 600 at 11 px (5.53) with 41 px round the word;
 *                 `speed` with the three speeds beside it, `transpose` with
 *                 one switch, `from` with `step`, and `step` with the button
 *                 that starts or ends the loop. The numbers' labels have the
 *                 stats' font
 *   the card      226 px, two thirds of the screen as the other views' score
 *                 has (run-score.messages.ts): grade Inter 600 at 12 px
 *                 (6.03), facts 400 at 10.5 (5.16), 43 drawn, and the two
 *                 buttons 600 at 10.5 (5.31), 184 px for both
 *   the monitor   174 px. `monitor` and `inputMode` share its first line,
 *                 Inter 700 at 9 px in capitals (6.14). Croatian's 13 and 10
 *                 for them are 140.5 px. A label, the same at 6.05, and its
 *                 value, Inter 600 at 11 px (5.53), share a line
 *   beside a note
 *                 the system's sans serif, bold 9 px, where nothing wraps:
 *                 the English "hold 1.5 st", 44 px, reaches the next fret's
 *                 note already, so `bend` has its length, no more, and
 *                 `fullBend` that of the longest `{amount}`
 *
 * `{n}` and `{combo}` on the card are four digits at most, two fewer than
 * they count as written.
 */
const BUDGETS = {
  untitled: 31,
  bar: 8,
  shift: 8,
  score: 8,
  combo: 8,
  you: 8,
  semitones: 6,
  speed: 10,
  transpose: 16,
  names: 12,
  neck: 12,
  axes: 12,
  loop: 12,
  mic: 12,
  midi: 12,
  signal: 12,
  ramp: 12,
  from: 11,
  step: 11,
  startLoop: 24,
  exitLoop: 24,
  grade: 37,
  facts: 45,
  playAgain: 21,
  dismiss: 13,
  monitor: 18,
  inputMode: 10,
  target: 15,
  match: 15,
  matches: 10,
  last: 15,
  timing: 10,
  fullBend: 6,
  bend: 13,
} as const

export const GUITAR_3D = /* @__PURE__ */ defineCopy(
  'i18n:guitar-3d',
  EN,
  {
    es: () => import('./guitar-3d.messages.es'),
    de: () => import('./guitar-3d.messages.de'),
    fr: () => import('./guitar-3d.messages.fr'),
    it: () => import('./guitar-3d.messages.it'),
    hr: () => import('./guitar-3d.messages.hr'),
  },
  { budgets: BUDGETS },
)
