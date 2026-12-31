// ============================================================
// Break glass with your voice, the messages of the card
// ============================================================
//
// TRANSLATOR NOTE. The picture a singer can send or post after a session: the
// glass as it broke, or as it stood, with these words painted under it. It is
// 1080 px wide, and nothing on it wraps. The words of the game are explained
// in glass-room.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Painted on it ──
  // The room's name, small, after the name MercuryPitch. In capitals, as the
  // title under it is.
  name: 'GLASS',
  // The title: the glass broke on the first rep, on rep {rep}, or not at all.
  firstTry: 'SHATTERED, FIRST TRY',
  onRep: 'SHATTERED ON REP {rep}',
  held: 'THE GLASS HELD, THIS TIME',
  // Under it, and it goes on from it: "SHATTERED ON REP 2" / "at E4".
  at: 'at {note}',
  // Under that, up to four figures in one line: "3 reps  ·  lock 2.4s  ·  ±12¢
  // ·  resonance 98%". The lock is the longest time on the note, in seconds
  // with one decimal, and {percent} has its sign.
  reps: plural({ one: '{n} rep', other: '{n} reps' }),
  lock: 'lock {seconds}s',
  resonance: 'resonance {percent}',

  // ── The message it is sent with ──
  // {link} is the address of the room.
  shareText: select({
    broke: 'I shattered it: {link}',
    held: 'The glass is still standing… for now. {link}',
  }),
} as const

export type GlassCardMessages = typeof EN

/**
 * The longest text each line holds on the picture's 1080 px. Two thousand runs
 * of English and Spanish words of that length all stood whole on it, in Inter,
 * which the phones' own fonts come close to. A picture neither wraps a line
 * nor cuts it short: a longer one leaves it on both sides.
 *
 *   firstTry, onRep   700 at 72 px, in capitals, a line to itself: 22
 *                     characters as drawn, {rep} with one or two of them
 *   held              the same line. The English has 25, narrow ones, and
 *                     fills it from edge to edge: with more than 22, look at
 *                     the picture
 *   at                600 at 40 px, a line to itself
 *   reps, lock,       500 at 38 px, one line for the three of them, "±112¢"
 *   resonance         and the dots between. {n} is drawn with one or two
 *                     characters, {seconds} with 3 or 4, {percent} with 4 or 5
 *   name              600 at 26 px, on the line of the name MercuryPitch
 */
const BUDGETS = {
  name: 45,
  firstTry: 22,
  onRep: 25,
  held: 25,
  at: 49,
  reps: 11,
  lock: 17,
  resonance: 20,
} as const

export const GLASS_CARD = /* @__PURE__ */ defineCopy(
  'i18n:glass-card',
  EN,
  {
    es: () => import('./glass-card.messages.es'),
    de: () => import('./glass-card.messages.de'),
    fr: () => import('./glass-card.messages.fr'),
    it: () => import('./glass-card.messages.it'),
    hr: () => import('./glass-card.messages.hr'),
  },
  { budgets: BUDGETS },
)
