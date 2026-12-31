// ============================================================
// The effects on a singer's voice, their names, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). `Clair d’étoiles` is made like `clair de lune`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceFxMessages } from './voice-fx.messages'

export const MESSAGES = registerCatalog('i18n:voice-fx.fr', {
  slider: select({ echo: 'Écho', reverb: 'Réverb', hall: 'Salle' }),
  preset: select({
    Dry: 'Sans effets',
    Starlight: 'Clair d’étoiles',
    Nebula: 'Nébuleuse',
    Supernova: 'Supernova',
  }),
} satisfies Translation<VoiceFxMessages>)
