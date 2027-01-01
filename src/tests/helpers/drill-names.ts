// What the website calls each exercise, in English: a drill by the name on its
// card of the Exercises page, one of Merc's rooms by the name in its bar. The
// pins of every list that names one read it here (drill-name.test.ts holds
// `drillName` to it).

import type { ExerciseType } from '@/lib/domain/exercise-contracts'

export const DRILL_NAMES: Record<ExerciseType, string> = {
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
  'long-note-lantern': 'Long note',
  'echo-stars': 'Echo',
  'warm-up-path': 'Warm-up',
  'lip-roll-bay': 'Lip roll',
  'ng-slides-bridge': 'Ng slides',
  'home-note-lighthouse': 'Home note',
  'first-note-stage': 'First note',
  'leap-cliffs': 'Leap',
  'harmony-lake': 'Harmony',
}
