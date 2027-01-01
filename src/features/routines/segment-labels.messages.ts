// ============================================================
// What the parts of a daily routine are called, the messages
// ============================================================
//
// TRANSLATOR NOTE. A daily routine is a few drills to sing one after another,
// most of them exercises from the website's Exercises page. These are their
// names where the routine lists them: on Home and in the panel at the side, a
// row each, and on the strip over the drill that is open. They are two words
// or so, and there is little room.
//
// What one does in a drill, where its name does not say it:
//
//   slide             glide into a note, and out of it again
//   pitch-pursuit     a game: notes fall, and one sings each in time
//   mirror-melody     hear a tune, and sing it back
//   pitch-hold        keep inside a target that gets narrower
//   drone-intonation  sing in tune with one note that never stops
//   siren             a glide over the whole voice, as a siren goes
//   call-response     one voice calls, and the singer answers
//   dynamic-swell     one note, from soft to loud and back
//   chord-stacker     the notes of a chord, one on another
//   routine-runner    several drills in a row
//   name-the-cadence  hear how a phrase ends, and say which cadence it is
//   sing-in-time      read a tune, and sing it on the beat
//
// The last nine, from long-note-lantern on, are rooms with Merc, the mascot.
// On their own cards they go by shorter names ("Long note" for the first),
// which src/stores/exercise-names.ts gives. English says more here.

import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // In a row, on the strip, and at the start of a question ("Long Note records
  // its own score when you finish it"). Say it as the drill's own page does. A
  // name may wrap, but a word of it in a row of the panel has room for 10
  // letters: a longer one wants a soft hyphen (\u00ad) where it may part.
  exercise: select({
    warmup: 'Warmup',
    'long-note': 'Long Note',
    vibrato: 'Vibrato',
    slide: 'Slide',
    'pitch-pursuit': 'Pitch Pursuit',
    'mirror-melody': 'Mirror Melody',
    'pitch-hold': 'Pitch Hold',
    'interval-trainer': 'Interval Trainer',
    'scale-runner': 'Scale Runner',
    'arpeggio-jumper': 'Arpeggio Jumper',
    'drone-intonation': 'Drone Intonation',
    siren: 'Siren',
    'call-response': 'Call Response',
    'dynamic-swell': 'Dynamic Swell',
    'chord-stacker': 'Chord Stacker',
    'staccato-precision': 'Staccato Precision',
    'routine-runner': 'Routine Runner',
    'sight-singing': 'Sight Singing',
    'note-reading': 'Note Reading',
    'name-the-cadence': 'Name The Cadence',
    'sing-in-time': 'Sing In Time',
    'long-note-lantern': 'Long Note Lantern',
    'echo-stars': 'Echo Stars',
    'ng-slides-bridge': 'Ng Slides Bridge',
    'lip-roll-bay': 'Lip Roll Bay',
    'home-note-lighthouse': 'Home Note Lighthouse',
    'first-note-stage': 'First Note Stage',
    'leap-cliffs': 'Leap Cliffs',
    'harmony-lake': 'Harmony Lake',
    'warm-up-path': 'Warm Up Path',
  }),
  // The same, on a small button of a week's card and inside two tips:
  // "Practice long-note now", "Start long-note". English writes the drill's id
  // here, with its hyphens. Say the name as above, the way it stands inside a
  // sentence in your language.
  exerciseInLine: select({
    warmup: 'warmup',
    'long-note': 'long-note',
    vibrato: 'vibrato',
    slide: 'slide',
    'pitch-pursuit': 'pitch-pursuit',
    'mirror-melody': 'mirror-melody',
    'pitch-hold': 'pitch-hold',
    'interval-trainer': 'interval-trainer',
    'scale-runner': 'scale-runner',
    'arpeggio-jumper': 'arpeggio-jumper',
    'drone-intonation': 'drone-intonation',
    siren: 'siren',
    'call-response': 'call-response',
    'dynamic-swell': 'dynamic-swell',
    'chord-stacker': 'chord-stacker',
    'staccato-precision': 'staccato-precision',
    'routine-runner': 'routine-runner',
    'sight-singing': 'sight-singing',
    'note-reading': 'note-reading',
    'name-the-cadence': 'name-the-cadence',
    'sing-in-time': 'sing-in-time',
    'long-note-lantern': 'long-note-lantern',
    'echo-stars': 'echo-stars',
    'ng-slides-bridge': 'ng-slides-bridge',
    'lip-roll-bay': 'lip-roll-bay',
    'home-note-lighthouse': 'home-note-lighthouse',
    'first-note-stage': 'first-note-stage',
    'leap-cliffs': 'leap-cliffs',
    'harmony-lake': 'harmony-lake',
    'warm-up-path': 'warm-up-path',
  }),
  // Which warm-up it is, in a small frame beside "Warmup", and alone on the
  // strip: everything in turn, breath and hums, lips that flutter on the
  // breath, glides through the whole voice, scales, and the last one, which
  // rests the voice at the end.
  pattern: select({
    full: 'Full',
    gentle: 'Gentle',
    'lip-trill': 'Lip trills',
    sirens: 'Sirens',
    'ascending-scale': 'Scales',
    cooldown: 'Cool-down',
  }),
} as const

export type SegmentLabelsMessages = typeof EN

/** Whether an exercise's id has a name here. A shared link holds any text. */
export const isNamedExercise = (id: string): id is ExerciseType =>
  Object.hasOwn(EN.exercise.cases, id)

/**
 * The longest text each tight slot holds, measured in the web build. What is
 * not listed wraps.
 *
 *   pattern   in its frame in the panel, which is 240 px wide on every
 *             screen, Inter 400 at 10 px (5.3 px a character). In the row of
 *             a warm-up in hand it shares 105 px with the word before it
 *             (`segment` in daily-routine.messages.ts) and the minutes after
 *             it: "Warmup", "Lip trills" and "1m" fill them
 */
const BUDGETS = {
  pattern: 10,
} as const

export const SEGMENT_LABELS = /* @__PURE__ */ defineCopy(
  'i18n:segment-labels',
  EN,
  {},
  { budgets: BUDGETS },
)
