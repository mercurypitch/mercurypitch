// ============================================================
// Harmony, the messages: the room, its task, its ways and its result
// ============================================================
//
// TRANSLATOR NOTE. Harmony is a room where Merc sings a short line and the
// singer sings a harmony to it: the same line a third above his (on a few
// lines at Professional, a third below). His notes are teal lamps across a
// lake, the singer's gold ones. "Harmony" is the room's name: keep it as
// the app names its rooms.
//
//   a line        a short melody of three to five notes. A run has six.
//   his line      the line Merc sings; the singer sings theirs to it
//   in harmony    every note of the singer's line held a third from his
//   a third       the interval between the two lines, as a musician
//                 names it
//   taking turns  Merc sings, then the singer, on the phone's speaker
//   together      both at once, the singer in headphones
//
// `{note}` is always a note's name ("E3", "C#4"), never translated.
// `{level}` is the level's name as the level control shows it: Learning,
// Singer or Professional. `{notes}` is a line's notes by name, with spaces
// between ("B3 C4 D4").
//
// The task has two forms: `task` stands alone, under the chip and at the
// start of a sentence ("A third above"); `taskInLine` sits inside one,
// where `{task}` is ("Sing a third above Merc's line.").

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // At rest: what a tap starts, taking turns or together.
  startTurns: 'Start: Merc sings his line, then it is your turn',
  startTogether: 'Start: Merc sings his line, then you sing it with him',
  // While Merc sings his line.
  listen: 'Listen to Merc. Tap to stop',
  // The singer's turn, alone.
  singTurn: "Your turn. Sing {task} Merc's line. Tap to stop",
  // The singer's turn, with him.
  singingTogether: 'Singing together. Tap to stop',
  // After a line, before the next.
  nextLine: 'The next line is coming. Tap to stop',

  // ── The chip over the stage ──
  // Which line of the run: `{index}` of `{n}`, the run's lines.
  lineOf: plural({ other: 'Line {index} of {n}' }),
  // A line sung in harmony.
  inHarmony: 'In harmony',
  // A note missed: the harmony's note it was.
  itWas: 'It was {note}',

  // ── The task, under the chip ──
  task: select({ above: 'A third above', below: 'A third below' }),
  taskInLine: select({ above: 'a third above', below: 'a third below' }),
  // Its lamp, to a screen reader: `{task}` in line, then how it stands.
  taskSaid: 'The task: {task}, {state}',
  taskState: select({
    toCome: 'to sing',
    landed: 'sung in harmony',
    missed: 'a note missed',
  }),
  // Beside it while both sing: a tag with a headphones icon.
  togetherTag: 'Together',
  togetherTagSaid: 'Sung together, in headphones',

  // ── What a screen reader hears, from the room's one live region ──
  // The singer's turn, alone.
  singSaid: "Your turn. Sing {task} Merc's line.",
  // The singer's turn, with him.
  togetherSaid: "Together. Sing {task} Merc's line as he sings it.",
  // At the result: lines in harmony, of the run's `{n}`.
  inHarmonyLine: plural({ other: '{inHarmony} of {n} lines in harmony' }),

  // Over the mic, in the singer's turn: his line again.
  hearAgain: 'Hear Merc again',

  // ── How to sing it: the chip in the bar, and its sheet ──
  // The chip, to a screen reader: the way it is set to.
  waysSaid: select({
    turns: 'How to sing it: taking turns',
    together: 'How to sing it: singing together',
  }),
  // The sheet's name and its heading.
  ways: 'How to sing it',
  waysKept: 'The room keeps your choice for next time.',
  // The two ways, as a group, to a screen reader.
  waysGroup: 'Ways',
  // Taking turns: the chip's word, its name in the sheet, and its line.
  turnsChip: 'Turns',
  turnsName: 'Take turns',
  turnsLine: 'Merc sings his line, then you sing yours. No headphones needed.',
  // Together: the same.
  togetherChip: 'Together',
  togetherName: 'Together',
  togetherLine:
    'You sing while he does. Headphones on, so the mic hears only you.',

  // ── The result ──
  // Lines in harmony, of the run's `{n}`: the result's count.
  inHarmonyOf: plural({ other: '{inHarmony} of {n}' }),
  // Under it: notes sung in harmony, of the run's `{n}`, a third above;
  // "away" where some lines were a third below.
  notesAbove: plural({ other: '{landed} of {n} notes a third above' }),
  notesAway: plural({ other: '{landed} of {n} notes a third away' }),
  linesAt: 'Lines in harmony at {level}',
  // The list of the run's lines, and what a tap on one does.
  byLine: 'By line',
  tapForBoth: 'Tap one for both voices',
  // A line's row: its name, and its notes held, of the line's `{n}`.
  lineName: 'Line {index}',
  rowCount: plural({ other: '{landed} of {n}' }),
  // The row to a screen reader: the line, its notes by name, those held of
  // its `{n}`, then what a tap does (`{action}`, one of the two below).
  rowSaid: plural({
    other: 'Line {index}, {notes}, {landed} of {n} in harmony. {action}',
  }),
  hearTwoVoices: 'Hear it in two voices',
  playingTwoVoices: 'Playing it in two voices',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Three notes by step. Merc sings his line, then yours, before you sing.',
  levelSinger:
    'Four notes. Merc sings his line; the gold lamps show where yours goes.',
  levelProfessional:
    'Five notes with a leap, some a third below, the lamps unlit until you sing them, and less room around each note.',
} as const

