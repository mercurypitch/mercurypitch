// ============================================================
// Ng slides' demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// French has no short noun for the hum that is not a bee's, so the hum is
// the sound itself: `le « ng »`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-demo.fr', {
  // ── The tips, in the order they come ──
  jump: 'Sauter de note en note laisse des\u00a0trous.',
  break: 'Quand le «\u00a0ng\u00a0» s’arrête, la lumière\u00a0s’arrête.',
  lights:
    'Passe en glissant par toutes les notes\u00a0: l’arche\u00a0s’illumine.',
  turn: 'Fais demi-tour à la note du\u00a0sommet.',
  score: 'Ton score, c’est la part du pont que tu\u00a0illumines.',
} satisfies Translation<NgSlidesDemoMessages>)
