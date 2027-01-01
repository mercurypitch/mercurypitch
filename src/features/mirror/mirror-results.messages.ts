// ============================================================
// Voice Mirror, the messages: the results
// ============================================================
//
// TRANSLATOR NOTE. What a visitor reads after they have sung for Voice
// Mirror: the numbers it measured, in plain words, their voiceprint (a
// picture they can send to friends) and their voice twin (a famous singer
// whose type of voice is theirs). It is honest and kind: a low number is a
// place to start from, never a fault, and nothing here says what a voice is
// worth.
//
//   accuracy      how close to the notes they sang, from 0 to 100
//   steadiness    how still they held one note, from 0 to 100
//   vibrato       the fast, small swing of a held note, up and down
//   semitone      the step from one piano key to the very next
//   cents         hundredths of a semitone, and nothing to do with money
//   flat, sharp   a little too low, a little too high
//   Hz, ms, s     swings a second, milliseconds, seconds. Never translated
//
// The names of the readings, what is painted on the picture and what goes
// with it to a friend are in src/lib/voiceprint.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The two scores ──
  // Under accuracy: five lamps, one for each note the visitor sang back.
  // When a pointer rests on one: which note it was and how it went, from the
  // best to a take with no note in it.
  lamp: select({
    bullseye: '{note}: bullseye',
    hit: '{note}: hit',
    close: '{note}: close',
    miss: '{note}: miss',
    'no-voice': '{note}: no note heard',
  }),
  // Then how many of them were close. The second sentence follows where they
  // were fewer than three.
  hits: plural({
    other: 'You hit {hits} of {n} targets within a third of a semitone.',
  }),
  baseline: "That's a trainable skill, and this is the honest baseline.",
  // How long the voice took to reach a note: it slid up to it from below, or
  // it was there at once.
  scoop: 'You scoop ~{ms} ms into notes. Try landing the pitch directly.',
  onset: 'Clean onset: you settle in ~{ms} ms.',
  // Under steadiness: how far the held note slid each second, down or up, and
  // how far it shook, in cents.
  driftFlat: plural({
    other:
      'Your hold drifted ~{drift} cents/sec flat with ±{n} cents of wobble.',
  }),
  driftSharp: plural({
    other:
      'Your hold drifted ~{drift} cents/sec sharp with ±{n} cents of wobble.',
  }),
  // How fast and how wide the held note swung, where it did.
  vibratoIs: plural({
    other:
      "Vibrato {rate} Hz, ±{n} cents. That's a feature, not scored against you.",
  }),
  // In place of the picture's range: the voice slid over too few notes.
  noRange:
    "We couldn't map a range this time. A quieter room usually fixes it.",

  // ── The picture, and the voice twin on its back ──
  // The picture's name to a screen reader: what it shows, with the range, the
  // span in semitones and the scores it has, a comma between two of them.
  // Without a range, `voiceprint` alone.
  voiceprintSays: 'Your voiceprint: {readings}',
  semitones: plural({ one: '{n} semitone', other: '{n} semitones' }),
  score: select({
    accuracy: 'accuracy {score}',
    steadiness: 'steadiness {score}',
  }),
  voiceprint: 'Your voiceprint',
  // The picture is a button that turns over: what a tap does.
  reveal: 'Reveal your voice twin',
  showVoiceprint: 'Show your voiceprint',
  // Under it, before the first tap and once the famous singer is shown.
  tapToMeet: 'tap to meet your voice twin',
  flipBack: 'flip back',
  // A small label under the famous singer, and what it says when a pointer
  // rests on it.
  typeAndTwin: '{type} · like {singer}',
  onlyAHint:
    'A playful range match. Voice type and the legend you overlap with depend on more than range, so it stays a hint.',

  // ── The range test's own answer ──
  // Over the picture, for somebody who came for their range or their type of
  // voice: small, then very large with two notes ("C3-D5"), then what the
  // span is and which type of voice it covers most.
  rangeResult: 'Vocal range result',
  yourRange: 'Your vocal range: {notes}',
  closest: 'closest overlap: {type}',
  rangeNote:
    'The voice-type overlap is a broad guide, not a verdict; comfortable tessitura and tone matter too. Accuracy and steadiness follow below.',

  // ── The buttons ──
  // The first two send the picture, the second with the famous singer on it.
  // Each button's line is what it says when a pointer rests on it.
  share: 'Share voiceprint',
  shareHint: 'Share the clean voiceprint card',
  shareTwin: 'Share with twin',
  shareTwinHint: "Share the card with your twin's portrait behind the data",
  copyLink: 'Copy link',
  copyLinkHint: 'Copy a link that opens this voiceprint',
  openApp: 'Open MercuryPitch',
  options: 'Options',
  startOver: 'Start over',
  // At the foot.
  saved: 'Saved on this device. Come back any time to see your delta.',

  // ── The options of the picture ──
  // A sheet with switches, each with what it does under its name, and two
  // buttons. A story is a tall picture for a phone's whole screen.
  optionsTitle: 'Card options',
  closeOptions: 'Close card options',
  trace: 'Pitch trace',
  traceHint: 'Draw the glide of your voice across the card.',
  story: 'Story format',
  storyHint: 'Export tall 9:16 for stories instead of square.',
  twinTrace: 'Trace on twin',
  twinTraceHint: 'Off keeps your twin’s face clean.',
  twinData: 'Data on twin',
  twinDataHint: 'Show range, accuracy and steadiness instead of the caption.',
  copyCard: 'Copy card image',

  // ── Free Sing ──
  // Somebody sang anything they liked for up to 40 seconds. The name of that,
  // painted in capitals at the top of the picture.
  freeSing: 'Free Sing',
  // The range they used, two notes, stands large at the top of the results
  // with this small beside it.
  inUse: 'in use',
  // The note they came back to most, and the part of their range they sang
  // in most ("A3-E4").
  livesAround: 'You live around {note} · comfortable middle {notes}',
  // Three small headings, each with its line.
  breath: 'Breath',
  style: 'Style',
  vibrato: 'Vibrato',
  // How long they sang on one breath, in the middle and at the longest, then
  // one of two sentences about it.
  phrases: plural({
    one: '{n} phrase: median {median} s, longest {longest} s.',
    other: '{n} phrases: median {median} s, longest {longest} s.',
  }),
  breathSays: select({
    solid: 'Solid breath support.',
    building: 'Breath support to build on.',
  }),
  // How they moved from note to note.
  styleSays: select({
    mover: "You're a mover: lots of melodic motion.",
    sustainer: "You're a sustainer: you live in held notes.",
    both: 'You balance held notes and melodic motion.',
  }),
  vibratoFree: plural({
    other:
      "{rate} Hz, ±{n} cents on your longest note. That's a feature worth keeping.",
  }),
  shareMine: 'Share my voiceprint',
  copy: 'Copy',
  copyHint: 'Copy the voiceprint image to the clipboard',
  singAgain: 'Sing again',
  // Nothing in the take could be measured.
  notEnough: "We couldn't hear enough",
  quieterRoom: 'A quieter room (or singing a little louder) usually fixes it.',
} as const

