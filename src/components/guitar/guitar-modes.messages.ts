// ============================================================
// The Guitar room's practice modes, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Guitar room's Fretboard view draws the neck of a
// guitar with the notes of a scale lit on it, and thirteen modes practice
// with it: a quiz, ear training, playing along. Over the neck stand lists to
// pick a key, a scale, a mode and a chord from, and under them what the mode
// in use has to say: what to do now, a few counts, and its buttons. A phone
// folds those into one row with the mode's name, which opens on a tap.
//
//   the neck        the long part of a guitar, under its strings
//   a fret          a place along the neck, counted from 0, the open string
//   CAGED           five shapes of a chord, named after the chords C, A, G, E
//                   and D; the word is kept as it is
//   a progression   chords one after another, by their degrees ("I-V-vi-IV")
//   a call          a short phrase the app plays, for the player to echo; it
//                   then plays a response, and the player makes up a reply
//   to transcribe   to find a recording's notes by ear, on the neck
//   to jam          to play freely over drums
//   a riff          a short phrase the player records and practices
//
// A note's name ("C#", "F#3") and a degree in Roman numerals ("IV") are
// written as they are in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The lists over the neck: the label of each, and what it offers ──
  key: 'Key',
  // The Sing room offers four of these scales too (sing-options.messages.ts,
  // which writes "Minor (Natural)"): a scale has one name in both rooms.
  scale: 'Scale',
  scaleName: select({
    major: 'Major',
    'natural-minor': 'Natural Minor',
    'harmonic-minor': 'Harmonic Minor',
    'melodic-minor': 'Melodic Minor',
    'pentatonic-major': 'Pentatonic Major',
    'pentatonic-minor': 'Pentatonic Minor',
    blues: 'Blues',
    dorian: 'Dorian',
    phrygian: 'Phrygian',
    lydian: 'Lydian',
    mixolydian: 'Mixolydian',
    locrian: 'Locrian',
    chromatic: 'Chromatic',
  }),
  // A mode's name in the list. "Adaptive Jam" also stands over the neck,
  // before what that mode says, and "Tuner" and "Riff Tracker" are the
  // headings of the panels those two put in the neck's place, in capitals.
  mode: 'Mode',
  modeName: select({
    explore: 'Explore',
    noteQuiz: 'Note Quiz',
    earTraining: 'Ear Training',
    jam: 'Jam',
    melodyTranscription: 'Melody',
    callResponse: 'Call & Response',
    cagedTrainer: 'CAGED',
    chordProgression: 'Progressions',
    singToFretboard: 'Sing',
    transcriptionTrainer: 'Transcribe',
    // The chords change to suit what the player plays.
    adaptiveJam: 'Adaptive Jam',
    tuner: 'Tuner',
    riffTracker: 'Riff Tracker',
  }),
  // The chords of the key, each by its degree and its root: "II (D Minor)".
  // The first entry is for no chord at all.
  chord: 'Chord',
  noChord: 'None',
  chordChoice: select({
    maj: '{degree} ({root} Major)',
    min: '{degree} ({root} Minor)',
    dim: '{degree} ({root} Diminished)',
    aug: '{degree} ({root} Augmented)',
  }),

  // ── The row a phone folds a mode's controls into ──
  // The mode's name again, longer than in the list, and the row's name in a
  // mode that has no controls there.
  hud: select({
    noteQuiz: 'Note quiz',
    earTraining: 'Ear training',
    melodyTranscription: 'Melody transcription',
    callResponse: 'Call and response',
    cagedTrainer: 'CAGED shapes',
    chordProgression: 'Chord progression',
    singToFretboard: 'Sing to fretboard',
    transcriptionTrainer: 'Transcription',
  }),
  hudOther: 'Practice controls',

  // ── What several modes say ──
  // Counts, each after its label: the points earned, the right answers one
  // after another, and the notes played or found.
  score: 'Score: {score}',
  streak: 'Streak: {n}',
  notes: 'Notes: {n}',
  // Buttons: leave this round for the next, and the shape or the progression
  // before and after the one in use.
  skip: 'Skip',
  prev: 'Prev',
  next: 'Next',

  // ── Note quiz ──
  // What to do: a note, to be found at every place the neck has it.
  findAll: 'Find all {note} on the neck',
  // The seconds left, and how many places are found, of all there are.
  timeLeft: '{seconds}s',
  found: plural({ other: '{n}/{all} found' }),

  // ── Ear training ──
  difficulty: 'Difficulty',
  difficultyName: select({
    easy: 'Easy (frets 0-3)',
    medium: 'Medium (frets 0-7)',
    hard: 'Hard (full neck)',
  }),
  // The app plays a note, and the player taps it on the neck: the question,
  // then what the answer was.
  whatNote: 'What note is this?',
  correct: 'Correct!',
  tryAgain: 'Try again',

  // ── Melody ──
  // What is going on: the app plays a phrase, the player plays it back, the
  // app shows which notes were right, or nothing has started yet.
  melodyPhase: select({
    playing: 'Listen...',
    listening: 'Your turn! Play the melody',
    feedback: 'Feedback',
    idle: 'Ready',
  }),
  // Which note of the phrase comes next: "Note 2/4".
  noteOf: 'Note {n}/{all}',
  // How long a phrase is, from 2 notes to 5, and the button for another one.
  length: 'Length',
  lengthNotes: plural({ other: '{n} notes' }),
  newPhrase: 'New Phrase',

  // ── Call and response ──
  // What is going on, in the order it happens, and before the first round.
  callPhase: select({
    callPlaying: 'Listen to the call...',
    callEcho: 'Your turn! Echo the call',
    responsePlaying: 'Listen to the response...',
    responseImprov: 'Improvise your reply!',
    feedback: 'Round feedback',
    idle: 'Ready',
  }),
  // The notes echoed so far, of the call's: "Echo: 3/4".
  echoed: 'Echo: {n}/{all}',
  // The buttons that end the echo and the reply.
  echoDone: 'Echo Done',
  improvDone: 'Improv Done',

  // ── CAGED ──
  // The shape in use by its letter ("G Position") and the chord it plays.
  shape: '{shape} Position',
  shapeChord: 'Chord: {chord}',

  // ── Progressions ──
  // One button starts the chords, and stops them while they play.
  start: 'Start',
  stop: 'Stop',

  // ── Sing ──
  // The player sings a note, then finds it on the neck.
  singPhase: select({
    listening: 'Sing a note...',
    locked: 'Find {note}',
    found: 'Found!',
  }),
  // How many notes were found, all told.
  totalFound: 'Found: {n}',

  // ── Transcribe ──
  // The mode's name, before a line on the recording: what to do before one is
  // chosen, and once it is ("Play" is `playAudio` below), then the seconds
  // played, of the whole.
  transcribe: 'Transcribe',
  loadToStart: 'Load audio to start',
  pressPlay: 'Ready. Press Play',
  time: '{time}s / {duration}s',
  // The button that chooses the recording.
  loadAudio: 'Load Audio',
  // Four buttons in one row: play it, hold it, stop it, and one that says how
  // the loop stands. The recording starts over at its end ("Loop"), or it does
  // not.
  playAudio: 'Play',
  pauseAudio: 'Pause',
  stopAudio: 'Stop',
  loop: 'Loop',
  noLoop: 'No Loop',
  // How fast it plays ("0.75x"), before a slider.
  speed: 'Speed: {rate}x',
  // The button that takes the notes found off the neck.
  clearNotes: 'Clear Notes',

  // ── Adaptive Jam ──
  // How much the player plays, in notes a second: "2.7 n/s".
  density: '{density} n/s',
} as const

