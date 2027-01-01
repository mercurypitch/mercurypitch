// ============================================================
// The website's Exercises page, the messages
// ============================================================
//
// TRANSLATOR NOTE. The page is a library of short drills for the voice. At the
// top stand its heading and a small button to another page, Guided pitch
// loops, which is the pitch game on a stage of its own. Under them come a
// filter by how hard a drill is, a suggestion for who is here for the first
// time, the last five runs, and then a card for every drill.
//
//   drill       a short exercise with a score. The website also says exercise
//   run, play   one time through a drill
//   scooping    sliding up into a note from below, a fault
//   overshoot   going past the note, a fault too
//   cents, do, staff, clef, ledger lines, cadence   the usual words of a music
//               lesson. Do is the home note of a scale
//
// A card has the drill's name (exercise-titles.messages.ts), how hard it is, a
// line or two on what one does, one or two small words that say what it is
// good for, and a button that starts it (`start` in exercise-shell.messages.ts).
// Merc is the website's mascot: he sings before the singer does, and his name
// stays.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head of the page ──
  heading: 'Singing Exercises',
  lead: 'Choose a drill to start practicing',
  // The button to the pitch loops, with a small "New" in front of it.
  new: 'New',
  pitchLoops: 'Guided pitch loops',

  // ── The filter ──
  // Its name to a screen reader, then four pills: all drills, or those of one
  // kind. The same three words stand on each card behind the drill's name.
  filter: 'Filter by difficulty',
  all: 'All',
  difficulty: select({ easy: 'Easy', medium: 'Medium', hard: 'Hard' }),

  // ── Before the first run ──
  // {drill} is a button with a drill's name on it: "Warm up with Long Note,
  // or pick any drill below."
  getStarted: 'Get started',
  warmUpWith: 'Warm up with {drill}, or pick any drill below.',

  // ── The last five runs ──
  // A row each: the exercise, its score or a word in its place, and when.
  recent: 'Recent Sessions',
  // The exercise, by the short name the program has for it: English shows
  // that name as it is, and the stylesheet gives each word a capital, as in
  // "Long-Note". A translation says the drill's own name, as on its card, and
  // for the last nine the room's (src/stores/exercise-names.messages.ts).
  ran: select({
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
    'warm-up-path': 'warm-up-path',
    'lip-roll-bay': 'lip-roll-bay',
    'ng-slides-bridge': 'ng-slides-bridge',
    'home-note-lighthouse': 'home-note-lighthouse',
    'first-note-stage': 'first-note-stage',
    'leap-cliffs': 'leap-cliffs',
    'harmony-lake': 'harmony-lake',
  }),
  // In the score's place: a run of under five seconds of singing, and one
  // that was stopped before its end.
  tooShort: 'Too short',
  stopped: 'Stopped',
  // When it was: minutes, hours and days, in one letter each.
  justNow: 'just now',
  minutesAgo: plural({ other: '{n}m ago' }),
  hoursAgo: plural({ other: '{n}h ago' }),
  daysAgo: plural({ other: '{n}d ago' }),

  // ── A card ──
  about: select({
    warmup:
      'A coached warmup: breathing, hums, lip trills, sirens, and a light scale. Start every session here.',
    'long-note': 'Hold one comfortable note, steady, for a length you choose.',
    vibrato:
      'Develop controlled, even vibrato. Live feedback on rate and depth.',
    slide:
      'Practice clean transitions between notes. No scooping, no overshoot.',
    'pitch-pursuit':
      'Match falling notes before they reach the bottom. Game-like pitch training.',
    'mirror-melody':
      'Listen to a phrase and sing it back. Train your ear and voice together.',
    'pitch-hold':
      'Keep your pitch inside a shrinking target zone, for a length you choose.',
    'interval-trainer':
      'Sing specific intervals above a reference note. Train your ear to internalize musical distances.',
    'scale-runner':
      'Move smoothly up and down scales. Practice major, minor, pentatonic, and chromatic patterns.',
    'arpeggio-jumper':
      'Leap between chord tones with precision. Build confidence hitting notes across wide intervals. Scored on how close each note is to its target.',
    'drone-intonation':
      'Sing intervals against a sustained drone. Fine-tune your sense of harmonic alignment.',
    siren:
      'Glide smoothly across your range. Develop seamless register transitions and vocal flexibility.',
    'call-response':
      'Hear a melodic phrase, then sing it back. Train pitch memory and rhythmic accuracy together.',
    'dynamic-swell':
      'Hold a note and swell it soft to loud and back. Scored on staying in tune and how wide the swell is.',
    'chord-stacker':
      'Hear a chord played note by note, then sing each pitch back. Build harmonic awareness.',
    'staccato-precision':
      'Hit short, crisp notes dead-on. Sharpen your attack accuracy and pitch precision.',
    'routine-runner':
      'Complete a full warm-up sequence: scales, arpeggios, and cool-down in one guided flow.',
    'sight-singing':
      'Read a short line from the staff and sing it at sight. Hear do first; the line itself is never played.',
    'note-reading':
      'A note on the staff: name it by its letter. Treble or bass clef, no microphone, and ledger lines as you level up.',
    'name-the-cadence':
      'Hear a phrase end and name how: perfect, imperfect, plagal or interrupted. No microphone: you listen, and tap.',
    'sing-in-time':
      'Merc gives do and a count-in; you read a short tune and sing it on the beat. Pitch scored note by note, timing shown.',
  }),
  // What the drill is good for, a word or two in a small pill. "Attack" is
  // how a note begins.
  tag: select({
    'warm-up': 'Warm-up',
    routine: 'Routine',
    stability: 'Stability',
    'steady-note': 'Steady Note',
    vibrato: 'Vibrato',
    control: 'Control',
    transitions: 'Transitions',
    precision: 'Precision',
    game: 'Game',
    speed: 'Speed',
    'ear-training': 'Ear Training',
    intervals: 'Intervals',
    scales: 'Scales',
    agility: 'Agility',
    arpeggios: 'Arpeggios',
    intonation: 'Intonation',
    harmony: 'Harmony',
    range: 'Range',
    flexibility: 'Flexibility',
    memory: 'Memory',
    phrasing: 'Phrasing',
    dynamics: 'Dynamics',
    chords: 'Chords',
    attack: 'Attack',
    endurance: 'Endurance',
    reading: 'Reading',
    accuracy: 'Accuracy',
    theory: 'Theory',
    ear: 'Ear',
    rhythm: 'Rhythm',
  }),
  // Once the drill was sung: a word for the best score so far, behind a
  // picture (from 90, from 80, from 65 and from 50), that score as
  // {percent}, "95%", and how often it was sung, "3x".
  grade: select({
    elite: 'Elite',
    great: 'Great',
    good: 'Good',
    novice: 'Novice',
  }),
  best: 'Best: {percent}',
  plays: plural({ other: '{n}x' }),

  // ── Into a room ──
  // While one of the rooms with Merc is on its way: the page says it, and then
  // the room's frame, until the room is there.
  openingRoom: 'Opening the room',
} as const

