// ============================================================
// The demo's words, in German (de-DE): the same in every room
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DemoWordsMessages } from './demo-words.messages'

export const MESSAGES = registerCatalog('i18n:demo-words.de', {
  watch: 'Sieh mir zuerst zu.',
  off: 'So nicht',
  on: 'So geht es',
  // A demo that is playing; a stop of the Warm-up is `Auslassen`.
  skip: 'Überspringen',
  ask: 'So funktioniert es',

  // ── The card a first visit opens on ──
  cardTitle: 'Sieh dir an, wie es geht',
  cardLine: 'Merc singt es zuerst vor. Schalte den Ton ein.',
  watchButton: 'Ansehen',
  notNow: 'Nicht jetzt',

  // ── The card at the demo's end, under the title "Your turn" ──
  // `Noch mal ansehen` is 152.1 px where the slot has 148, and takes two
  // lines on a phone 360 px wide.
  again: 'Noch mal sehen',
  tryIt: 'Ausprobieren',

  micHint: 'Tippe auf das Mikrofon, um zu starten.',
} satisfies Translation<DemoWordsMessages>)
