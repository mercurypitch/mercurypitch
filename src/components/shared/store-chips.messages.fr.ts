// ============================================================
// The two stores' chips, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// two badges are in the words of the stores' own French badges.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StoreChipsMessages } from './store-chips.messages'

export const MESSAGES = registerCatalog('i18n:store-chips.fr', {
  name: 'Les apps MercuryPitch pour le téléphone',
  soon: 'Bientôt',
  soonName:
    'Bientôt\u00a0: {store}. Ce lien ouvre une vidéo de l’app sur YouTube, dans un nouvel onglet.',
  badge: select({
    'app-store': 'Télécharger dans l’App Store',
    'google-play': 'Disponible sur Google Play',
  }),
} satisfies Translation<StoreChipsMessages>)
