// ============================================================
// The Routine Runner, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Routine Runner is a drill of the website's Exercises
// page: a warm-up of five parts in one go. In each part the website plays a
// note, the singer sings it back, and the next one comes, 32 notes in all. It
// has a score, which the Guided Warmup (guided-warmup.messages.ts) has not.
//
//   phase      one of the five parts
//   key        the lowest note of the whole, set with a dial
//   accuracy   how near the middle of the notes the singer was, in percent

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before it ──
  brief:
    'Complete a full warm-up routine: gentle scales, arpeggios, and cool-down phrases.',
  // A small line under it, with the names below in their order and an arrow
  // from one to the next: "5 phases · Warm-up → Scale Up → Scale Down → ...".
  plan: plural({ other: '{n} phases · {phases}' }),
  // A few easy notes, a scale to the top and back from there, the notes of a
  // chord, and a few notes down to the end.
  phase: select({
    warmUp: 'Warm-up',
    scaleUp: 'Scale Up',
    scaleDown: 'Scale Down',
    arpeggio: 'Arpeggio',
    coolDown: 'Cool Down',
  }),
  key: 'Key',
  start: 'Start Routine',

  // ── While it runs ──
  // One line, which changes with every note: the part, and what to do now.
  // {note} is a letter and a number, "E3". Beside it, which note of the part
  // it is: "Note 1/5".
  listen: '{phase}: Listen...',
  sing: '{phase}: Sing {note}',
  noteOf: plural({ other: 'Note {place}/{n}' }),
  // {score} is a percentage with its sign.
  lastNote: 'Last note: {score}',

  // ── After it ──
  // One line under the score: the average of all notes, the best of them, and
  // how many were sung.
  summary: 'Avg Accuracy: {average}% · Best Note: {best}% · Notes: {notes}',
} as const

export type RoutineRunnerMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app at 390 px
 * wide. While the routine runs, `listen` or `sing` and the count beside it
 * share one line of a bubble. Inter 600 at 16 px (8.8 px a letter) has room
 * for 21 letters there as they are drawn, beside 8 of Inter 600 at 13.12 px
 * (6.9), and "Scale Down: Listen..." is as long as that. With the longest
 * phase and note in their places, the limits below are that, as written. A
 * longer line takes a second one, and the bubble then grows and shrinks from
 * note to note, as it does in English at 360 px. All else here wraps.
 */
const BUDGETS = {
  phase: 10,
  listen: 18,
  sing: 21,
  noteOf: 16,
} as const

export const ROUTINE_RUNNER = /* @__PURE__ */ defineCopy(
  'i18n:routine-runner',
  EN,
  {},
  { budgets: BUDGETS },
)
