// ============================================================
// The two views of a song, in French (fr-FR): lanes, or notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeViewMessages } from './practice-view.messages'

export const MESSAGES = registerCatalog('i18n:practice-view.fr', {
  // ── What the view in use shows, under the room's name ──
  lanes: 'Notes qui défilent\u00a0: tu vois si tu es en rythme',
  // `la lecture` alone, beside a score, would be the reading of it.
  score: 'Partition lisible, qui suit la musique',

  // ── The pair of buttons: its name, then each button's word and tip ──
  views: 'Affichage de la mélodie',
  melody: 'Mélodie',
  melodyTip: 'Afficher la mélodie qui défile',
  notation: 'Partition',
  notationTip: 'Afficher la partition',
} satisfies Translation<PracticeViewMessages>)
