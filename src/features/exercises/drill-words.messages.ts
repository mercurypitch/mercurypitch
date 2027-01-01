// ============================================================
// What several of the website's singing drills say, the messages
// ============================================================
//
// TRANSLATOR NOTE. Many drills of the website's Exercises page work alike.
// The website plays a note or a few, the singer sings them back, and then the
// next ones come, until the run is over and a card says how it went. These
// are the words such drills share. What one drill alone says stands in a
// module of its own beside it.
//
//   run        one time through a drill. It is scored from 0 to 100
//   round      what is heard and sung back in one go: a note, two, a phrase
//   accuracy   how near the middle of the notes the singer was, in percent
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // What a dial of notes is for, over it: the note that a chord or a melody
  // is built on, and the one that a scale or an interval begins on.
  rootNote: 'Root Note',
  startingNote: 'Starting Note',
  // A list with two ways to sing a scale or the notes of a chord: from the
  // lowest up, and from the highest down. Where it is closed, many wide
  // screens show about 12 letters of it.
  direction: 'Direction',
  way: select({ up: 'Ascending', down: 'Descending' }),
  // The same two in the small line under the brief, where the facts of the
  // run stand with dots between them: "8 notes · Major · up".
  wayFact: select({ up: 'up', down: 'down' }),

  // ── A run ──
  // In Merc's bubble: while a note sounds, and when it is the singer's turn.
  listen: 'Listen to the note...',
  singBack: 'Sing it back!',
  // Under the drill once a note or a round is done: {score} is how well it
  // went, a percentage with its sign.
  lastNote: 'Last note: {score}',
  lastRound: 'Last round: {score}',

  // ── After a run ──
  // One line under the score: the average of the run, the best of it, and how
  // much was sung.
  rounds: 'Avg Accuracy: {average}% · Best Round: {best}% · Rounds: {rounds}',
  notes: 'Avg Accuracy: {average}% · Best Note: {best}% · Notes: {notes}',
} as const

export type DrillWordsMessages = typeof EN

export const DRILL_WORDS = /* @__PURE__ */ defineCopy('i18n:drill-words', EN)
