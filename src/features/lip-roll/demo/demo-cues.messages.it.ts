// ============================================================
// The Lip roll demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-demo.it', {
  // ── The tooltips, in the order they come ──
  short: 'Se resti sotto, la cima non si accende.',
  break: 'Quando il suono si ferma, la luce si ferma.',
  ride: 'Segui l’onda fino in cima, poi scendi.',
  turn: 'In cima, torna giù.',
  score: 'Il punteggio è la parte della baia che illumini.',
} satisfies Translation<LipRollDemoMessages>)
