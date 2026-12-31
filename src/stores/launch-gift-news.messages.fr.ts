// ============================================================
// The launch gift: that it came, waits or is gone, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftNewsMessages } from './launch-gift-news.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift-news.fr', {
  added: plural({
    one: '{n}\u00a0crédit\u00a0ajouté.',
    many: '{n}\u00a0de\u00a0crédits\u00a0ajoutés.',
    other: '{n}\u00a0crédits\u00a0ajoutés.',
  }),
  tryOne: 'Essaies-en un dans Karaoke\u00a0Night.',
  emailConfirmed: 'Adresse e-\u2060mail\u00a0confirmée.',
  runOut: 'Le cadeau de lancement est épuisé. Ton compte est\u00a0prêt.',
  confirm: plural({
    one: 'Confirme ton adresse e-\u2060mail et sépare gratuitement la voix et la musique de {n}\u00a0chanson.',
    many: 'Confirme ton adresse e-\u2060mail et sépare gratuitement la voix et la musique, jusqu’à {n}\u00a0de\u00a0chansons.',
    other:
      'Confirme ton adresse e-\u2060mail et sépare gratuitement la voix et la musique, jusqu’à {n}\u00a0chansons.',
  }),
  notClaimed: 'Les crédits n’ont pas pu être\u00a0ajoutés.',
} satisfies Translation<LaunchGiftNewsMessages>)
