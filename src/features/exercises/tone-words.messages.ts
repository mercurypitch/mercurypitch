// ============================================================
// What several drills of one held or moved note say, the messages
// ============================================================
//
// TRANSLATOR NOTE. Long Note, Pitch Hold, Vibrato, Siren and Staccato
// Precision are drills of the website's Exercises page. Each asks the singer
// to hold one note, to move it or to catch it. These are the words that two or
// more of them share. What one drill alone says stands in a module of its own
// beside it, and what they share with the drills of scales and chords stands
// in drill-words.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // What a dial of notes is for, over it: the note to sing, and the one in the
  // middle of the notes that a run will have.
  target: 'Target',
  centerNote: 'Center Note',
} as const

export type ToneWordsMessages = typeof EN

export const TONE_WORDS = /* @__PURE__ */ defineCopy('i18n:tone-words', EN)
