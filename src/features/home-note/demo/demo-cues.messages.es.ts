// ============================================================
// The Home note demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:home-note-demo.es', {
  band: 'La banda toca unos acordes en una tonalidad y para.',
  turn: 'Luego canta la nota que suena a casa, en el haz de luz.',
  chord: 'Esa era la nota del último acorde, no la nota casa. Escucha: casa.',
  home: 'Casa, donde descansan los acordes: la luz se enciende.',
} satisfies Translation<HomeNoteDemoMessages>)