export type MirrorResultsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where a line is 350 px
 * wide. Found by drawing English and Spanish in the web build. The page draws
 * in the device's own font: here Inter. Buttons that do not fit side by side
 * go one under the other, so each has a line to itself.
 *
 *   semitones,      one line of a chip with " · " between, 400 at 14.4 px
 *   closest         (6.9 px a character), 43 together: `{type}` is five
 *                   letters there ("Tenor"). "Mezzo-soprano" takes a second
 *                   line in English too
 *   tapToMeet       400 at 15.2 px (7.3 px)
 *   flipBack        400 at 14.4 px
 *   typeAndTwin     the same, 43. The type and the singer are 28 of them at
 *                   the most ("Mezzo-soprano", "Whitney Houston"), 14 more
 *                   than written
 *   rangeResult     400 at 13.6 px in capitals, 1.9 px apart (10 px)
 *   yourRange       two lines of 700 at 32 px (15.8 px). Two sharps
 *                   ("C#3-D#5") are as long as `{notes}`
 *   share,          a button, 600 at 18.9 px, with its sign (9.2 px)
 *   shareTwin
 *   copyLink,       a button, 600 at 14.7 px, with its sign (7.2 px).
 *   options,        `openApp` is under Free Sing's results at 16.8 px too
 *   openApp         (8.2 px)
 *   shareMine,      a button there, 600 at 16.8 px. The first two have a
 *   copy,           sign
 *   singAgain,
 *   startOver
 *   optionsTitle    the sheet's title, 600 at 16.3 px, 352 px wide (7.8 px)
 *   trace, story,   beside a switch, 400 at 15.2 px, 242 px wide
 *   twinTrace,
 *   twinData
 *   traceHint       and the three like it: two lines under that, 400 at
 *                   12.5 px (6 px)
 *   copyCard        a button on the sheet, 400 at 14.7 px (7.1 px)
 *   freeSing        painted on the picture, 600 at 46 px in capitals, 960 px
 *                   wide with the star before it (30 px). A longer one is
 *                   painted smaller
 *   inUse           beside two notes, 500 at 17.6 px (8.5 px)
 *   breath, style,  700 at 18.4 px (9.1 px)
 *   vibrato
 *   notEnough       two lines of 700 at 27.2 px (13.4 px)
 */
const BUDGETS = {
  semitones: 14,
  closest: 28,
  tapToMeet: 43,
  flipBack: 46,
  typeAndTwin: 29,
  rangeResult: 34,
  yourRange: 41,
  share: 23,
  shareTwin: 22,
  copyLink: 38,
  options: 38,
  openApp: 29,
  shareMine: 29,
  copy: 29,
  singAgain: 33,
  startOver: 33,
  optionsTitle: 38,
  trace: 32,
  story: 32,
  twinTrace: 32,
  twinData: 32,
  traceHint: 79,
  storyHint: 79,
  twinTraceHint: 79,
  twinDataHint: 79,
  copyCard: 40,
  freeSing: 31,
  inUse: 18,
  breath: 37,
  style: 37,
  vibrato: 37,
  notEnough: 45,
} as const

export const MIRROR_RESULTS = /* @__PURE__ */ defineCopy(
  'i18n:mirror-results',
  EN,
  {
    es: () => import('./mirror-results.messages.es'),
    de: () => import('./mirror-results.messages.de'),
    fr: () => import('./mirror-results.messages.fr'),
    it: () => import('./mirror-results.messages.it'),
    hr: () => import('./mirror-results.messages.hr'),
  },
  { budgets: BUDGETS },
)
