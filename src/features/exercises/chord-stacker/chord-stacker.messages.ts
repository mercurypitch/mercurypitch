// ============================================================
// Chord Stacker, the messages
// ============================================================
//
// TRANSLATOR NOTE. Chord Stacker is a drill of the website's Exercises page.
// The website plays a chord one note at a time, from the bottom note up, and
// the singer sings each of its notes back. Merc, the mascot, names each chord
// as it plays. What such drills share is in drill-words.messages.ts.
//
//   triad            a chord of three notes. The drill has four kinds: major,
//                    minor, diminished and augmented
//   seventh chord    a chord of four notes. The drill has five kinds, and
//                    counts the major sixth among them
//   root position    the chord as it is built, its root the lowest note
//   inversion        the same notes turned over, so that another one is the
//                    lowest: the first, the second and the third inversion
//
// {root} is the chord's root and {note} a note with its octave, "C#" and
// "F3", written the same in every language. A chord's name is the one a music
// teacher says aloud, never a sign such as "Cm7".

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Hear a chord one note at a time, from the bottom note up, then sing each note back on its own.',
  // Under it, small, what a run is made of: "5 chords · Triads · Root
  // position". The same two facts stand on the card after a run.
  facts: plural({ other: '{n} chords · {chords} · {positions}' }),
  // {chords}: one of the drill's own sets, or a few that a lesson asked for.
  set: select({
    triads: 'Triads',
    sevenths: 'Seventh chords',
    both: 'Triads and seventh chords',
  }),
  // The few are a list, "Major and dominant seventh", which ends in the word
  // for triads where it has no other chord: "Major and minor triads". The
  // first name of a list begins the line, so it has the capital and {chords}
  // stays in front: a language that puts the word for triads first writes it
  // in brackets after the names. A major triad is always the first.
  triads: '{chords} triads',
  first: select({
    major: 'Major',
    minor: 'Minor',
    diminished: 'Diminished',
    augmented: 'Augmented',
    maj7: 'Major seventh',
    min7: 'Minor seventh',
    dom7: 'Dominant seventh',
    dim7: 'Diminished seventh',
    maj6: 'Major sixth',
  }),
  next: select({
    minor: 'minor',
    diminished: 'diminished',
    augmented: 'augmented',
    maj7: 'major seventh',
    min7: 'minor seventh',
    dom7: 'dominant seventh',
    dim7: 'diminished seventh',
    maj6: 'major sixth',
  }),
  // {positions}: whether a run turns its chords over.
  positions: select({ root: 'Root position', turned: 'With inversions' }),
  // Two rows of small buttons, each with its label: which chords, and whether
  // to turn them over.
  chords: 'Chords',
  setName: select({ triads: 'Triads', sevenths: 'Sevenths', both: 'Both' }),
  inversions: 'Inversions',
  inversionsAre: select({ off: 'Off', on: 'On' }),
  // Merc's line while he plays an example. {chord} is one of those below it.
  example: 'Listen: {chord}, up from {note}.',
  aChord: select({
    major: 'a major chord',
    minor: 'a minor chord',
    diminished: 'a diminished chord',
    augmented: 'an augmented chord',
    maj7: 'a major seventh chord',
    min7: 'a minor seventh chord',
    dom7: 'a dominant seventh chord',
    dim7: 'a diminished seventh chord',
    maj6: 'a major sixth chord',
  }),

  // ── A run ──
  // In Merc's bubble: while a chord plays, with its name, and for each note
  // when it is the singer's turn.
  listen: 'Listen: {chord}',
  sing: 'Sing note {n} of {total}: {note}',
  // The chord's name, there and large under it, and, once a run turns its
  // chords over, the name with its position: "C major, first inversion".
  chord: select({
    major: '{root} major',
    minor: '{root} minor',
    diminished: '{root} diminished',
    augmented: '{root} augmented',
    maj7: '{root} major seventh',
    min7: '{root} minor seventh',
    dom7: '{root} dominant seventh',
    dim7: '{root} diminished seventh',
    maj6: '{root} major sixth',
  }),
  inPosition: select({
    root: '{chord}, root position',
    first: '{chord}, first inversion',
    second: '{chord}, second inversion',
    third: '{chord}, third inversion',
  }),
  // How well the last one went: {score} is a percentage with its sign.
  lastChord: 'Last chord: {score}',

  // ── After a run ──
  // One line under the score: the average of the run, the best of its chords,
  // and how many were sung.
  summary: 'Avg Accuracy: {average}% · Best Chord: {best}% · Rounds: {rounds}',
} as const

export type ChordStackerMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app: the small
 * buttons of `setName` and `inversionsAre`, in Inter 600 at 13.76 px (7.2 px
 * a letter). On a phone a row of 260 px holds two of these lengths, and a
 * third moves to the next. On many wide screens the row is 110 px, and a
 * button has it alone with 76 px inside: past 10 letters it stands out of the
 * column by a few pixels.
 */
const BUDGETS = {
  setName: 11,
  inversionsAre: 11,
} as const

export const CHORD_STACKER = /* @__PURE__ */ defineCopy(
  'i18n:chord-stacker',
  EN,
  {},
  { budgets: BUDGETS },
)
