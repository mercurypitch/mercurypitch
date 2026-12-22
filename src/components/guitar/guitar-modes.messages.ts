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
  // before what that mode says.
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
  // Four buttons in one row, which has no room to spare: play it, hold it,
  // stop it, and one that says how the loop stands. The recording starts over
  // at its end ("Loop"), or it does not.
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

export const GUITAR_MODES = /* @__PURE__ */ defineCopy('i18n:guitar-modes', EN)
