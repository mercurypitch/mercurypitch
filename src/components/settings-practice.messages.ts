// ============================================================
// Settings, Practice: how the app hears a voice and scores it, the messages
// ============================================================
//
// TRANSLATOR NOTE. The tab Practice of the website's Settings, a long page of
// short groups: a heading, often a paragraph under it, then the settings. Each
// setting is a name at the left, a slider, a switch, a list or a number beside
// it, and often a small line under both that says what it does. Voice Control,
// one of the groups, has settings-voice-control.messages.ts, and the sound of
// the notes the app plays (Tone Envelope, Playback Speed, Reverb) has
// settings-sound.messages.ts.
//
// Two headings that other sentences send a singer to, so heading and sentence
// say the same:
//
//   Accuracy Tier         `tier`. Each glossary has it (docs/i18n), and
//                         `levelLine` in
//                         src/components/room-kit/room-kit.messages.ts names
//                         it: every exercise hears by the same tier
//   Singing Voice Range   `voiceRange`. `precise` in
//                         src/components/voice-range.messages.ts names it
//
// What would translate badly:
//
//   cents         hundredths of a semitone, how far off the key a note is;
//                 never money
//   tier, level   how strict the app is: Learning, Singer, Professional
//                 (src/stores/exercise-level.messages.ts)
//   the room      where the singer stands, and its noise
//   the slide     the way a voice glides into a note before it holds it
//   latency       the delay between a sound and the app hearing it
//   the reference the note to sing, as the app plays it
//   confidence    how sure the app is of a pitch it heard
//   amplitude     how loud a sound is
//   threshold     the line from which something counts
//
// YIN, MPM and McLeod are names of ways to find a pitch, and stay. So does
// MercuryPitch, the website's name.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The microphone ──
  micCheck: 'Microphone Check',
  micCheckText:
    'Hear what reaches MercuryPitch, see every connected input and which one is in charge, and catch the moment your input switches, pauses or drops out.',

  // ── How much of the room to ignore ──
  // The heading over the slider of src/components/mic-sensitivity.messages.ts.
  // "The named rooms" are its three marks (Quiet, Home, Noisy), and "the
  // meter" is the bar under it that shows what the microphone hears.
  sensitivityPresets: 'Sensitivity Presets',
  sensitivityPresetsText:
    'How much of the room to ignore. Drag between the named rooms when neither one is quite right, and watch the meter to see what is reaching us.',

  // ── The singer's voice type ──
  // The heading over six voices to pick from, and two buttons under them that
  // each open a test: `typeTitle` and `rangeTitle` in voice-range.messages.ts.
  voiceRange: 'Singing Voice Range',
  voiceRangeText:
    'Set your natural singing voice range. This will automatically adjust the default octave for new exercises.',
  findMyVoice: "Don't know? Find my voice",
  fullRangeTest: 'Full range test (advanced)',

  // ── How strict the app is ──
  // The heading over three buttons (tier-selector.messages.ts).
  tier: 'Accuracy Tier',
  tierText:
    'Choose your skill level. Perfect pitch means being within the specified number of cents of the target note.',

  // ── Which part of a note counts ──
  scoring: 'Scoring',
  scoringText:
    "How much of each note counts toward its score. Skipping the start forgives the slide into a note. Picking an accuracy tier above resets this to the tier's own mode.",
  // The setting, and its three choices from the strictest: the whole note
  // counts, its start does not, its start and its end do not. Under the list
  // stands what the one that is chosen does.
  scoreWindow: 'Score window',
  scoreMode: select({
    full: 'Strict',
    settled: 'Standard',
    core: 'Relaxed',
  }),
  scoreModeText: select({
    full: 'The whole note counts, the slide into it included.',
    settled: 'The first 15% of each note (the slide in) is not scored.',
    core: 'The first and last 15% of each note are not scored.',
  }),

  // ── How a pitch is found ──
  pitchAlgorithm: 'Pitch Algorithm',
  pitchAlgorithmText:
    'Select the pitch detection algorithm. YIN is the classic, well-tested choice. MPM (McLeod), the default, handles harmonics better and makes fewer octave errors on complex timbres.',
  // The setting, and the first of its two choices. The second is a name,
  // "MPM (McLeod)".
  algorithm: 'Algorithm',
  yin: 'YIN (Classic)',
  // With MPM alone: how long a piece of sound the app listens to at a time,
  // in samples. Four buttons in a row show the sizes (512, 1K, 2K, 4K).
  bufferSize: 'Buffer Size',
  // The row of buttons, to a screen reader.
  bufferSizeName: 'Buffer size',
  // What each size is good for: the tip of its button, and under the row for
  // the one that is chosen.
  buffer: select({
    '512': 'Lowest latency, less accurate on low notes',
    '1024': 'Low latency, good for higher voices',
    '2048': 'Balanced (recommended)',
    '4096': 'High accuracy, more latency',
  }),

  // ── The microphone's delay ──
  micLatency: 'Microphone Latency',
  micLatencyText:
    'How long your device takes to play a sound and capture one. Once measured, scoring lines your voice up with the reference instead of blaming you for the delay.',
  // The setting: from the speakers out to the microphone and back. A button
  // measures it, the first time or again, and a line under it says how it
  // stands. {delay} is a whole number of milliseconds.
  roundTrip: 'Round-trip offset',
  measure: 'Measure',
  measureAgain: 'Measure again',
  measured: 'Set to {delay} ms for the current input.',
  notMeasured: 'Not measured. Scoring is uncompensated.',

  // ── What counts as singing ──
  // Four sliders, each with its value beside it and a line under it.
  pitchDetection: 'Pitch Detection',
  threshold: 'Detection Threshold',
  thresholdText: 'Lower = stricter pitch detection',
  sensitivity: 'Sensitivity',
  sensitivityText: 'Higher = more responsive to quiet signals',
  confidence: 'Min Confidence',
  confidenceText: 'Minimum confidence to accept a pitch',
  amplitude: 'Min Amplitude',
  amplitudeText:
    'Minimum signal loudness required (applies to all algorithms).',

  // ── Help while one practices ──
  practiceAids: 'Practice Aids',
  // A switch: the key's first note is played before the singer begins. A run
  // is one go through a melody or an exercise.
  tonicAnchor: 'Tonic Anchor Tone',
  tonicAnchorText:
    'Play a reference tone at the start of each run to help lock in to the key',
  // A switch: the clock of src/stores/voice-rest.messages.ts.
  breakReminders: 'Break Reminders',
  breakRemindersText:
    'Count how long you have been singing and prompt you to rest your voice. Only mic-on time counts, and the break only counts down while the mic is off.',
  // While that is on, two numbers of minutes, each with the least and the
  // most it may be, whole numbers: "(5-120)".
  singFor: 'Sing For (minutes)',
  singForText: 'How much singing before a rest is suggested ({least}-{most})',
  restFor: 'Rest For (minutes)',
  restForText: 'How long the break runs once it starts ({least}-{most})',

  // ── How many cents off is how good ──
  // The four names are the grades a note gets, and a field beside each takes
  // the most cents it may be off. `rating` in
  // src/features/practice-intelligence/components/run-cards.messages.ts has
  // the grades as a result says them: use the same four words.
  accuracyBands: 'Accuracy Bands',
  accuracyBandsText: 'Define how many cents off is "Perfect", "Good", etc.',
  perfect: 'Perfect (≤ cents)',
  excellent: 'Excellent (≤ cents)',
  good: 'Good (≤ cents)',
  okay: 'Okay (≤ cents)',

  // ── The same four values again ──
  // One line each, the value in color. They are `threshold` to `amplitude`
  // above, the first without "Detection".
  currentValues: 'Current Values',
  currentThreshold: 'Threshold: {value}',
  currentSensitivity: 'Sensitivity: {value}',
  currentConfidence: 'Min Confidence: {value}',
  currentAmplitude: 'Min Amplitude: {value}',
} as const

