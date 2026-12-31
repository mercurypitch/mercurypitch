// ============================================================
// Pulse's words: a bar of rhythm sounds, and the singer taps it back
// ============================================================
//
// TRANSLATOR NOTE. Pulse is an Ear Lab drill about rhythm heard. Four clicks
// count a bar in, a bar of rhythm sounds (the call), and the singer taps it
// back on one big pad. What it shares with The Chart, which writes the bar
// down instead, is in rhythm-drills.messages.ts, where the note says what an
// onset is.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Time), and what of it.
  measures: '{faculty} · rhythm',
  // The last sentence is about the drill's rating, whose four notes are in
  // instruments.messages.ts (`clearedValue`).
  description:
    'Four clicks count you in and a bar of onsets sounds. Then it waits: nothing plays until your first tap, which is the first onset, wherever you place it. From there the beat keeps you company and the bar fills left to right. Tap the rest of the call at the same tempo, every onset in order, nothing extra. The reading is the finest subdivision you clear: quarters, eighths, triplets, sixteenths.',

  // ── Before the first call ──
  // What it asks, said by Merc.
  prompt: 'A bar of onsets, then a bar of yours. Tap the call back.',
  // On the pad that begins a run, after Begin: how many it asks.
  calls: plural({ other: '{n} calls' }),

  // ── On the pad, while a call sounds and after its verdict ──
  // Its word: nothing to tap yet.
  padListen: 'Listen',
  // The line under it, in lower case.
  padTheCall: 'the call',
  padNextCall: 'next call coming',
} as const

export type PulseDrillMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   calls         the line beside Begin on its pad, 36 of Inter 500 at 14 px,
 *                 as every drill's is (`rounds` in
 *                 identification-drill.messages.ts)
 *   padListen     the big pad's word, and
 *   padTheCall, padNextCall
 *                 the line under it: 23 and 48, as in
 *                 rhythm-drills.messages.ts
 *
 * `{n}` is 2 characters as drawn ("12"), and the budget gets back what it
 * counts over that as written: calls 37.
 */
const BUDGETS = {
  calls: 37,
  padListen: 23,
  padTheCall: 48,
  padNextCall: 48,
} as const

export const PULSE_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-pulse-drill',
  EN,
  {
    es: () => import('./pulse-drill.messages.es'),
    de: () => import('./pulse-drill.messages.de'),
    fr: () => import('./pulse-drill.messages.fr'),
    it: () => import('./pulse-drill.messages.it'),
    hr: () => import('./pulse-drill.messages.hr'),
  },
  { budgets: BUDGETS },
)
