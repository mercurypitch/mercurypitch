// ============================================================
// The Guitar room's tools, the messages: riffs, drums, tuner, devices
// ============================================================
//
// TRANSLATOR NOTE. Five panels of the Guitar room. Two of them are practice
// modes that take the place of the neck, and carry the mode's name as their
// heading (guitar-modes.messages.ts): the riff tracker records a short
// phrase and scores it, and the tuner listens to one string at a time. The
// drum machine stands under the neck in the modes that play along with
// drums. The other two open from the button "Devices", over the view: the
// microphone and the speaker in use, and a map of where the guitar's sound
// goes.
//
//   a riff           a short phrase the player records and practices
//   a target melody  the notes a riff is meant to have, typed by the player
//   a preset         settings to start from: a rhythm of the drum machine,
//                    a tuning of the guitar
//   a step           one of the sixteen squares a drum can sound on, side by
//                    side
//   a combo          notes hit one after another without a miss
//
// A note's name ("E4"), the tunings named by it ("Drop D", "Open G",
// "DADGAD"), "MIDI" and the name a microphone or a speaker gives itself are
// written as they are in every language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The riff tracker ──
  // Beside its heading, how far the riff is: nothing recorded yet, recording
  // now, recorded and there to look over, or scored.
  riffPhase: select({
    idle: 'Ready',
    recording: 'Recording...',
    reviewing: 'Review',
    scoring: 'Score',
  }),
  // Its buttons, each with the longer name a screen reader says: record,
  // stop, record again in place of what is there, and score what is
  // recorded ("Score" is something to do here).
  record: 'Record',
  recordName: 'Start recording riff',
  stopRecording: 'Stop',
  stopRecordingName: 'Stop recording',
  recordAgain: 'Re-record',
  recordAgainName: 'Record new riff',
  scoreRiff: 'Score',
  scoreRiffName: 'Score riff',
  // Throws away what was made: the riff and its score here, and the drums'
  // pattern in the drum machine.
  clear: 'Clear',
  // A time in seconds, with one decimal: "2.6s".
  seconds: '{n}s',
  // The field for the target melody: its label, its name for a screen
  // reader, and what stands in it before anything is typed. Only "e.g." and
  // "or" are words there. The notes are typed as names or as MIDI numbers,
  // and the app reads them only as the letters A to G.
  target: 'Target melody (notes or MIDI):',
  targetName: 'Target melody notes',
  targetHint: 'e.g. E4, G4, A4 or 64, 67, 69',
  // The button beside the field takes what is typed.
  set: 'Set',
  setName: 'Set target melody',
  // Over the riff's notes, how many there are. Once the riff is recorded,
  // its time follows: "Recorded (12 notes) · 2.6s".
  recorded: plural({
    one: 'Recorded ({n} note)',
    other: 'Recorded ({n} notes)',
  }),
  // The tip of one of them: its note, its pitch, and when it was played.
  noteTip: '{note} · {hz}Hz · {time}',
  // The result: a label, the points, and the share of the target beside.
  score: 'Score',
  points: plural({ other: '{n} pts' }),
  // What the tracker is for, before the first riff.
  riffIntro:
    'Record a riff: play your guitar into the mic, then score it against a target melody.',

  // ── The drum machine ──
  drumMachine: 'Drum Machine',
  // Its button, and beside it whether the drums play now.
  play: 'Play',
  stop: 'Stop',
  drumsAre: select({ playing: 'Playing', stopped: 'Stopped' }),
  // The list of rhythms to start from, each named by its style, and one with
  // no drums on it.
  preset: 'Preset',
  presetName: select({
    'basic-rock': 'Basic Rock',
    funk: 'Funk',
    'hip-hop': 'Hip Hop',
    jazz: 'Jazz',
    latin: 'Latin',
    empty: 'Empty',
  }),
  // The eight drums, in a column too narrow for their whole names: the bass
  // drum, the snare drum, the hi-hat closed and open, the three toms from
  // the high one down, and the crash cymbal. Each stands on its line of
  // steps, and again beside its volume.
  drumName: select({
    kick: 'Kick',
    snare: 'Snare',
    'hh-closed': 'HH C',
    'hh-open': 'HH O',
    'tom-high': 'Tom H',
    'tom-mid': 'Tom M',
    'tom-low': 'Tom L',
    crash: 'Crash',
  }),
  // Two tips: the button that plays the drum once, and one of its steps, by
  // its number from 1 to 16. `{drum}` is one of the names above. It stands
  // alone, as a label does, so no article and no ending should lean on it.
  testDrum: 'Test {drum}',
  drumStep: '{drum} step {n}',

  // ── The tuner ──
  // The list of tunings, by its name for a screen reader, and the two that
  // are not named after their notes: the usual tuning, and every string a
  // semitone lower.
  tuning: 'Tuning preset',
  standardTuning: 'Standard',
  halfStepDown: '½ Step Down',
  // In place of the reading, until a string is heard.
  playString: 'Play a string...',
  // How the string stands, after a sign. "Close" is nearly in tune, not the
  // button that closes something. "Sharp" and "Flat" are too high and too
  // low.
  tuned: select({
    inTune: 'In Tune',
    close: 'Close',
    sharp: 'Sharp',
    flat: 'Flat',
  }),
  // A string that has stood in tune for a moment.
  locked: 'Locked',
  // The two strings of the usual tuning that share a letter: the lowest and
  // the highest. `{string}` is "E" for the one and "e" for the other.
  ofTwo: select({ low: '{string} (low)', high: '{string} (high)' }),
  // A string's button plays the note it should have, and the tuner then
  // listens for that string alone: its name, with the octave ("E2"), and its
  // tip, without ("E").
  tuneString: 'Play and tune {string}',
  toneOf: 'Play {string} reference tone',

  // ── The audio devices ──
  // A label before each list, and the first entry in both: whichever device
  // the phone or the computer uses by itself.
  input: 'Input',
  output: 'Output',
  systemDefault: 'System default',
  // A device the system lists without its name, by its number in the list.
  inputNumber: 'Input {n}',
  outputNumber: 'Output {n}',
  // The label before a meter of how loud the input is, and the meter's tip.
  signal: 'Signal',
  levelTip: 'Live input level',
  // Until the app may use the microphone, the system tells it no names.
  turnOnInput: 'Turn the input on to see device names and signal.',
  enableInput: 'Enable input',

  // ── Where the guitar's sound goes: a map of three stops ──
  // The map's name, for a screen reader.
  flow: 'Signal flow',
  // Each stop's name, in small capitals over what it has now: where the
  // sound comes from, the note the app hears in it, and the score it counts
  // for.
  source: 'Source',
  detected: 'Detected',
  scoring: 'Scoring',
  // The sound comes from a microphone or a cable, from a MIDI instrument, or
  // from the computer's keyboard.
  sourceName: select({ mic: 'Audio in', midi: 'MIDI', keyboard: 'Keys' }),
  // Under `scoring`: the combo, or that there is none yet.
  combo: plural({ other: '{n}× combo' }),
  ready: 'Ready',
} as const

