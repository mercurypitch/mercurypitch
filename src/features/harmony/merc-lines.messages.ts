// ============================================================
// Merc's lines in Harmony, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in Harmony. Merc speaks
// English only: where he says a line aloud (the room's opening lines and
// its result lines), his English recording plays while his bubble shows
// your translation, like a subtitle. So keep each line close to its
// English: a singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it.
//
//   my line, his line   the melody Merc sings, his teal lamps
//   yours               the harmony the singer sings, the gold lamps
//   a third             the interval between the two lines, as a
//                       musician names it
//   Learning            a level's name, as the level control shows it
//
// `{from}` is Merc's note and `{note}` the harmony's at the note that
// missed ("B3", "D4"): note names, never translated. A missed line has a
// case for each way the harmony sits from his line: `above` and `below`.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens (said aloud) ──
  introThird: 'I sing my line. You sing it a third higher.',
  introLamps: 'My line is the teal lamps. Yours is the gold, a third above.',
  // At Learning, where Merc sings the harmony too before the singer's turn.
  introBoth: 'I sing my line, then yours. Then you sing yours, a third above.',
  // Sung together, in headphones.
  introTogether: 'Headphones on. I sing my line, then we sing it together.',
  introBothTogether:
    'Headphones on. I sing my line, then yours. Then we sing them together.',

  // ── Before each line (shown only) ──
  callFirst: 'My line first. Then yours, a third up.',
  callBoth: 'My line, then yours. Then you sing it.',
  // A line whose harmony sits a third below his (Professional).
  callBelow: 'This one goes under me. Yours is a third down.',
  callTogether: 'My line first. Then sing yours with me.',
  callBothTogether: 'My line, then yours. Then sing yours with me.',

  // ── After a line sung in harmony (shown only) ──
  landedHarmony: 'In harmony. Next line.',
  landedThird: 'Every note a third above.',
  landedBelow: 'Every note a third below.',

  // ── After a missed note (shown only): he sings his note, then the
  // harmony's, the third above or below it ──
  missedListen: select({
    above: 'Not quite. Listen: {from}, then {note} above it.',
    below: 'Not quite. Listen: {from}, then {note} below it.',
  }),
  // The voice stayed under the harmony's note.
  shortOf: select({
    above: 'Short of it. Listen: {from}, then {note} above it.',
    below: 'Short of it. Listen: {from}, then {note} below it.',
  }),
  // The voice went past it.
  overPast: select({
    above: 'Past it. Listen: {from}, then {note} above it.',
    below: 'Past it. Listen: {from}, then {note} below it.',
  }),
  // Nothing was heard on that note.
  silentLine: select({
    above: "I didn't hear that note. Listen: {from}, then {note} above it.",
    below: "I didn't hear that note. Listen: {from}, then {note} below it.",
  }),

  // ── At the result (said aloud) ──
  allHarmony: 'Every line in harmony. When it feels easy, try the next level.',
  // The same at the last level, which has no next one: his first sentence
  // alone, cut from the same take.
  allHarmonyLast: 'Every line in harmony.',
  mostHarmony: 'A good run. Tap a line to hear it in two voices.',
  someHarmony: 'Hear my note, then find the third from it before you sing.',
  noneLearning:
    'Harmony takes a few runs. At Learning, I sing your line first.',
  // A run better than the singer's best at this level.
  bestNew: 'A new best at this level.',
  // No voice heard in the whole run.
  silentRun: "I didn't hear a voice that run. Tap the mic when you're ready.",
} as const

export type HarmonyMercMessages = typeof EN

export const HARMONY_MERC = /* @__PURE__ */ defineCopy(
  'i18n:harmony-merc',
  EN,
  {
    es: () => import('./merc-lines.messages.es'),
    de: () => import('./merc-lines.messages.de'),
    fr: () => import('./merc-lines.messages.fr'),
    it: () => import('./merc-lines.messages.it'),
    hr: () => import('./merc-lines.messages.hr'),
  },
)
