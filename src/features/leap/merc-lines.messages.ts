// ============================================================
// Merc's lines in Leap, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in Leap. Merc speaks
// English only: where he says a line aloud (the room's opening lines and
// its result lines), his English recording plays while his bubble shows
// your translation, like a subtitle. So keep each line close to its
// English: a singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it.
//
//   a ledge      a note, drawn as a ledge at its height; Merc stands on
//                his, the target is the far one
//   a leap       the jump from his note to the target
//   the lantern  the light on the far ledge, lit when the voice lands
//   Learning     a level's name, as the level control shows it
//
// `{leap}` is the leap's name as its lamp shows it, at the start of a
// sentence ("Up a fifth"); `{size}` its size alone ("fifth"). `{song}` is
// the short title of a song that opens on that leap ("Twinkle, Twinkle"),
// `songShort` in leap.messages.ts. `{from}` is Merc's note and `{note}` the
// target ("G3", "D4"): note names, never translated. A missed line has a
// case for each way the leap goes: `up` and `down`.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens (said aloud) ──
  introLedges:
    'I sing a note and name a leap. Sing my note, then leap to the far ledge.',
  introLantern:
    "Each note is a ledge. Sing mine, then leap: the lantern lights when you're there.",
  // At Learning, where Merc sings both notes and the singer matches them.
  introMatch: "I'll sing both notes of each leap. Sing them back to me.",

  // ── As he calls a leap (shown only) ──
  // A leap a song opens on.
  callSong: "{leap}: the leap that opens {song}. Here's my note.",
  // The same at Learning, where he sings both notes first.
  callMatch: '{leap}, as {song} opens. Both notes, then you.',
  // A leap with no song.
  callPlain: "{leap}. Here's my note.",

  // ── After a leap landed (shown only) ──
  landedOn: 'Landed on {note}.',
  landedLeap: 'That was the {size}. Next leap.',
  // A leap a song opens on.
  songOpens: "That's the {size}, the way {song} opens.",
  songLanded: 'Landed. {song} starts on that leap.',

  // ── After a missed leap (shown only): he sings his note, then the
  // target, up or down from it ──
  missedListen: select({
    up: 'Not quite. Listen: {from}, up to {note}.',
    down: 'Not quite. Listen: {from}, down to {note}.',
  }),
  // The voice stopped short of the target.
  shortOf: select({
    up: 'Short of it. Listen: {from}, up to {note}.',
    down: 'Short of it. Listen: {from}, down to {note}.',
  }),
  // The voice went past it.
  overPast: select({
    up: 'Past it. Listen: {from}, up to {note}.',
    down: 'Past it. Listen: {from}, down to {note}.',
  }),
  // Nothing was heard.
  silentLeap: select({
    up: "I didn't hear you. Sing my note, then leap. Listen: {from}, up to {note}.",
    down: "I didn't hear you. Sing my note, then leap. Listen: {from}, down to {note}.",
  }),

  // ── At the result (said aloud) ──
  allLanded: 'Every leap landed. When it feels easy, try the next level.',
  // The same at the last level, which has no next one: his first sentence
  // alone, cut from the same take.
  allLandedLast: 'Every leap landed.',
  mostLanded: 'A good run. Tap a leap below to hear it again.',
  someLanded: "Hear each leap's song in your head before you leap.",
  noneLearning:
    'Leaps take a few runs. At Learning, I sing both notes first and you match me.',
  // A run better than the singer's best at this level.
  bestNew: 'A new best at this level.',
  // No voice heard in the whole run.
  silentRun: "I didn't hear a voice that run. Tap the mic when you're ready.",
} as const

export type LeapMercMessages = typeof EN

export const LEAP_MERC = /* @__PURE__ */ defineCopy('i18n:leap-merc', EN, {
  es: () => import('./merc-lines.messages.es'),
  de: () => import('./merc-lines.messages.de'),
  fr: () => import('./merc-lines.messages.fr'),
  it: () => import('./merc-lines.messages.it'),
  hr: () => import('./merc-lines.messages.hr'),
})
