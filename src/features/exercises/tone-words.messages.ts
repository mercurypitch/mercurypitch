// ============================================================
// What several drills of one held or moved note say, the messages
// ============================================================
//
// TRANSLATOR NOTE. Long Note, Pitch Hold, Vibrato, Drone Intonation, Siren,
// Dynamic Swell and Staccato Precision are drills of the website's Exercises
// page. Each asks the singer to hold one note, to move it or to catch it.
// These are the words that two or more of them share. What one drill alone
// says stands in a module of its own beside it.
//
//   round      what is heard and sung in one go: a run has four to ten
//   accuracy   how near the middle of the notes the singer was, in percent

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // What a dial of notes is for, over it: the note to sing, and the one in the
  // middle of the notes that a run will have.
  target: 'Target',
  centerNote: 'Center Note',

  // ── After a run ──
  // One line under the score: the average of the run, the best of its rounds,
  // and how many rounds were sung.
  rounds: 'Avg Accuracy: {average}% · Best Round: {best}% · Rounds: {rounds}',
} as const

export type ToneWordsMessages = typeof EN

export const TONE_WORDS = /* @__PURE__ */ defineCopy('i18n:tone-words', EN)
