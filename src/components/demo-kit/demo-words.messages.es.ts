// ============================================================
// The demo's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DemoWordsMessages } from './demo-words.messages'

export const MESSAGES = registerCatalog('i18n:demo-words.es', {
  watch: 'Primero mírame a mí.',
  off: 'Así no',
  on: 'Así sí',
  skip: 'Omitir',
  ask: 'Cómo funciona',

  // ── The card a first visit opens on ──
  cardTitle: 'Mira cómo funciona',
  cardLine: 'Merc canta primero. Activa el sonido.',
  watchButton: 'Ver',
  notNow: 'Ahora no',

  // ── The card at the demo's end, under the title "Your turn" ──
  again: 'Ver otra vez',
  tryIt: 'Probar',

  micHint: 'Toca el micrófono para empezar.',
} satisfies Translation<DemoWordsMessages>)
