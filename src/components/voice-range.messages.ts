// ============================================================
// The singer's voice type, and the two tests that find it, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Settings, under "Singing Voice Range", a singer says how
// high or low their voice sits, so that exercises and songs suit it. There are
// six voices to pick from. Somebody who does not know theirs has two tests,
// each in a small window of its own: a quick one that listens to one steady
// note, and a full one that listens to three short takes and measures the
// lowest and the highest note.
//
// A take is one recording of a few seconds. "Preset" is the setting a voice
// type stands for. The six voices have their names from
// src/lib/voice-names.messages.ts. Notes (C4, A5) are written alike in every
// language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The six voices to pick from ──
  // What the six buttons are together, to a screen reader.
  voices: 'Singing voice range',
  // The second button has less room than the name "Mezzo-soprano" takes, so
  // it stands there cut short.
  mezzo: 'Mezzo',
  // The tip of each button: how high the voice sits among the voices of women
  // or of men, and its lowest and highest note.
  voiceTip: select({
    soprano: 'High Female Voice (C4-C6)',
    'mezzo-soprano': 'Mid-High Female Voice (A3-A5)',
    alto: 'Low Female Voice (F3-F5)',
    tenor: 'High Male Voice (C3-C5)',
    baritone: 'Mid Male Voice (G2-G4)',
    bass: 'Low Male Voice (E2-E4)',
  }),

  // ── The voice, from what was sung before ──
  // A wide button over the six, for somebody who has sung ten notes here or
  // more, and its tip. {n} is how many. A press looks for the voice in them,
  // and the button then says what came of it: nothing clear, or the voice.
  // {voice} is one of the six in small letters, as inside a sentence, and
  // {notes} the lowest and the highest note with a dash between them.
  detect: plural({ other: 'Auto-Detect ({n} notes)' }),
  detectTip: 'Auto-detect from your singing history',
  detectUnclear: plural({ other: 'Not enough data ({n} notes)' }),
  detected: 'Auto: {voice} ({notes})',

  // ── The quick test ──
  // The window's name to a screen reader, and its title, which Voice Mirror
  // says on a button (`start` in mirror-start.messages.ts).
  typeName: 'Voice type detector',
  typeTitle: 'Find My Voice Type',
  // It waits for the browser to give it the microphone.
  typeWaiting: 'Allow microphone access so we can hear your voice…',
  // What to do. {ah} is the sound to sing, in bold, and stands in the next
  // message with its quotation marks: write it as people of your language
  // write it.
  steady: 'Sing a steady {ah}',
  ah: '"Ah"',
  // Under it, one line that changes with what the microphone hears: nothing
  // yet, too little, and a note. {note} is the note of the moment, "A4".
  ready: "Whenever you're ready, sing a comfortable, steady note.",
  louder: 'A little louder, and hold a clear note…',
  holdSteady: 'Hearing {note}. Hold it steady…',
  // The result: the note the voice sat at, in three sentences, for the lowest
  // voice, the four in the middle and the highest. {note} is "E3" or "C5".
  around: select({
    below: 'We heard you around {note} or lower!',
    near: 'We heard you around {note} area!',
    above: 'We heard you around {note} or higher!',
  }),
  // Over the name of one of the six voices.
  likely: 'Based on your comfortable pitch, your likely voice type is:',
  // The full test is `rangeTitle` below, and the heading in Settings that it
  // stands under is "Singing Voice Range" (`voiceRange` in
  // settings-practice.messages.ts): write both as they stand there.
  precise:
    'Want a precise low-to-high measurement? Run the Full Vocal Range Test in Settings → Singing Voice Range.',

  // ── The full test ──
  // The window's name to a screen reader, and its title.
  rangeName: 'Full vocal range test',
  rangeTitle: 'Full Vocal Range Test',
  rangeLead: 'Measure your true range',
  takes:
    'Three short takes: glide up, glide down, and hold a note. We measure the lowest and highest notes you can actually sustain and match them against the classical voice types.',
  onDevice: 'Everything runs on this device, and the sound stays here.',
  start: 'Start the test',
  // The three takes: a name, which stands in a row with the other two and
  // once more as a heading, and what to do. A glide slides from one note to
  // another without a step; the siren is an ambulance's. Voice Mirror asks for
  // the same three and has their names in five languages (`task` and
  // `holdCard` in mirror-run.messages.ts): take them, they fit.
  glideUp: 'Glide up',
  glideUpHow:
    'Start at your lowest comfortable note and slide smoothly up to your highest, like a slow siren.',
  glideDown: 'Glide down',
  glideDownHow:
    'Now start high and slide smoothly all the way down to your lowest comfortable note.',
  hold: 'Hold a note',
  holdHow: 'Finally, hold one comfortable note steadily for a few seconds.',
  // Under them, one line that changes with what the microphone hears: nothing
  // yet, singing without a clear note, and a note.
  waiting: "Start whenever you're ready. We begin recording when we hear you.",
  keepGoing: 'Keep going…',
  hearing: 'Hearing {note}. Keep going…',
  // The result: how far it is from the lowest note to the highest. {n} counts
  // semitones, twelve to an octave. The first is for less than an octave.
  span: plural({
    one: 'You sustained a span of {n} semitone.',
    other: 'You sustained a span of {n} semitones.',
  }),
  spanOctave: plural({
    other: 'You sustained a span of {n} semitones, more than an octave.',
  }),
  spanTwoOctaves: plural({
    other: 'You sustained a span of {n} semitones, over two octaves!',
  }),
  // Over the name of a voice.
  overlaps: 'Your range overlaps most with:',
  // For less than an octave.
  narrow:
    'That span looks narrow. Try again and push a little further at both ends for a truer picture.',
  // It heard too little.
  unclear: "We couldn't get a clear reading",
  unclearMore:
    'We need a few seconds of clear, sustained singing per take. Find a quiet spot, sing out comfortably, and give it another go.',

  // ── The buttons at the end of both tests, and no microphone ──
  again: 'Try Again',
  // It sets the voice that the test found.
  apply: 'Use This Preset',
  noMic: "We couldn't access your microphone",
  noMicMore: 'Allow microphone access in your browser, then try again.',
  // To allow it in the browser and try once more.
  retry: 'Allow & retry',
} as const

export type VoiceRangeMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app at 390 px
 * wide:
 *
 *   mezzo      one of three columns of the same width, 91 px inside, of Inter
 *              600 at 12.8 px (7.6 px a letter). A longer name makes its own
 *              column wider than the other two
 *   the titles   272 px beside the cross, of Inter 600 at 17.6 px (9)
 *   start, retry   246 px of Inter 600 at 15.2 px (7.6)
 *   again, apply   side by side in the same letters, 201 px for the two.
 *              English fits with 15 px to spare. A longer language has two
 *              lines in each, and these are the longest of which two lines
 *              hold both. At 360 px the longest word of the one and the
 *              longest of the other have 172 px together, 20 letters
 */
const BUDGETS = {
  mezzo: 12,
  typeTitle: 30,
  rangeTitle: 30,
  start: 32,
  retry: 32,
  again: 19,
  apply: 23,
} as const

export const VOICE_RANGE = /* @__PURE__ */ defineCopy(
  'i18n:voice-range',
  EN,
  {},
  { budgets: BUDGETS },
)
