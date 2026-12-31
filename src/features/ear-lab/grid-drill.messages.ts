// ============================================================
// The Grid's words: six clicks in even time, and which one was off?
// ============================================================
//
// TRANSLATOR NOTE. The Grid is an Ear Lab drill about timing. Six clicks
// sound in even time (a steady grid), but one of the last four comes a little
// early or a little late, and the singer says which. How far off it comes,
// the offset, shrinks as the answers come right, and where it settles is the
// reading, in milliseconds.
//
// `{offset}` is how far off the click was, with its unit, written by code:
// "34 ms".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Time), and what it is
  // measured in.
  measures: '{faculty} · milliseconds',
  // "Perception only": the singer listens and never taps. The round trip is
  // how long a sound takes to leave the device and come back in by its
  // microphone.
  description:
    "Six clicks on a perfectly steady grid. One of the last four is nudged early or late. Say which. The nudge keeps shrinking toward the finest timing flaw your ear still catches, in milliseconds. Perception only: you never tap, so your device's round trip is not in this number.",

  // ── Before the first question ──
  // What it asks, said by Merc.
  prompt: 'Six clicks on a steady grid. One of the last four is early or late.',

  // ── The answer is due ──
  // Said over the stage.
  question: 'Which click was off: third, fourth, fifth, or sixth?',
  // The four pads' name to a screen reader, and the pads: a click by its
  // place among the six.
  padsName: 'Which click was off?',
  pad: select({
    third: 'Third',
    fourth: 'Fourth',
    fifth: 'Fifth',
    sixth: 'Sixth',
  }),

  // ── The staircase's level ──
  // What moves, as a heading names a quantity (`{caption}` in
  // threshold-drill.messages.ts): "Offset 34 ms".
  caption: 'Offset',

  // ── The verdict, said over the stage ──
  // Which click it was and which way it was off, after a right answer:
  right: select({
    'third-early': 'Right. The third click was early by {offset}.',
    'third-late': 'Right. The third click was late by {offset}.',
    'fourth-early': 'Right. The fourth click was early by {offset}.',
    'fourth-late': 'Right. The fourth click was late by {offset}.',
    'fifth-early': 'Right. The fifth click was early by {offset}.',
    'fifth-late': 'Right. The fifth click was late by {offset}.',
    'sixth-early': 'Right. The sixth click was early by {offset}.',
    'sixth-late': 'Right. The sixth click was late by {offset}.',
  }),
  // And after a miss:
  wrong: select({
    'third-early': 'It was the third, early by {offset}.',
    'third-late': 'It was the third, late by {offset}.',
    'fourth-early': 'It was the fourth, early by {offset}.',
    'fourth-late': 'It was the fourth, late by {offset}.',
    'fifth-early': 'It was the fifth, early by {offset}.',
    'fifth-late': 'It was the fifth, late by {offset}.',
    'sixth-early': 'It was the sixth, early by {offset}.',
    'sixth-late': 'It was the sixth, late by {offset}.',
  }),
  // Said right after `wrong` when the next one is made easier to hear. At its
  // widest the offset stays, and this is left out.
  widens: 'The offset widens.',

  // ── Under the pads that begin a run ──
  // A link to the room's sound: which click plays, by its name
  // (ear-room.messages.ts), and how loud, "70%". Every way into The Grid
  // starts its run, so no build draws this today.
  clickNow: 'Click: {voice} at {volume} (change it in the room)',
} as const

export type GridDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   pad           one of four pads side by side, on one line: 70.9 px of Inter
 *                 600 at 20 px (9.85 px a character)
 *   caption       in the run's pill, before the level: 16 beside a level of 8
 *                 (`runLevel` in threshold-drill.messages.ts)
 */
const BUDGETS = {
  pad: 7,
  caption: 16,
} as const

export const GRID_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-grid-drill',
  EN,
  {
    es: () => import('./grid-drill.messages.es'),
    de: () => import('./grid-drill.messages.de'),
    fr: () => import('./grid-drill.messages.fr'),
    it: () => import('./grid-drill.messages.it'),
    hr: () => import('./grid-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
