// ============================================================
// Harmony's demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HarmonyDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:harmony-demo.fr', {
  call: 'Je chante d’abord ma phrase\u00a0: les lumières\u00a0turquoise.',
  yours:
    'Puis chante la tienne, une tierce au-\u2060dessus\u00a0: les lumières\u00a0dorées.',
  unison:
    'C’était ma note, pas la tienne. Écoute\u00a0: ma note, puis la tierce au-\u2060dessus.',
  harmony:
    'Une tierce au-\u2060dessus jusqu’au bout\u00a0: chaque lumière dorée\u00a0s’allume.',
} satisfies Translation<HarmonyDemoMessages>)
