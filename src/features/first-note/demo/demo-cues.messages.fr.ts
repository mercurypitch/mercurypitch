// ============================================================
// First note's demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The first take comes in a whole tone under the note.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:first-note-demo.fr', {
  band: 'Le groupe joue jusqu’à l’entrée du chant et décompte les quatre derniers\u00a0temps.',
  turn: 'Puis entre sur la première note du chant, avec le groupe pour seul\u00a0repère.',
  low: 'Cette entrée était un\u00a0ton sous la première note du\u00a0chant.',
  sings: 'La note n’a jamais été trouvée. Écoute\u00a0: Merc la\u00a0chante.',
  lands:
    'Sur la première note du chant, tenue dans la bande de lumière\u00a0:\u00a0trouvée.',
} satisfies Translation<FirstNoteDemoMessages>)
