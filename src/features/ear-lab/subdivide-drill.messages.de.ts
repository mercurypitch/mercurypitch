// ============================================================
// Subdivide's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SubdivideDrillMessages } from './subdivide-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-subdivide-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Taktart',
  description:
    'Das Schlagzeug spielt zwei Takte mit der Kick auf der Eins: drei, vier, fünf, sechs oder sieben Zählzeiten im Takt. Nenne die Taktart auf einem von vier Feldern; die anderen drei werden für jede Frage neu gezogen. Zähle ab der Kick und spüre, wo sie wieder landet: 6/8 schwingt in zwei Dreiergruppen, 7/8 hinkt, 5/4 neigt sich. Liegst du daneben, erklingen die Takte noch mal, langsamer.',

  // ── Before the first question ──
  prompt: 'Zwei Takte am Schlagzeug. Welche Taktart ist das?',

  // ── The answer is due ──
  question: 'Welche Taktart ist das?',
} satisfies Translation<SubdivideDrillMessages>)
