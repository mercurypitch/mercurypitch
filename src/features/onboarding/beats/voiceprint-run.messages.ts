// ============================================================
// The singing for a voiceprint, the messages
// ============================================================
//
// TRANSLATOR NOTE. The middle of the website's welcome: about 90 seconds of
// singing in four steps, out of which comes a picture of the voice. Somebody
// who may never have done a vocal exercise slides their voice up, slides it
// down, holds one note and sings back five notes that the page plays. Each
// step is explained first, with a small moving drawing and a sound, and
// waits for "I'm ready". Then a count of four, and the page records. It is
// never a test, and nobody has to strain.
//
// Merc is the small figure who lives on the website, and the one who listens.
//
//   slide, glide   the voice moves from one note to another without a step,
//                  like a siren
//   range          from the lowest to the highest note somebody sings
//   take           one recording of the singer, of a few seconds
//   ooo, ahh       the vowel to sing, written as it sounds: write it as
//                  people of your language write it
//
// `{note}` is a note's name ("A3", "C#4"), never translated.
//
// The Voice Mirror, a page of its own, asks for the same four, and the names
// of the steps come from it: "Glide up", "Glide down", "Hold" and "Match",
// and with them "Note 2 of 5" and "I'm ready"
// (src/features/mirror/mirror-run.messages.ts).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── At the top, small, under a track of four short bars ──
  // Which step this is, of the four. The first also says how long all of
  // them take, and the others say the step's name.
  firstStep: 'Step {n} of {all} · about 90 seconds',
  step: 'Step {n} of {all} · {task}',
  // The fourth, "Match", is left out: `noSlides` below says why.
  stepSkipped: 'Step {n} of {all} · Match skipped',

  // ── While the microphone starts ──
  gettingReady: 'Getting ready',
  waking: 'Waking the microphone…',

  // ── Each step, explained ──
  // Its title, and by its name to a screen reader the moving drawing under
  // it.
  explainTitle: select({
    'glide-up': 'Slide from low to high',
    'glide-down': 'Now the same, downwards',
    hold: 'Hold one note steady',
    match: 'Match five notes',
  }),
  explain: select({
    // "The sweep" is the sound that plays: a siren that rises.
    'glide-up':
      "Listen to the sweep, then do the same on an 'ooo', from as low as you comfortably sing up to as high as you comfortably sing. Never strain: Merc maps your easy range, not your limit.",
    'glide-down': 'High to low this time, one smooth slide.',
    // "Control" is how steady a note stays.
    hold: "Pick any note in the middle of your range and hold it on an 'ahh'. This measures control, not volume: quiet and steady beats loud and wobbly.",
    // "The count" is 4, 3, 2, 1, large on the screen.
    match: "You'll hear a note, then match it after the count.",
  }),
  // A button under the held note: plays one in the middle of the singer's
  // range. While it sounds the button says the second and waits.
  hearNote: 'Hear a note ({note})',
  playing: 'Playing…',

  // ── Each step, sung ──
  // The title while the count runs and while the page records. The two slides
  // have their names here, from the Voice Mirror.
  holdTitle: 'Hold one note',
  matchTitle: 'Match {note}',
  // Under the title.
  sing: select({
    'glide-up': 'Low to high, one smooth slide.',
    'glide-down': 'High to low, one smooth slide.',
    hold: 'Steady as you can.',
    match: 'Match the note you just heard.',
  }),
  // The last step, before the singer's turn: the note sounds.
  listen: 'Listen',
  thisIs: 'This is {note}.',
  // Small, in capitals, while the count runs.
  getReady: 'Get ready',
  // The same place, while the page records, beside a ring that fills with the
  // seconds left.
  recording: 'Recording',
  stopEarly:
    'Done before the count ends? Just stop singing: what Merc heard still counts.',

  // ── Between two steps ──
  // For one second: a word of thanks as the title, and what comes next. By
  // the step that has just been sung.
  doneTitle: select({
    'glide-up': 'Got it.',
    'glide-down': 'Both directions in.',
    hold: 'Nice and steady.',
  }),
  next: select({
    'glide-up': 'Next: the same slide, downwards.',
    'glide-down': 'Next: hold one note.',
    hold: 'Last one: match five notes.',
  }),
  // In place of the last of them, when no note was heard in the slides: the
  // five notes would be chosen from the singer's range, and there is none.
  noSlides: "Merc couldn't hear your slides",
  noSlidesWhy:
    'The five notes are pitched from your range, so this run skips them.',

  // ── At the end ──
  reading: 'Reading your voice…',
} as const

export type VoiceprintRunMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 px,
 * where a line is 346 px wide.
 *
 *   firstStep,     one line of Inter 600 at 11.5 px in capitals, 1.6 px apart
 *   step,          (8.8 px a character), which holds 39 with the numbers and
 *   stepSkipped    the step's name in it. The longest name has 24
 *   getReady,      one line of the same
 *   recording
 *   hearNote,      a button on one line of 296 px, Inter 500 at 14.7 px (7.5),
 *   playing        the note among it
 *   holdTitle,     one line of Outfit 600 at 24 px (11), the note among it. A
 *   matchTitle     second pushes the count under it down
 */
const BUDGETS = {
  firstStep: 45,
  step: 32,
  stepSkipped: 45,
  getReady: 39,
  recording: 39,
  hearNote: 42,
  playing: 39,
  holdTitle: 31,
  matchTitle: 34,
} as const

export const VOICEPRINT_RUN = /* @__PURE__ */ defineCopy(
  'i18n:voiceprint-run',
  EN,
  {},
  { budgets: BUDGETS },
)
