// ============================================================
// The constellation's curtain, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConstellationCurtainMessages } from './constellation-curtain.messages'

export const MESSAGES = registerCatalog('i18n:constellation-curtain.fr', {
  opening: 'Ouverture de ta constellation de\u00a0voix',
  restoring: 'Chargement de ton historique de Voice\u00a0Mirror…',
  cancel: 'Annuler l’ouverture de la constellation des voix',
  failed: 'La constellation n’a pas pu\u00a0s’ouvrir',
  tryAgain: 'Ferme cette vue, puis\u00a0réessaie.',
  close: 'Fermer la constellation des voix',
} satisfies Translation<ConstellationCurtainMessages>)
