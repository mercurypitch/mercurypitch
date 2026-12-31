// ============================================================
// Echo, the messages: the room, its result and its level
// ============================================================
//
// TRANSLATOR NOTE. Echo is a room where Merc sings a short phrase and the
// singer sings it back, note for note. Each note sung on pitch lights a
// star. A run is several phrases; its result counts the notes sung on
// pitch. Merc's lines are in merc-lines.messages.ts, the demo's tooltips in
// demo-cues.messages.ts. Merc is a name, kept in English.
//
//   on pitch     sung right on the note
//   accuracy     how close to the notes the voice was, 0 to 100
//   in time      sung when the note came, not early or late (at the
//                Professional level only)
//   the mic      the round button that starts and ends a run
//
// `{landed}` is how many notes were sung on pitch and `{inTime}` how many
// were in time, each of the run's `{n}` notes. `{accuracy}` is a whole
// number from 0 to 100.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts.
  start: 'Start: Merc sings, you sing it back',

  // ── The result ──
  // The big number: the notes sung on pitch, of the run's.
  landedOf: plural({ other: '{landed} of {n}' }),
  // Under it: what it counts.
  notesOnPitch: 'notes on pitch',
  // The line under that: the accuracy; at Professional, the notes sung in
  // time too, with or without the accuracy.
  accuracy: 'Accuracy {accuracy}',
  inTime: plural({ other: 'In time {inTime} of {n}' }),
  accuracyInTime: plural({
    other: 'Accuracy {accuracy} · In time {inTime} of {n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  // The count, then the line under it, then Merc's line.
  landedSaid: plural({ other: '{landed} of {n} notes on pitch.' }),
  accuracySaid: 'Accuracy {accuracy}.',
  inTimeSaid: plural({ other: 'In time {inTime} of {n}.' }),
  accuracyInTimeSaid: plural({
    other: 'Accuracy {accuracy} · In time {inTime} of {n}.',
  }),

  // ── In the Warm-up ──
  // The result this room hands on to the Warm-up's path, after the room's
  // name ("Echo: 8 of 9 on pitch").
  stopLine: plural({ other: '{landed} of {n} on pitch' }),

  // The button over the stage that plays Merc's phrase again, by its name.
  hearAgain: 'Hear it again',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Three slow notes a phrase. An octave up or down still counts, and Merc sings a phrase again whenever you ask.',
  levelSinger:
    'Four notes a phrase, in the octave Merc sings. He sings each phrase again once if you ask.',
  levelProfessional:
    'Five quick notes, with less room around each one. No repeats, and your timing counts too.',
} as const

export type EchoMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   landedOf      the count over the stage: 261.3 px of Inter 700 at 56 px
 *                 with -1.12 px between letters (27.57 px a character)
 *   notesOnPitch  the label under it: 260.4 px of Inter 600 at 18 px (9.04)
 *   accuracy, inTime, accuracyInTime
 *                 the line under that: 260.2 px of Inter 600 at 15 px (7.58)
 *   stopLine      the Warm-up path's line under Echo's name, which never
 *                 wraps and grows to the left: 110.3 px from its right end
 *                 to the screen's 16 px margin, of Inter 400 at 13 px (6.42).
 *                 Echo is the fourth stop, its name on the left; a stop
 *                 with its name on the right leaves about 102 px.
 *
 * A run has at most 25 notes (five phrases of five), so `{landed}`, `{n}`
 * and `{inTime}` are at most 2 characters as drawn, and `{accuracy}` 3
 * ("100"). Each budget gets back what its placeholders count over that as
 * written: the count holds 9 drawn ("25 of 25"), 16 as written; the line
 * under the label 34 drawn, 41 as written for accuracy and inTime and 48
 * for both; stopLine 17 drawn, 24 as written, and 25 for French's "Justes :
 * 25 sur 25", 18 drawn and 109.6 px of the 110.3.
 */
const BUDGETS = {
  landedOf: 16,
  notesOnPitch: 28,
  accuracy: 41,
  inTime: 41,
  accuracyInTime: 48,
  stopLine: 25,
} as const

export const ECHO = /* @__PURE__ */ defineCopy(
  'i18n:echo',
  EN,
  {
    es: () => import('./echo.messages.es'),
    de: () => import('./echo.messages.de'),
    fr: () => import('./echo.messages.fr'),
    it: () => import('./echo.messages.it'),
    hr: () => import('./echo.messages.hr'),
  },
  { budgets: BUDGETS },
)
