// ============================================================
// The Karaoke room's score card, the messages
// ============================================================
//
// TRANSLATOR NOTE. When a song sung with the microphone on comes to its end,
// or the singer stops it, a card says how it went: a grade, a percentage,
// and what the singer hit. Under that it says what became of the recording
// of their voice, which waits in the device's memory until they choose.
//
//   replay               that recording, to listen to again
//   dry                  the voice alone, with no music and no effect on it,
//                        as a recording studio says it
//   take                 one go at singing the song, as in a studio
//   Keep                 save the take on this device, in Hear Yourself
//   Hear Yourself        the name of the place that holds the kept takes, to
//                        listen to again: write it the same way in every line
//   samples              the moments the app listened at, many a second: not
//                        a piece of music
//   private              the recording never leaves the device
//
// The grades are the letters S, A, B, C and D, S the best, and stay as they
// are. The numbers stand beside their labels: "5/12" before `notesHit`,
// "40/100" before `inTune` and "±62¢" before `deviation`.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The card ──
  // Its name to a screen reader, and its cross.
  title: 'Karaoke score',
  closeScore: 'Close score',
  // Under the letter: what the grade means.
  verdict: select({
    S: 'Superb',
    A: 'Great take',
    B: 'Good take',
    C: 'Getting there',
    D: 'Keep practicing',
  }),
  // Instead of the grade, the percentage and the pills, for a run nobody can
  // be scored on, and why: the speakers came in louder than the singer, or
  // next to nothing did.
  noScore: 'No score this time',
  noScoreWhy: select({
    song: 'The microphone heard the song more than you. Headphones fix that.',
    little:
      'The microphone heard very little singing. Get closer, or sing a bit longer.',
  }),
  // Under the percentage.
  accuracy: 'pitch accuracy',
  // Three pills, each after its number.
  notesHit: 'notes hit',
  inTune: 'samples in tune',
  deviation: 'avg deviation',
  // The buttons. The first is `keep` once the replay is ready; `preparing`
  // and `keeping` are what it says while it waits, `kept` once it is done.
  preparing: 'Preparing replay',
  keep: 'Keep in Hear Yourself',
  keeping: 'Keeping take',
  kept: 'Kept in Hear Yourself',
  // The other button: with a replay to keep, and without one.
  notNow: 'Not now',
  close: 'Close',

  // ── What became of the replay ──
  // The heading over one of the lines below.
  replayHeading: 'Private voice history',
  // In the order they come: made ready, ready, being kept, kept.
  replayPreparing: 'Preparing your private microphone replay on this device.',
  replayReady:
    'Dry microphone audio is ready. Nothing is saved until you keep it.',
  replayKeeping: 'Keeping this take in Hear Yourself on this device.',
  replayKept: 'Kept in Hear Yourself. The song audio was not stored.',
  // Keeping it failed: the replay is still there to try again.
  replayNotKept:
    'The take could not be kept. Your temporary replay is still ready.',
  replayNoSpace: 'This device does not have enough local space for the take.',
  // There is no replay, and why. The score stands all the same.
  replayUnsupported: select({
    phone:
      'Pitch scoring worked, but this phone cannot prepare an audio replay.',
    iPad: 'Pitch scoring worked, but this iPad cannot prepare an audio replay.',
    tablet:
      'Pitch scoring worked, but this tablet cannot prepare an audio replay.',
  }),
  replayNotStarted:
    'The microphone replay could not start. Your score still works.',
  replayEmpty:
    'Your score is safe, but no replay audio was captured. Check the selected microphone and try again.',
  replayUnreadable: select({
    phone:
      'Your score is safe, but the replay could not be prepared on this phone.',
    iPad: 'Your score is safe, but the replay could not be prepared on this iPad.',
    tablet:
      'Your score is safe, but the replay could not be prepared on this tablet.',
  }),
  // A notice, once the take is in Hear Yourself.
  takeKept: 'Voice take kept in Hear Yourself on this device.',
} as const

export type KaraokeScoreMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. The card is 300.6 px wide inside.
 *
 *   verdict       under the letter, on one line: Inter 600 at 16.8 px in
 *                 capitals, 0.34 px apart (10.59 px a character)
 *   noScore       in the verdict's place
 *   accuracy      under the percentage, on one line: Inter 400 at 14.4 px
 *                 (7.11)
 *   notesHit, inTune, deviation
 *                 a pill never wraps, and holds its icon and its number:
 *                 238.2 px of Inter 400 at 14.4 px (7.11) less the number at
 *                 its widest, 61.4 px ("128/140"), 80 px ("1240/2600") and
 *                 55 px ("±1200¢")
 *   preparing, keep, keeping, kept
 *                 the first button: 255.8 px of Inter 700 at 14.72 px (7.75).
 *                 Within 22 characters it keeps its width as its words change.
 *                 Italian's 33 for `keep` are 239.8 px, and Croatian's 33 for
 *                 `kept` 240.6 px
 *   notNow, close the other button, under it: 253.8 px in the same font
 *   replayHeading over the replay's line: 266.6 px of Inter 750 at 10.88 px
 *                 in capitals, 1.31 px apart (7.98)
 *
 * The lines about the replay wrap, and so do those of noScoreWhy.
 */
const BUDGETS = {
  verdict: 27,
  noScore: 27,
  accuracy: 42,
  notesHit: 24,
  inTune: 22,
  deviation: 24,
  preparing: 32,
  keep: 33,
  keeping: 32,
  kept: 33,
  notNow: 32,
  close: 32,
  replayHeading: 33,
} as const

export const KARAOKE_SCORE = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-score',
  EN,
  {
    es: () => import('./karaoke-score.messages.es'),
    de: () => import('./karaoke-score.messages.de'),
    fr: () => import('./karaoke-score.messages.fr'),
    it: () => import('./karaoke-score.messages.it'),
    hr: () => import('./karaoke-score.messages.hr'),
  },
  { budgets: BUDGETS },
)
