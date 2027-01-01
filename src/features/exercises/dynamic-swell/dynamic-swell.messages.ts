// ============================================================
// Dynamic Swell, the messages
// ============================================================
//
// TRANSLATOR NOTE. Dynamic Swell is a drill of the website's Exercises page.
// The singer holds one note and sings it softly, then louder, then softly
// again, while the note itself stays where it is. That is a swell, and a
// singing teacher calls it messa di voce. Its name comes from
// src/stores/exercise-titles.messages.ts.
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Hold a note and swell your volume from soft to loud and back. Scored on staying in tune and how wide the swell is.',
  // Under it, small, what a run is made of.
  facts: '4 rounds · 8-second holds · Varying pitches',
  // What the dial of notes is for, over it: the lowest of the four notes that
  // a run has.
  startingNote: 'Starting Note',
  // Merc's line while he plays the note, which he cannot make louder: that is
  // for the singer to do.
  example: 'Listen: {note}, the note to hold. The swell is yours.',

  // ── A run ──
  // In Merc's bubble: while the note plays, and when it is the singer's turn.
  listen: 'Listen to {note}...',
  hold: 'Hold {note} and swell!',
  // Under a bar that shows how loud the voice is, two small texts side by
  // side: the distance between the softest and the loudest moment so far, in
  // decibels, and what to think of it.
  range: '{db} dB range',
  verdict: select({
    flat: 'Flat. Try starting softer.',
    some: 'Some swell',
    good: 'Good swell',
    big: 'Big swell',
  }),
  // Under the drill once a round is done: {score} is how well it went, a
  // percentage with its sign.
  lastHold: 'Last hold: {score}',
} as const

export type DynamicSwellMessages = typeof EN

/**
 * The two texts under the bar share a line of 317 px at 390 px wide, of Inter
 * at 11.84 px (6.2 px a letter). `verdict` changes while the singer holds the
 * note, and where one of its texts takes a second line, what stands under it
 * jumps.
 */
const BUDGETS = {
  range: 16,
  verdict: 32,
} as const

export const DYNAMIC_SWELL = /* @__PURE__ */ defineCopy(
  'i18n:dynamic-swell',
  EN,
  {},
  { budgets: BUDGETS },
)
