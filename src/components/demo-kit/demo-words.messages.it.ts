// ============================================================
// The demo's words, in Italian (it-IT): the same in every room
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DemoWordsMessages } from './demo-words.messages'

export const MESSAGES = registerCatalog('i18n:demo-words.it', {
  watch: 'Prima guarda me.',
  off: 'Così no',
  on: 'Così sì',
  skip: 'Salta la demo',
  ask: 'Come funziona',

  // ── The card a first visit opens on ──
  // First note's help has it on a button: an order reads well on both.
  cardTitle: 'Guarda come funziona',
  cardLine: 'Merc canta per primo. Attiva\u00a0l’audio.',
  watchButton: 'Guarda',
  notNow: 'Non ora',

  // ── The card at the demo's end, under the title "Your turn" ──
  again: 'Rivedi la\u00a0demo',
  tryIt: 'Prova tu',

  micHint: 'Tocca il microfono per iniziare.',
} satisfies Translation<DemoWordsMessages>)
