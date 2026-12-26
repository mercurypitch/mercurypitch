// ============================================================
// Lip roll's demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-demo.fr', {
  // ── The tips, in the order they come ──
  // The first take stays under the top, it does not end too soon.
  short: 'Pas assez haut\u00a0: le sommet reste\u00a0éteint.',
  break: 'Quand le son s’arrête, la lumière\u00a0s’arrête.',
  ride: 'Suis la vague jusqu’en haut, puis\u00a0redescends.',
  turn: 'Fais demi-tour au\u00a0sommet.',
  score: 'Ton score, c’est la part de la baie que tu\u00a0illumines.',
} satisfies Translation<LipRollDemoMessages>)
