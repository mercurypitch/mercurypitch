// ============================================================
// Drone Intonation, the messages
// ============================================================
//
// TRANSLATOR NOTE. Drone Intonation is a drill of the website's Exercises
// page. A drone is one low note that sounds all the time. Merc names an
// interval over it, such as "a Major 3rd", and the singer sings that note and
// holds it against the drone. Its name comes from
// src/stores/exercise-titles.messages.ts.
//
//   interval   the distance between two notes. Alone, its name comes from the
//              Ear Lab (src/lib/ear/banks.messages.ts), "Major 3rd". Inside a
//              sentence it stands below, with what the sentence needs
//   Piano tuning   the note to sing is the piano's. The piano parts the octave
//              into twelve equal steps, which is called equal-tempered
//   Pure tuning   the note to sing is the one that sounds cleanest with the
//              drone. It is a few cents, hundredths of a semitone, off the
//              piano's
//
// The help behind the drill's "?" (`droneIntonation2` in
// drill-help.messages.ts) speaks of "Piano tuning" and "Pure tuning": use the
// same words there and here.
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  // Two sentences, one after the other. The second is for the tuning that is
  // picked.
  brief: 'Sing intervals against a sustained drone.',
  target: select({
    piano:
      'Each target is an equal-tempered note, in the same tuning as the rest of the app.',
    pure: "Each target is the pure interval over the drone, not the piano's note.",
  }),
  // Under them, small, what the run is made of, with dots between: "6 rounds ·
  // Piano tuning · Drone: E3". Where a lesson asks for some intervals alone,
  // {intervals} is a list of them: "Minor 3rd and Major 3rd". {tuning} is one
  // of the two that come next.
  facts: plural({ other: '{n} rounds · {tuning} · Drone: {note}' }),
  factsOn: plural({
    other: '{n} rounds · {intervals} · {tuning} · Drone: {note}',
  }),
  // The tuning of a run, in that line and, after the run, in a line of its own.
  tuning: select({ piano: 'Piano tuning', pure: 'Pure tuning' }),
  // What the dial of notes is for, over it: the note that will sound all the
  // time.
  droneNote: 'Drone Note',
  // A row of two small buttons, with its label.
  tuningLabel: 'Tuning',
  tuningChoice: select({ piano: 'Piano', pure: 'Pure' }),
  // Merc's line while he plays an example: the drone, and one note over it. In
  // Piano tuning {interval} is a name alone. In Pure tuning the line has it
  // with its article.
  example: 'Listen: the drone, {drone}, then {note} above it ({interval}).',
  examplePure: select({
    minorThird:
      'Listen: the drone, {drone}, then {note} above it, a pure Minor 3rd.',
    majorThird:
      'Listen: the drone, {drone}, then {note} above it, a pure Major 3rd.',
    perfectFourth:
      'Listen: the drone, {drone}, then {note} above it, a pure Perfect 4th.',
    perfectFifth:
      'Listen: the drone, {drone}, then {note} above it, a pure Perfect 5th.',
    octave: 'Listen: the drone, {drone}, then {note} above it, a pure Octave.',
  }),

  // ── A run ──
  // What Merc asks for in a round: {note} is the drone, and {interval} one of
  // the names under it, as what is to be sung. The unison is the drone's own
  // note, and the octave the same note one octave up.
  sing: 'Sing {interval} above {note}',
  toSing: select({
    unison: 'a Unison',
    minorThird: 'a Minor 3rd',
    majorThird: 'a Major 3rd',
    perfectFourth: 'a Perfect 4th',
    perfectFifth: 'a Perfect 5th',
    octave: 'an Octave',
  }),
  toSingPure: select({
    unison: 'a pure Unison',
    minorThird: 'a pure Minor 3rd',
    majorThird: 'a pure Major 3rd',
    perfectFourth: 'a pure Perfect 4th',
    perfectFifth: 'a pure Perfect 5th',
    octave: 'a pure Octave',
  }),
  // In Pure tuning, small, under the name of the note: how far under or over
  // the piano's note the pure one is, from 2 to 16 cents.
  low: plural({ other: '{n} cents low' }),
  high: plural({ other: '{n} cents high' }),
  // Under the drill once a round is done: {score} is how well it went, a
  // percentage with its sign.
  lastRound: 'Last round: {score}',
} as const

export type DroneIntonationMessages = typeof EN

/**
 * The longest text of each tight slot, measured in the web app:
 *
 *   `tuningChoice`   two buttons side by side, 93 px inside each at 390 px
 *                    wide, of Inter 600 at 13.76 px (8 px a letter). Two
 *                    longer ones stand one under the other
 *   `low`, `high`    a column 70 px wide at every size, of Inter 500 at 10.4
 *                    px (5.8 px a letter), which cuts off what is longer. That
 *                    is 12 letters as they are drawn, and a placeholder counts
 *                    as written: the number has two digits at most, so the
 *                    limit gives one back. "16 cents high" takes 68 px with
 *                    its 13, and `high` is held to its length
 */
const BUDGETS = {
  tuningChoice: 11,
  low: 13,
  high: 14,
} as const

export const DRONE_INTONATION = /* @__PURE__ */ defineCopy(
  'i18n:drone-intonation',
  EN,
  {},
  { budgets: BUDGETS },
)