export type ExerciseMenuMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app at 320 px
 * wide:
 *
 *   the filter  four pills in a row, Inter 600 at 12.48 px (6.8 px a letter).
 *               The four words together have room for 29 letters at 390 px.
 *               Beyond that the row scrolls, as it is made to. On a card the
 *               same word, in small capitals, stands behind the drill's name
 *   a run       one pill that never wraps, 244 px for its three texts: `ran`,
 *               Inter 400 at 11.52 px (6.1), the word in the score's place,
 *               Inter 600 at 11.52 px (6.3), and when it was, Inter 400 at
 *               10.56 px (5.5). They hold 20, 10 and 9 letters as they are
 *               drawn, and minutes, hours and days have 10 with their
 *               placeholder. The list scrolls sideways where a pill is longer
 *   a card      two of `tag` share a line, Inter 600 at 10.56 px (5.9), and
 *               `grade`, `best` and `plays` another, at 11 px (6): 11, 16 and 6
 *               letters as they are drawn. `best` has 20 with its placeholder
 *   a room      `openingRoom` is the title in its bar, Inter 600 at 17 px (9.2),
 *               cut with "…" beyond that
 */
const BUDGETS = {
  all: 5,
  difficulty: 9,
  ran: 20,
  tooShort: 10,
  stopped: 10,
  justNow: 9,
  minutesAgo: 10,
  hoursAgo: 10,
  daysAgo: 10,
  tag: 17,
  grade: 11,
  best: 20,
  plays: 6,
  openingRoom: 28,
} as const

export const EXERCISE_MENU = /* @__PURE__ */ defineCopy(
  'i18n:exercise-menu',
  EN,
  {},
  { budgets: BUDGETS },
)