export type GuitarModesMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in a store-contents build
 * at 390 by 844: a slot's width over the wider of an English and a Spanish
 * sample's average advance in its font. What is not listed wraps.
 *
 *   the lists     `key`, `scale` and `mode` are labels of Inter 500 at
 *                 10.4 px in capitals, half a pixel between letters (6.84 px
 *                 a character). What a list has picked is Inter 500 at
 *                 11.2 px (5.57), and the list is as wide as the wider of the
 *                 two. Explore and Jam have four in a row, and share 302 px
 *                 between them: "Pentatonic Minor" and the longest chord of
 *                 its key stand there whole, beside the label of the key and
 *                 "Explore". Before iOS 26.2 a list is as wide as its longest
 *                 entry, gives way in proportion and cuts the end off, so
 *                 what matters most comes first
 *   hud, hudOther
 *                 324 px of Inter 600 at 13.6 px (6.88), beside the arrow
 *
 * Then what a mode says, in one row of 348 to 352 px. The words in a row
 * split it, less the gaps and what stands round them (22 px round a button,
 * 20 round `correct`), and all of them fit at these lengths at once:
 *
 *   Note quiz     findAll 500 at 12.8 px (6.37), timeLeft 700 at 13.12
 *                 (6.72), found 400 at 11.52 (5.66), score 600 at 11.52
 *                 (5.78). German's "10/12 gefunden" is 89 px, and its row
 *                 346 with a score of four digits
 *   Ear training  whatNote 600 at 13.12 px (6.58), streak 600 at 11.52
 *                 (5.78), the share of right answers, `correct` and
 *                 `tryAgain` 700 at 12.48 (6.31). Over them `difficulty`, in
 *                 the labels' font: the list beside it takes the row, so a
 *                 label of two words goes on two lines
 *   Call and response
 *                 callPhase 600 at 13.12 px (6.58), over `echoed` or `notes`
 *                 400 at 11.52 (5.66), then score 600 at 12.48 (6.3) and a
 *                 button 400 at 12 (5.93)
 *   CAGED         shape 700 at 13.6 px in capitals (8.87), shapeChord 500 at
 *                 12.48 (6.21), and two buttons
 *   Progressions  three buttons beside the longest progression, "I-iii-vi-IV"
 *                 at G#m, 112.7 px: `prev`, `start` or `stop`, and `next`
 *                 have 145 px between them, 24 characters. Past that they go
 *                 on a second line, and if only `start` or only `stop` does
 *                 that, the row jumps under the finger that taps it
 *   Sing          singPhase 700 at 13.6 px (6.88), streak, and totalFound 400
 *                 at 11.52 (5.69)
 *   Transcribe    before a recording is chosen: loadToStart 400 at 11.52 px
 *                 (5.66), notes 600 at 12.48 (6.3) and loadAudio 500 at 11.52
 *                 (5.74) with 26 px round it. Under the row, speed 600 at
 *                 11.52 px (5.82) and clearNotes on a button, round a slider
 *                 left with 111 px here, and with less on a narrower phone:
 *                 French's "Effacer les notes" leaves it 67 px of 320
 *
 * Two rows take a second line there (`.gp-transcription-hud` and `.gp-tt-hud`
 * in guitar-practice.css). What the mode says has the first to itself, on
 * one line, 282 px of it on the narrowest phone. The words on the second
 * share it, and hold at these lengths all at once:
 *
 *   Melody        melodyPhase 600 at 13.12 px (6.58) over noteOf 400 at 11.52
 *                 (5.66). Under them score 600 at 12.48 (6.3), length in the
 *                 labels' font, lengthNotes in its list, 500 at 11.2 (5.57),
 *                 and two buttons, newPhrase and skip, 400 at 12 (5.93):
 *                 266 px for the five
 *   Transcribe    with a recording loaded: transcribe over time or pressPlay,
 *                 400 at 11.52 px (5.66). Under them notes and four buttons,
 *                 playAudio, pauseAudio, stopAudio and loop or noLoop, 400 at
 *                 12 (5.93): 169 px for the four, 28 characters between them
 *
 * `density` has the English's length, no more, beside the chords the jam has
 * played.
 *
 * Each budget gets back what its placeholders count as written over what
 * they draw: `{note}`, `{root}`, `{seconds}` and a count two characters,
 * `{n}/{all}` three, `{degree}` three, `{shape}` and `{chord}` one, and
 * `{score}` and `{rate}` four.
 */
