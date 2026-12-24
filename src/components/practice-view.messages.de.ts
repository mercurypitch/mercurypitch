// ============================================================
// The two views of a song, in German (de-DE): lanes, or notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeViewMessages } from './practice-view.messages'

export const MESSAGES = registerCatalog('i18n:practice-view.de', {
  // ── What the view in use shows, under the room's name ──
  lanes: 'Tonhöhenspuren live, mit Rückmeldung zum Timing',
  score: 'Gut lesbare Noten, synchron zur Wiedergabe',

  // ── The pair of buttons: its name, then each button's word and tip ──
  views: 'Darstellung der Melodie',
  melody: 'Melodie',
  melodyTip: 'Laufende Melodie anzeigen',
  notation: 'Noten',
  notationTip: 'Melodie als Noten anzeigen',
} satisfies Translation<PracticeViewMessages>)