export type HarmonyMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   lineOf, inHarmony, itWas
 *                 the chip over the stage: 224.5 px of Inter 600 at 14 px
 *                 (7.03 px a character), 31 drawn, as the kit's stopOf
 *   task, togetherTag
 *                 the task and the tag under the chip, each 210.3 px of
 *                 Inter 700 at 13 px (6.58); the two wrap to two rows
 *   hearAgain     over the mic: 292.3 px of Inter 600 at 15 px (7.53)
 *   turnsChip, togetherChip
 *                 the way's chip in the bar, beside the level's pill: at
 *                 Professional, the widest level, 78.5 px of Inter 600 at
 *                 13 px (6.53) before the bar runs off the screen
 *   ways          the sheet's heading beside its close button: 299.8 px of
 *                 Inter 600 at 18 px (9.04)
 *   turnsName, togetherName
 *                 a way's name in the sheet: 292.3 px of Inter 600 at
 *                 15 px (7.53)
 *   inHarmonyOf   the result's count: 261.3 px of Inter 700 at 56 px with
 *                 -1.12 px between letters (27.57), 9 drawn
 *   notesAbove, notesAway
 *                 the line under it: 260.4 px of Inter 600 at 18 px
 *                 (9.04), 28 drawn. Croatian's 30 are 243.7 px
 *   linesAt       the level's note under that: 256.7 px of Inter 600 at
 *                 14 px (7.03), 36 drawn. German's longest level is
 *                 "Einstieg": with it the line is 245.6 px
 *   byLine, tapForBoth
 *                 the card's heading and its hint share a row of 294.9 px:
 *                 10 of Inter 600 at 13 px in capitals with 1.04 px between
 *                 letters (8.99), and 31 of Inter 500 at 13 px (6.48)
 *   lineName      a row's name: 177.9 px of Inter 600 at 15 px (7.53), 23
 *                 drawn, beside its marks and its count
 *   rowCount      a row's count, 6 drawn (Inter 600 at 13 px, 6.53): more
 *                 takes the row's name's room. German's "4 von 4" is
 *                 47.1 px, 10.3 more than the English, and its names of
 *                 the rows are short
 *
 * A run has six lines of at most five notes, so `{index}`, `{inHarmony}`
 * and a row's `{landed}` and `{n}` are 1 character as drawn, the result's
 * notes 2, and `{note}` 3 ("C#4"); `{level}` is 12 ("Professional"). Each
 * budget gets back what its placeholders count over that as written, or
 * gives up what they draw over it: the chip's lineOf 39 as written, itWas
 * 34; inHarmonyOf 21; notesAbove and notesAway 35; linesAt 31; lineName
 * 29; rowCount 15; for German linesAt 34 and rowCount 16; and for Croatian
 * notesAbove and notesAway 37.
 */
const BUDGETS = {
  lineOf: 39,
  inHarmony: 31,
  itWas: 34,
  task: 31,
  togetherTag: 31,
  hearAgain: 38,
  turnsChip: 12,
  togetherChip: 12,
  ways: 33,
  turnsName: 38,
  togetherName: 38,
  inHarmonyOf: 21,
  notesAbove: 37,
  notesAway: 37,
  linesAt: 34,
  byLine: 10,
  tapForBoth: 31,
  lineName: 29,
  rowCount: 16,
} as const

export const HARMONY = /* @__PURE__ */ defineCopy(
  'i18n:harmony',
  EN,
  {
    es: () => import('./harmony.messages.es'),
    de: () => import('./harmony.messages.de'),
    fr: () => import('./harmony.messages.fr'),
    it: () => import('./harmony.messages.it'),
    hr: () => import('./harmony.messages.hr'),
  },
  { budgets: BUDGETS },
)
