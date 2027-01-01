// ============================================================
// What to practice next, by what went worst, the messages
// ============================================================
//
// TRANSLATOR NOTE. A panel on the website's Exercises page. It reads a
// singer's last runs for what goes wrong and offers up to four short drills
// for it. Each has a name, a line on what one does in it, a line on why, and
// a button that starts it. Under them stand the notes sung furthest off.
//
//   drill, exercise   a short exercise with a score
//   focus             more work on one thing
//   cents             a hundredth of a semitone, written with its sign: "¢"
//   {note}            a note's name, "C4". It is written the same in every
//                     language
//   {cents}           how far off, with the sign: "35¢", "32.5¢"
//   {percent}         a score or a share, with its sign: "42%"

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The panel ──
  heading: 'Practice Suggestions',
  lead: 'Based on your recent practice sessions',
  // What a "?" behind the heading says when the pointer rests on it.
  help: 'Your exercise scores and pitch accuracy are analyzed to find weak areas and suggest focused practice drills. Exercise difficulty adjusts automatically based on your performance trends.',
  // The button on each suggestion.
  practice: 'Practice',

  // ── More of the exercise that scored lowest ──
  // The exercise by the short name the program has for it, where a translation
  // says the exercise's own (exercise-titles.messages.ts, and for the last
  // nine src/stores/exercise-names.messages.ts).
  focus: select({
    warmup: 'Warmup Focus',
    'long-note': 'Long Note Focus',
    vibrato: 'Vibrato Focus',
    slide: 'Slide Focus',
    'pitch-pursuit': 'Pitch Pursuit Focus',
    'mirror-melody': 'Mirror Melody Focus',
    'pitch-hold': 'Pitch Hold Focus',
    'interval-trainer': 'Interval Trainer Focus',
    'scale-runner': 'Scale Runner Focus',
    'arpeggio-jumper': 'Arpeggio Jumper Focus',
    'drone-intonation': 'Drone Intonation Focus',
    siren: 'Siren Focus',
    'call-response': 'Call Response Focus',
    'dynamic-swell': 'Dynamic Swell Focus',
    'chord-stacker': 'Chord Stacker Focus',
    'staccato-precision': 'Staccato Precision Focus',
    'routine-runner': 'Routine Runner Focus',
    'sight-singing': 'Sight Singing Focus',
    'note-reading': 'Note Reading Focus',
    'name-the-cadence': 'Name The Cadence Focus',
    'sing-in-time': 'Sing In Time Focus',
    'long-note-lantern': 'Long Note Lantern Focus',
    'echo-stars': 'Echo Stars Focus',
    'warm-up-path': 'Warm Up Path Focus',
    'lip-roll-bay': 'Lip Roll Bay Focus',
    'ng-slides-bridge': 'Ng Slides Bridge Focus',
    'home-note-lighthouse': 'Home Note Lighthouse Focus',
    'first-note-stage': 'First Note Stage Focus',
    'leap-cliffs': 'Leap Cliffs Focus',
    'harmony-lake': 'Harmony Lake Focus',
  }),
  focusAbout:
    'Practice this exercise at a reduced difficulty to build accuracy.',
  focusWhy: "You're averaging {percent} on this exercise.",

  // ── A scale over the notes sung furthest off ──
  notesTitle: 'Pitch Range Spot Check',
  // {notes} is one to three notes, "C5, G4, E4". The count is how many.
  notesAbout: plural({ other: 'Focus on {notes} (your weakest notes).' }),
  // {note} is the worst of them.
  notesWhy: "You're {cents} off on {note}.",
  // The same with two or three notes: {from} is the last of them and {to} the
  // worst.
  notesWhyRange: "You're {cents} off on {note}. Range: {from}-{to}",

  // ── The size of interval that goes worst ──
  // In the brackets are intervals by their short names in English: a minor and
  // a major third and a fourth; a fifth, a minor and a major sixth; a minor
  // and a major seventh and the octave. Say them as a music lesson does.
  intervalsTitle: select({
    small: 'Small Intervals Focus',
    medium: 'Medium Intervals Focus',
    large: 'Large Intervals Focus',
  }),
  intervalsAbout: select({
    small:
      'Practice ≤4 semitones (m3, M3, P4) (your weakest interval category).',
    medium:
      'Practice 5-8 semitones (P5, m6, M6) (your weakest interval category).',
    large:
      'Practice >8 semitones (m7, M7, octave) (your weakest interval category).',
  }),
  // {n} is how many runs were counted.
  smallIntervalsWhy: plural({
    other: 'Only {percent} accuracy on small intervals ({n} sessions).',
  }),
  mediumIntervalsWhy: plural({
    other: 'Only {percent} accuracy on medium intervals ({n} sessions).',
  }),
  largeIntervalsWhy: plural({
    other: 'Only {percent} accuracy on large intervals ({n} sessions).',
  }),

  // ── One note held: the worst of them ──
  holdTitle: 'Hold {note}',
  holdAbout: 'Practice sustaining {note} with steady pitch to build control.',
  // {n} is how often the note was sung, three times at least.
  holdWhy: plural({
    other: 'You average {cents} off on {note} across {n} attempts.',
  }),

  // ── The notes sung furthest off ──
  weakNotes: 'Weak Notes',
  // A small pill a note: its name, and how far off it is.
  weakNote: '{note} ({cents})',
  // What the pill says when the pointer rests on it. {n} is three at least.
  weakNoteTip: plural({ other: '{cents} avg deviation over {n} plays' }),

  // ── A drill's level ──
  // Each drill has a level from 1 to 10, "Lv" for short, that moves by itself
  // with the scores. A small notice says so after the run that moved it.
  levelUp: 'Level up! This drill is now Lv {level}',
  levelEased: 'Level eased to Lv {level}. Keep at it',
} as const

export type PracticeSuggestionsMessages = typeof EN

/**
 * The button beside a suggestion never wraps, of Inter 600 at 12.8 px (7 px a
 * letter), and takes its width from the words beside it. With twelve letters
 * they have 170 px at 390 px wide, and 100 px at 320.
 */
const BUDGETS = {
  practice: 12,
} as const

export const PRACTICE_SUGGESTIONS = /* @__PURE__ */ defineCopy(
  'i18n:practice-suggestions',
  EN,
  {},
  { budgets: BUDGETS },
)