export type GuitarToolsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in a store-contents build
 * at 390 by 844: a slot's width over the wider of an English and a Spanish
 * sample's average advance in its font. What is not listed wraps, or is a
 * name or a tip.
 *
 *   Riff tracker  354 px. `riffPhase`, Inter 600 at 12.8 px (6.43 px a
 *                 character) with 39 px round it, beside a heading of 18. The
 *                 buttons are the same font with 30 px round a word and 20
 *                 for a sign: `record` alone, `stopRecording` before a time,
 *                 and `recordAgain`, `scoreRiff` and `clear` in one row.
 *                 `targetHint` is monospace at 13.12 px (7.89), cut off at
 *                 its end, and shares its line with `set`. Of the score's
 *                 line `score` has Inter 500 at 12 px (5.98) and `points` 800
 *                 at 17.6 (9)
 *   Drums         356 px. `drumMachine` 600 at 13.6 px (6.83), `play` or
 *                 `stop` 500 at 11.52 (5.74) with 22 px round it, and
 *                 `drumsAre` 400 at 12 (5.93) with 16, in one row. `preset`
 *                 400 at 11.52 px (5.69) before its list, and `clear` after.
 *                 What the list has picked is 126 px of Inter 500 at 12 px
 *                 (5.98), cut off at its end. A drum's name has 32 px of Inter
 *                 600 at 8 px (4.02): a longer one goes on two lines and makes
 *                 its line of steps higher
 *   Tuner         354 px. A tuning in the list is Inter 500 at 12.8 px (6.37)
 *                 beside a heading of 18. The reading is one row: the cents,
 *                 `ofTwo` 600 at 13.6 px (6.83) with 20 px round it, the
 *                 pitch, `tuned` 600 at 12.8 (6.43) after a sign, and `locked`
 *                 700 at 11.2 (5.67) with 18 px round it. Past that it goes on
 *                 two, as it does in English when an E string is locked.
 *                 French's "Trop haute" beside the low E takes 352 px
 *   Devices       348 px. `input`, `output` and `signal`, Inter 700 at 11 px
 *                 in capitals, 0.55 px between letters (7.29), stand before a
 *                 list of 240 px at most, or a meter of 120. A device in the
 *                 list is 222 px of Inter 500 at 13 px (6.48), cut off at its
 *                 end. `enableInput` 400 at 12 (5.93) leaves half its row to
 *                 the sentence before it
 *   The three stops
 *                 92 px each: a name 700 at 8.5 px in capitals, 0.68 px
 *                 between letters (6.5, for it is one word and has no space),
 *                 and under it what the stop has now, 650 at 13 px (6.62),
 *                 cut off at its end. A phone narrower than 360 px has 76 px
 *                 of it at 12 px (6.11): twelve drawn
 *
 * `{n}` counts three as written and draws two digits, in `points` three, and
 * `{string}` counts eight and draws one letter.
 */
const BUDGETS = {
  riffPhase: 20,
  record: 47,
  stopRecording: 39,
  recordAgain: 17,
  scoreRiff: 9,
  clear: 10,
  targetHint: 29,
  set: 8,
  score: 14,
  points: 18,
  drumMachine: 20,
  play: 12,
  stop: 12,
  drumsAre: 16,
  preset: 20,
  presetName: 21,
  drumName: 7,
  standardTuning: 24,
  halfStepDown: 24,
  tuned: 10,
  locked: 11,
  ofTwo: 16,
  input: 13,
  output: 13,
  signal: 28,
  systemDefault: 33,
  inputNumber: 34,
  outputNumber: 34,
  enableInput: 24,
  source: 9,
  detected: 9,
  scoring: 9,
  sourceName: 10,
  combo: 13,
  ready: 8,
} as const

export const GUITAR_TOOLS = /* @__PURE__ */ defineCopy(
  'i18n:guitar-tools',
  EN,
  {
    es: () => import('./guitar-tools.messages.es'),
    de: () => import('./guitar-tools.messages.de'),
    fr: () => import('./guitar-tools.messages.fr'),
    it: () => import('./guitar-tools.messages.it'),
    hr: () => import('./guitar-tools.messages.hr'),
  },
  { budgets: BUDGETS },
)
