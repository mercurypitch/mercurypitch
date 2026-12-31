// ============================================================
// Merc's lines in Long note, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble, and in the chip over the
// lantern, in Long note: a room where the singer holds one note as long
// and as steadily as they can, and a lantern fills with light. 12 seconds
// on the note fill it halfway (the goal); past that, its top fills as far
// as the voice stays steady. Merc speaks English only: where he says a
// line aloud (the room's opening lines), his English recording plays while
// his bubble shows your translation, like a subtitle. So keep each line
// close to its English: a singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice is doing and what to do about it. Never about the singer, and
// no "wrong", "failed" or "bad": the lines are about the sound.
//
//   hold         sing one note and stay on it
//   sharp, flat  sung a little over, or a little under, the note: not the
//                written sharp and flat signs
//   the light    what fills the lantern while the voice is on the note
//   the top      the lantern's upper half, which fills past 12 seconds
//   the brim     the lantern's top edge: full to the brim is completely
//                full
//   steady       how little the voice wavers on the note; only the lines
//                marked so call a voice steady
//
// `{note}` is always a note's name ("A3", "C#4"), never translated.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens, and after a take is stopped (said aloud) ──
  // The first is also the Warm-up's cue, which plays the same recording.
  introBreathe: 'Breathe in, then hold your note.',
  introEasy: 'Hold your note for as long as it feels easy.',
  introFills: 'Hold your note. The light fills while you stay on it.',
  // No note picked yet: the singer picks one by singing it (said aloud).
  anyEasy: "Sing any note that sits easy. I'll find it.",
  anyFollow: "Start on a note that feels easy. I'll follow.",

  // ── While the mic listens for the note ──
  listenReady: "Whenever you're ready. I'm listening.",
  listenBreathe: 'Take a breath, then sing {note}.',

  // ── In the chip while the note is held ──
  // One line each, about as long as the English: the chip must not wrap.
  // On the note: the first time, and every time after a break.
  lockHold: 'On {note}. Hold it there.',
  lockRight: 'Right on {note}.',
  // The singer's own note, named as Merc catches it.
  foundHold: 'Got it: {note}. Now hold it.',
  foundThere: '{note} it is. Hold it there.',
  // On the note a while, and steady (these call the voice steady).
  steadyKeep: 'Steady. Keep it there.',
  steadyNice: 'Nice and steady.',
  // A little over the note: come down.
  sharpTouch: 'A little sharp. Come down a touch.',
  sharpEase: 'Sharp. Ease down.',
  // A little under the note: come up.
  flatTouch: 'A little flat. Come up a touch.',
  flatLift: 'Flat. Lift a little.',
  // A semitone or more away, or back after a gap.
  breakOff: 'Off the note. Find {note} again.',
  // The goal: 12 seconds on the note fill the lantern halfway.
  fullKeepGoing: '12 seconds, half full. Keep going for the top.',
  fullHalfway: 'Halfway there. Stay on it to fill the top.',
  // Past the goal, on the note, the top filling: a steady voice (these
  // call the voice steady),
  topSteady: 'Steady. The top is filling.',
  topRising: 'Nice and steady. The top is filling.',
  // and any other voice on the note.
  topFilling: 'On the note. The top is filling.',
  topStay: 'Still on the note. The top is filling.',
  // The top has filled as far as this voice's steadiness lets it.
  topSteadier: 'The top needs a steadier note.',
  topStill: 'On the note. Hold it stiller for the top.',
  // The top is full too.
  brimLetGo: 'Full to the top. You can let go now.',
  brimGo: 'Full to the brim. Let go when you like.',

  // ── After the take ──
  // The longest hold on this note yet.
  bestNote: 'New best on {note}!',
  bestLongest: "That's your longest {note} yet.",
  // Short of the goal.
  resultAgain: 'Nice hold. Another?',
  resultTwelve: 'Nice hold. 12 seconds on the note fill it halfway.',
  // Past the goal, steady enough for the top, but the note ended first.
  resultLonger: 'Past 12 seconds on {note}. Hold on longer for the top.',
  resultHoldLonger: 'Hold {note} longer and the top fills too.',
  // Past the goal, not steady enough for the top, however long it went on.
  resultSteadier: 'Past 12 seconds on {note}. A steadier note fills the top.',
  resultStiller: 'Hold {note} stiller to fill more of the top.',
  // The top filled as well.
  resultBrimOn: 'Full to the brim on {note}.',
  resultTop: 'You filled it to the top on {note}.',
  // The take ended without ever finding the note; the mic is closed.
  missedHear: 'Tap {note} to hear it, then go again.',
  missedNever: 'Never quite on {note}. Hear it, then go again.',
  // Again, after a take.
  againFresh: 'Same note, fresh breath.',
  againTwo: 'Round two. Breathe in first.',

  // ── At rest ──
  // Merc dozes: a note wakes him.
  sleepWake: 'Sing {note} to wake me.',
  sleepAny: 'Sing any note to wake me.',
  // A minute with no voice: the mic closed.
  restQuiet: 'No voice for a minute, so the mic is off. Tap it to sing.',
  restAgain: 'Mic off after a quiet minute. Tap it to go again.',
  // The singer left the app mid-hold: the take was dropped.
  leftStopped: 'The note stopped when you left. Tap the mic to go again.',
} as const

export type LongNoteMercMessages = typeof EN

/**
 * The longest line the chip over the lantern holds on one line at 390 px,
 * measured in a store-contents build: 323.7 px in Inter 600 at 14 px (7.03
 * px a character, the wider of an English and a Spanish sample). Every line
 * the chip can say while the note is held has it; the others are said in
 * Merc's bubble, which wraps. `{note}` is counted as written, longer than
 * any note's name.
 */
const CHIP = 46

const BUDGETS = {
  lockHold: CHIP,
  lockRight: CHIP,
  foundHold: CHIP,
  foundThere: CHIP,
  steadyKeep: CHIP,
  steadyNice: CHIP,
  sharpTouch: CHIP,
  sharpEase: CHIP,
  flatTouch: CHIP,
  flatLift: CHIP,
  breakOff: CHIP,
  fullKeepGoing: CHIP,
  fullHalfway: CHIP,
  topSteady: CHIP,
  topRising: CHIP,
  topFilling: CHIP,
  topStay: CHIP,
  topSteadier: CHIP,
  topStill: CHIP,
  brimLetGo: CHIP,
  brimGo: CHIP,
} as const

export const LONG_NOTE_MERC = /* @__PURE__ */ defineCopy(
  'i18n:long-note-merc',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
  { budgets: BUDGETS },
)
