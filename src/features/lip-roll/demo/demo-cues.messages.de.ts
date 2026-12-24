// ============================================================
// The Lip roll demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-demo.de', {
  short: 'Gehst du nicht hoch genug, bleibt der Gipfel dunkel.',
  break: 'Wo der Ton abbricht, endet das Licht.',
  ride: 'Folge der Welle ganz nach oben und zurück.',
  turn: 'Kehr am Gipfel um.',
  score: 'Dein Ergebnis ist der Teil der Bucht, den du zum Leuchten bringst.',
} satisfies Translation<LipRollDemoMessages>)
