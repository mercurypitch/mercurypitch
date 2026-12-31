// ============================================================
// The two views of a song, in Croatian (hr-HR): lanes, or notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeViewMessages } from './practice-view.messages'

export const MESSAGES = registerCatalog('i18n:practice-view.hr', {
  // ── What the view in use shows, under the room's name ──
  lanes: 'Melodija klizi, a ti vidiš jesi li u ritmu',
  score: 'Čitljive note, usklađene s reprodukcijom',

  // ── The pair of buttons: its name, then each button's word and tip ──
  views: 'Prikaz melodije',
  melody: 'Melodija',
  melodyTip: 'Prikaži melodiju koja klizi',
  notation: 'Note',
  notationTip: 'Prikaži melodiju u notama',
} satisfies Translation<PracticeViewMessages>)
