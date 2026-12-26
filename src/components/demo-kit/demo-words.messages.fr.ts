// ============================================================
// The demo's words, in French (fr-FR): the same in every room
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DemoWordsMessages } from './demo-words.messages'

export const MESSAGES = registerCatalog('i18n:demo-words.fr', {
  watch: 'Regarde-\u2060moi d’abord.',
  off: 'Pas comme ça',
  on: 'Comme ça',
  skip: 'Passer',
  ask: 'Comment ça marche',

  // ── The card a first visit opens on ──
  cardTitle: 'Regarde comment ça\u00a0marche',
  cardLine: 'Merc chante en premier. Active le\u00a0son.',
  watchButton: 'Regarder',
  notNow: 'Pas maintenant',

  // ── The card at the demo's end, under the title "Your turn" ──
  again: 'Revoir',
  tryIt: 'Essayer',

  micHint: 'Appuie sur le micro pour commencer.',
} satisfies Translation<DemoWordsMessages>)
