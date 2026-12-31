// ============================================================
// The account in the website's header, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The pill has a drawn gift before its word, and the app says `cadeau` too.
// Its tip says what the gift does: a song split into voice and music.
// `La connexion` alone could be the one to the internet.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { HeaderAccountMessages } from './header-account.messages'

export const MESSAGES = registerCatalog('i18n:header-account.fr', {
  checking: 'Vérification de la connexion au compte',
  promo: 'Cadeau',
  claim: plural({
    one: 'Séparer gratuitement la voix et la musique de {n}\u00a0chanson',
    many: 'Séparer gratuitement la voix et la musique, jusqu’à {n}\u00a0de\u00a0chansons',
    other:
      'Séparer gratuitement la voix et la musique, jusqu’à {n}\u00a0chansons',
  }),
  account: 'Compte',
  settings: 'Réglages du compte',
  signOut: 'Se déconnecter',
  question: 'Se déconnecter\u00a0?',
  questionText:
    'Tes séances restent sur cet appareil. Sans compte connecté, tu peux continuer à t’entraîner avec l’historique gardé ici. Reconnecte-toi quand tu veux pour retrouver l’historique de ton compte et le\u00a0synchroniser.',
  signedOut: 'Déconnexion réussie',
} satisfies Translation<HeaderAccountMessages>)
