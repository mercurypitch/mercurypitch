// ============================================================
// Read the Note, the messages
// ============================================================
//
// TRANSLATOR NOTE. Read the Note is a drill of the website's Exercises page.
// A note appears on a staff, the five lines music is written on, and the
// reader names it by its letter, C to B. Nobody sings here. The words for the
// staff, its clef and the places of its notes are in staff-words.messages.ts.
//
// A note's letter is written the same in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // "Nothing listens here": this drill does not use the microphone.
  brief:
    'A note appears on the staff. Name it by its letter. Nothing listens here: you read, and tap.',
  // Under it, small, what a run is made of: "10 notes · Treble staff · lines
  // and spaces".
  facts: plural({ other: '{n} notes · {staff} · {reach}' }),
  staff: select({
    treble: 'Treble staff',
    bass: 'Bass staff',
    both: 'Treble and bass staves',
  }),
  // {reach} is how far from the staff a note may lie: on its own lines and
  // spaces, or one or two ledger lines past them.
  reach: select({
    staff: 'lines and spaces',
    one: 'up to one ledger line',
    two: 'up to two ledger lines',
  }),
  // A row of two small buttons with its label: what to answer with. The first
  // is "Letters" (staff-words.messages.ts), the other a drawing of a piano's
  // white keys.
  answerWith: 'Answer with',
  pianoKeys: 'Piano keys',

  // ── A run ──
  // In Merc's bubble: the question, then a right answer, or a wrong one with
  // where the note sits: "That is G: the second line."
  question: 'Which note is this?',
  right: 'Yes, {letter}.',
  missed: 'That is {letter}: {place}.',
  // The seven answers together, for a screen reader.
  answers: 'Name the note',

  // ── After a run ──
  // One line under the score, with a dot between the two: how many were
  // right, and how long an answer took, in seconds.
  summary: 'Read right: {right} of {all}',
  pace: '{seconds} s a note',
} as const

export type NoteReadingMessages = typeof EN

/**
 * The longest text a tight slot holds, measured in the web app: `pianoKeys`
 * and `letters` of staff-words.messages.ts are two small buttons that share a
 * row of 330 px at 390 px, in Inter 600 at 13.76 px (7.1 px a letter). On a
 * tablet held upright the row has 213 px, and past 20 letters between them
 * the second button takes a row of its own.
 */
const BUDGETS = {
  pianoKeys: 18,
} as const

export const NOTE_READING = /* @__PURE__ */ defineCopy(
  'i18n:note-reading',
  EN,
  {},
  { budgets: BUDGETS },
)
