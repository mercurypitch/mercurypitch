// ============================================================
// Long note, the messages: the room, its picker and its result
// ============================================================
//
// TRANSLATOR NOTE. Long note is a room where the singer holds one note as
// long and as steadily as they can, and a lantern fills with light. Before
// a take the singer picks the note with the picker under the lantern, or
// sings any easy note and the room takes that one. Merc's lines are in
// merc-lines.messages.ts, the demo's tooltips in demo-cues.messages.ts.
//
//   hold          sing one note and stay on it; a take is one hold
//   steadiness    how little the voice wavers on the note, 0 to 100
//   the mic       the round button that starts and ends a take
//   Learning, Singer, Professional   the levels' names, as the level
//                 control shows them
//
// `{note}` is always a note's name ("A3", "C#4"), never translated.
// `{steadiness}` is a whole number from 0 to 100. The seconds held are
// written as the result writes them, with one decimal ("9.4").

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest with no note picked: what a tap starts.
  startAny: 'Start: sing any easy note',
  // At rest with a note picked: what a tap starts.
  startHold: 'Start: hold {note}',
  // While the note is held: a tap ends the take.
  holdListening: 'Listening. Tap to finish',

  // ── The note: its tag on the stage and the picker ──
  // The tag's and the picker's button, by its name: a tap plays the note.
  hear: 'Hear {note}',
  // The tag's tooltip while it cannot play: during the demo, and while a
  // take listens.
  hearAfterDemo: 'Hear {note} after the demo.',
  hearAfterTake: 'Hear {note} after the take: the mic is listening.',
  // The picker, by its name to a screen reader, and its two steps.
  noteToHold: 'The note to hold',
  noteLower: 'A note lower',
  noteHigher: 'A note higher',
  // In the picker's middle before a note is picked: the singer's own.
  anyEasy: 'Any easy note',

  // ── The result ──
  // Under the seconds held on the note.
  steadiness: 'Steadiness {steadiness}',
  // Beside the result's buttons: back to the picker for a new note.
  pickAnother: 'Pick another note',

  // ── What a screen reader hears at the result, from the room's one live region ──
  // The seconds held, `{n}` ("9.4"); then the steadiness; then Merc's line.
  secondsSaid: plural({ other: '{n} seconds.' }),
  steadinessSaid: 'Steadiness {steadiness}.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'More room around the note. A wobble or a natural vibrato still fills the top.',
  levelSinger: 'A light vibrato fills the top. A wider one fills part of it.',
  levelProfessional:
    'Less room around the note. Only a near-straight tone fills the top.',
} as const

export type LongNoteMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   anyEasy       the picker's middle, between its two steps: 201.7 px of
 *                 Inter 600 at 17 px (8.54 px a character)
 *   steadiness    the result's line under the seconds: 350.8 px of Inter
 *                 600 at 18 px (9.04)
 *   pickAnother   the button on its own row under Again and Done: 352.9 px
 *                 of Inter 500 at 15 px (7.47)
 *
 * `{steadiness}` is counted as written, longer than any number it stands
 * for.
 */
const BUDGETS = {
  anyEasy: 23,
  steadiness: 38,
  pickAnother: 47,
} as const

export const LONG_NOTE = /* @__PURE__ */ defineCopy(
  'i18n:long-note',
  EN,
  {
    es: () => import('./long-note.messages.es'),
    de: () => import('./long-note.messages.de'),
    fr: () => import('./long-note.messages.fr'),
    it: () => import('./long-note.messages.it'),
    hr: () => import('./long-note.messages.hr'),
  },
  { budgets: BUDGETS },
)
