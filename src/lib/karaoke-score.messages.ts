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
//   Hear Yourself        the app's room where kept takes are listened to:
//                        write it as that room's own name is written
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

export const KARAOKE_SCORE = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-score',
  EN,
  {},
)
