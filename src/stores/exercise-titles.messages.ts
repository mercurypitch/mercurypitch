// ============================================================
// The names of the website's singing drills, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website's Exercises page is a library of short drills
// for the voice. Each has a name, drawn on its card there and said wherever
// the website speaks of the drill (drill-name.ts): in a daily routine, in a
// week of the path, in the list of the last runs, in a suggestion and inside
// a few sentences, where it stands as it does here. It is two words or so,
// and says what one does in the drill:
//
//   warmup              a warm-up with a coach, to start the day with
//   long-note           hold one note, steady
//   vibrato             the wave in a held note
//   slide               glide into a note and out of it again
//   pitch-pursuit       a game: notes fall, and one sings them in time
//   mirror-melody       hear a tune, and sing it back
//   pitch-hold          keep inside a target that gets narrower
//   interval-trainer    sing the second note of an interval
//   scale-runner        scales, up and down
//   arpeggio-jumper     from note to note of a chord
//   drone-intonation    sing against one note that never stops
//   siren               a glide over the whole voice, as a siren goes
//   call-response       one voice calls, and the singer answers
//   dynamic-swell       from soft to loud and back
//   chord-stacker       the notes of a chord, one on another
//   staccato-precision  short, separate notes
//   routine-runner      several drills in a row
//   sight-singing       sing from the staff without hearing it first
//   note-reading        say which note stands on the staff
//   name-the-cadence    hear how a phrase ends, and say which cadence it is
//   sing-in-time        read a tune, and sing it on the beat
//
// The nine rooms with Merc are exercises too, and have names of their own
// (src/stores/exercise-names.messages.ts).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // On the card, with the word for how hard the drill is behind it. In a row
  // of a routine it may wrap, but a word of it has room for 10 letters there:
  // a longer one wants a soft hyphen (\u00ad) where it may part.
  title: select({
    warmup: 'Guided Warmup',
    'long-note': 'Long Note',
    vibrato: 'Vibrato',
    slide: 'Slide In/Out',
    'pitch-pursuit': 'Pitch Pursuit',
    'mirror-melody': 'Mirror the Melody',
    'pitch-hold': 'Pitch Hold',
    'interval-trainer': 'Interval Trainer',
    'scale-runner': 'Scale Runner',
    'arpeggio-jumper': 'Arpeggio Jumper',
    'drone-intonation': 'Drone Intonation',
    siren: 'Siren / Range Explorer',
    'call-response': 'Call & Response',
    'dynamic-swell': 'Dynamic Swell',
    'chord-stacker': 'Chord Stacker',
    'staccato-precision': 'Staccato Precision',
    'routine-runner': 'Routine Runner',
    'sight-singing': 'Sight-Singing',
    'note-reading': 'Read the Note',
    'name-the-cadence': 'Name the Cadence',
    'sing-in-time': 'Sing It in Time',
  }),
} as const

export type ExerciseTitlesMessages = typeof EN

/** Whether an exercise's id has a name here. */
export const isTitledExercise = (
  id: string,
): id is keyof (typeof EN)['title']['cases'] =>
  Object.hasOwn(EN.title.cases, id)

/**
 * One line of a card at 390 px wide, beside a word of nine letters for how
 * hard the drill is, of Inter 600 at 14.4 px (7.8 px a letter). A card on a
 * wide window is narrower, and a long name has two lines there, as
 * "Siren / Range Explorer" does.
 */
const BUDGETS = {
  title: 22,
} as const

export const EXERCISE_TITLES = /* @__PURE__ */ defineCopy(
  'i18n:exercise-titles',
  EN,
  {},
  { budgets: BUDGETS },
)