export type SettingsPracticeMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at
 * 390 px. What is not listed wraps, or takes the next line of its row.
 *
 *   the choices   `scoreMode` and `yin`, one line in a list, 254 px at every
 *                 width, Inter 500 at 13.6 px (6.9 px a letter); a longer one
 *                 is cut
 *   threshold to amplitude
 *                 at the left of a slider, 163 px, Inter 400 at 13.6 px (7.1);
 *                 past that the value goes under its slider
 *   bufferSize    at the left of the four sizes, 170 px, the same letters
 *   measure, measureAgain
 *                 a button at the right of `roundTrip`, 138 px, Inter 600 at
 *                 13.1 px (6.9); past that it goes under the name
 *   tonicAnchor, breakReminders
 *                 at the left of a switch, 288 px, Inter 400 at 13.6 px (6.7);
 *                 past that the switch goes under it
 */
const BUDGETS = {
  scoreMode: 37,
  yin: 37,
  bufferSize: 24,
  measure: 20,
  measureAgain: 20,
  threshold: 23,
  sensitivity: 23,
  confidence: 23,
  amplitude: 23,
  tonicAnchor: 43,
  breakReminders: 43,
} as const

export const SETTINGS_PRACTICE = /* @__PURE__ */ defineCopy(
  'i18n:settings-practice',
  EN,
  {},
  { budgets: BUDGETS },
)