const BUDGETS = {
  key: 11,
  scale: 11,
  scaleName: 18,
  mode: 11,
  modeName: 18,
  chord: 17,
  noChord: 18,
  chordChoice: 28,
  hud: 47,
  hudOther: 47,
  score: 14,
  streak: 12,
  notes: 11,
  skip: 8,
  prev: 9,
  next: 9,
  findAll: 30,
  timeLeft: 11,
  found: 18,
  difficulty: 20,
  difficultyName: 32,
  whatNote: 22,
  correct: 12,
  tryAgain: 12,
  melodyPhase: 42,
  noteOf: 14,
  length: 6,
  lengthNotes: 9,
  newPhrase: 11,
  callPhase: 25,
  echoed: 35,
  echoDone: 12,
  improvDone: 12,
  shape: 18,
  shapeChord: 16,
  start: 7,
  stop: 8,
  singPhase: 22,
  totalFound: 17,
  transcribe: 24,
  loadToStart: 28,
  pressPlay: 49,
  time: 49,
  loadAudio: 16,
  playAudio: 9,
  pauseAudio: 7,
  stopAudio: 6,
  loop: 9,
  noLoop: 9,
  speed: 18,
  clearNotes: 17,
  density: 13,
} as const

export const GUITAR_MODES = /* @__PURE__ */ defineCopy(
  'i18n:guitar-modes',
  EN,
  {
    es: () => import('./guitar-modes.messages.es'),
    de: () => import('./guitar-modes.messages.de'),
    fr: () => import('./guitar-modes.messages.fr'),
    it: () => import('./guitar-modes.messages.it'),
    hr: () => import('./guitar-modes.messages.hr'),
  },
  { budgets: BUDGETS },
)
