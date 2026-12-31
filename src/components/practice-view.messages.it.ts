// ============================================================
// The two views of a song, in Italian (it-IT): lanes, or notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeViewMessages } from './practice-view.messages'

export const MESSAGES = registerCatalog('i18n:practice-view.it', {
  // ── What the view in use shows, under the room's name ──
  lanes: 'Le note scorrono e mostrano se sei a tempo',
  score: 'Spartito leggibile, che segue la riproduzione',

  // ── The pair of buttons: its name, then each button's word and tip ──
  views: 'Vista della melodia',
  melody: 'Melodia',
  melodyTip: 'Mostra la melodia che scorre',
  notation: 'Spartito',
  notationTip: 'Mostra lo spartito',
} satisfies Translation<PracticeViewMessages>)
