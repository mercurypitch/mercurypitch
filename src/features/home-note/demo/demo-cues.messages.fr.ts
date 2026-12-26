// ============================================================
// Home note's demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:home-note-demo.fr', {
  band: 'Le groupe joue quelques accords dans une tonalité, puis\u00a0s’arrête.',
  turn: 'Puis chante la note où tu te sens à la maison, dans le\u00a0faisceau.',
  chord:
    'C’était la note du dernier accord, pas la note maison. Écoute\u00a0: la\u00a0voici.',
  home: 'La maison, là où les accords se\u00a0posent\u00a0: la lumière\u00a0s’allume.',
} satisfies Translation<HomeNoteDemoMessages>)
