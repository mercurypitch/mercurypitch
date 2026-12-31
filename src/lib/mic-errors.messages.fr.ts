// ============================================================
// Why the microphone did not start, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Utiliser ici` is the button of src/components/mic-handoff.messages.ts,
// which has no French yet: it takes these words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicErrorsMessages } from './mic-errors.messages'

export const MESSAGES = registerCatalog('i18n:mic-errors.fr', {
  denied:
    'L’accès au micro a été refusé. Autorise-\u2060le dans ton navigateur pour\u00a0continuer.',
  busy: 'Une autre app ou un autre onglet du navigateur utilise le micro.',
  otherTab:
    'Un autre onglet de Mercury Pitch utilise ton micro. Choisis «\u00a0Utiliser ici\u00a0» pour le reprendre dans cet onglet.',
  none: 'Aucun micro n’a été trouvé.',
  unsupported: 'Ce navigateur ne peut pas utiliser de micro.',
  switched: 'Le micro a changé avant de s’ouvrir.',
  unknown: 'Le micro n’est pas disponible.',
} satisfies Translation<MicErrorsMessages>)
