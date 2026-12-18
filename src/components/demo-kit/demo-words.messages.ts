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
  // To a screen reader, as the demo starts.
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

export const DEMO = /* @__PURE__ */ defineCopy('i18n:demo-words', EN)
