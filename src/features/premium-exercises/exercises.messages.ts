// ============================================================
// The way in to Merc's exercises, the messages: the picker, the row, the
// Ear Lab's rows and each exercise's line
// ============================================================
//
// TRANSLATOR NOTE. Merc's nine exercises are rooms the singer opens from
// the Sing screen: from a pill that opens the last one, or from the picker,
// a sheet that lists them all on cards, under group headings. The Ear Lab
// tab lists the four ear rooms on cards too. A card shows the exercise's
// name, one line about it, and its best once it has one.
//
// The exercises' names are their rooms' titles, which the app already
// translates; they are not here.
//
//   a best        the singer's best result in an exercise so far, at the
//                 level they sing it at (Learning, Singer or Professional)
//   lit           Lip roll and Ng slides light up a world of waves or a
//                 bridge as the singer sings; their result is the share lit
//   Warm-up       the routine of five rooms; "Warm-ups" is the group it
//                 heads, with two short warm-up rooms
//   Ear           ear training: hearing a note and finding it
//
// Kept in English in every language (sameAsEnglish): `legend`, the Legend
// room's name. Merc is a name, kept in English too.
//
// `{note}` is always a note's name ("A3", "C#4"), never translated.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The picker ──
  // The sheet's heading and its name. Also the Sing screen's pill that
  // opens the picker before any exercise has been opened.
  exercises: 'Exercises',
  // The sheet's close button, by its name.
  close: 'Close',
  // The group headings over the cards, drawn in capitals.
  pitch: 'Pitch',
  warmUps: 'Warm-ups',
  ear: 'Ear',
  // The heading over the running Legend's card, at the top of the picker.
  legend: 'Legend',
  // A card's last line while the exercise's demo will play by itself as it
  // opens: Merc sings it first.
  mercFirst: 'Merc sings it first',

  // ── Each exercise, one line about it under its name ──
  longNoteLine: 'Hold one note and fill the lantern with light.',
  echoLine: 'Merc sings a phrase. Sing it back and light the stars.',
  warmUpLine: 'Five stops, about four minutes, then a song.',
  lipRollLine: 'Buzz your lips over three waves and light the bay.',
  ngSlidesLine: 'Hum five slides up a fifth and back, and light the bridge.',
  homeNoteLine: 'The band plays an intro. Sing the note that feels like home.',
  firstNoteLine: 'A song plays up to the singer. Come in on their first note.',
  leapLine: 'Merc sings a note and names a leap. Sing his note, then leap.',
  harmonyLine: 'Merc sings a short line. Sing it a third above him.',

  // ── A best, under a card's line and on the Sing screen's pill ──
  // `{best}` of a run's `{n}`: the notes, rounds or lines sung well.
  bestOf: plural({ other: 'Best {best} of {n}' }),
  // Lip roll's and Ng slides': the share of the world lit, a whole number.
  bestLit: 'Best {lit}% lit',
  // Long note's best belongs to a note: `{best}` is its best as the room
  // says it ("Best 9.4 s"), `{note}` the note it was held on.
  bestOnNote: '{best} on {note}',
  // The Warm-up's, once it has been sung today.
  warmedUpToday: 'Warmed up today',

  // ── The Sing screen's pill, to a screen reader ──
  // After the words on the pill, what a tap does.
  openLast: 'Open your last exercise',
  // The button beside the pill: the picker.
  allExercises: 'All exercises',

  // ── The Ear Lab ──
  // The heading over the four ear rooms' cards.
  earRooms: 'Ear rooms',
  // The heading over the same cards on another layout of the tab: the
  // rooms are Merc's, beside the tab's own drills.
  withMerc: 'With Merc',
} as const

export type ExercisesMessages = typeof EN

export const EXERCISES = /* @__PURE__ */ defineCopy('i18n:exercises', EN)
