// ============================================================
// The demo's words, the messages: the same in every room
// ============================================================
//
// TRANSLATOR NOTE. In each exercise room Merc can show how the exercise
// goes: he sings it twice, first the wrong way ("Not like this"), then the
// right way ("Like this"), with short tips over the stage, and then hands
// the room to the singer. A first visit offers it on a card; the "?"
// button in the room's bar plays it again at any time. These are the words
// around his takes, the same in every room; the tips are each room's own.
//
// Merc is a name, kept in English.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Merc's line in his bubble as the demo starts, and what a screen reader
  // hears then. It stands for 1.6 seconds, so keep it short.
  watch: 'Watch me first.',
  // The pill over the stage during each take, and what a screen reader
  // hears as it starts: the wrong way, then the right way.
  off: 'Not like this',
  on: 'Like this',
  // The pill that leaves the demo.
  skip: 'Skip',
  // The "?" button's name to a screen reader: it plays the demo.
  ask: 'How it works',

  // ── The card a first visit opens on ──
  cardTitle: 'See how it works',
  cardLine: 'Merc sings it first. Turn your sound on.',
  // Its two buttons: play the demo, or not.
  watchButton: 'Watch',
  notNow: 'Not now',

  // ── The card at the demo's end, under the title "Your turn" ──
  // Play the demo again.
  again: 'Watch again',
  // The singer's own take, from the mic.
  tryIt: 'Try it',

  // A tip over the mic, once the room is the singer's.
  micHint: 'Tap the mic to start.',
} as const

export type DemoWordsMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in Lip roll
 * in a store-contents build: the slot's width over the wider of an English
 * and a Spanish sample's average character, in the slot's font.
 *
 *   off, on       the take pill over the mic, its mark beside the words:
 *                 295 px in Inter 700 at 15 px (7.60 px a character)
 *   skip          in the head's right corner, over the head's centered
 *                 words: the room right of the screen's middle, 151 px in
 *                 Inter 600 at 15 px (7.53 px)
 *   cardTitle     the play card's title: 311 px in Inter 700 at 20 px
 *                 (10.13 px)
 *   watchButton   beside Not now, with its play mark: 127 px in Inter 600
 *                 at 17 px (8.54 px)
 *   notNow, again, tryIt
 *                 a card's buttons, side by side: 148 px each, the same
 *                 font
 */
const BUDGETS = {
  off: 38,
  on: 38,
  skip: 20,
  cardTitle: 30,
  watchButton: 14,
  notNow: 17,
  again: 17,
  tryIt: 17,
} as const

export const DEMO = /* @__PURE__ */ defineCopy(
  'i18n:demo-words',
  EN,
  {
    es: () => import('./demo-words.messages.es'),
    de: () => import('./demo-words.messages.de'),
    fr: () => import('./demo-words.messages.fr'),
    it: () => import('./demo-words.messages.it'),
    hr: () => import('./demo-words.messages.hr'),
  },
  { budgets: BUDGETS },
)
