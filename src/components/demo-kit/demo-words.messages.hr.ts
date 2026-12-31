// ============================================================
// The demo's words, in Croatian (hr-HR): the same in every room
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DemoWordsMessages } from './demo-words.messages'

export const MESSAGES = registerCatalog('i18n:demo-words.hr', {
  // Merc's line as the demo starts.
  watch: 'Prvo pogledaj mene.',
  off: 'Ne ovako',
  on: 'Nego ovako',
  skip: 'Preskoči primjer',
  ask: 'Kako se vježba',

  // ── The card a first visit opens on ──
  cardTitle: 'Pogledaj kako se vježba',
  cardLine: 'Merc pjeva prvi. Uključi\u00a0zvuk.',
  watchButton: 'Pogledaj',
  notNow: 'Ne sada',

  // ── The card at the demo's end, under "Ti si na redu" ──
  again: 'Pogledaj opet',
  tryIt: 'Probaj',

  // A tip over the mic.
  micHint: 'Dodirni mikrofon i\u00a0kreni.',
} satisfies Translation<DemoWordsMessages>)
