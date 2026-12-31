// ============================================================
// An account to keep the voiceprints in, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MirrorAccountMessages } from './mirror-account.messages'

export const MESSAGES = registerCatalog('i18n:mirror-account.fr', {
  title: 'Garde tes empreintes\u00a0vocales',
  body: 'Avec un compte gratuit, tu les gardes toutes, celle-ci comprise, et tu les retrouves sur chaque appareil où\u00a0tu\u00a0te\u00a0connectes.',
  create: 'Créer mon compte gratuit',
  opening: 'Ouverture…',
  noForm:
    'Le formulaire n’a pas pu être chargé. Vérifie ta connexion internet et recharge la page\u00a0: ton empreinte vocale reste gardée\u00a0ici.',
  gift: 'Cadeau de lancement',
  until: 'jusqu’au {date}',
  canceled: 'Connexion avec Google annulée.',
} satisfies Translation<MirrorAccountMessages>)
