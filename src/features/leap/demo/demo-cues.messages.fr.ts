// ============================================================
// Leap's demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LeapDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:leap-demo.fr', {
  call: 'Je chante d’abord ma note, sur ma\u00a0corniche.',
  leap: 'Reprends ma note, puis saute là-\u2060haut, dans la bande de\u00a0lumière.',
  short:
    'Pas assez loin\u00a0: la lanterne reste éteinte. Écoute\u00a0: ma note, puis le\u00a0saut.',
  lands:
    'La note tient dans la lumière\u00a0: saut réussi, la lanterne\u00a0s’allume.',
} satisfies Translation<LeapDemoMessages>)
