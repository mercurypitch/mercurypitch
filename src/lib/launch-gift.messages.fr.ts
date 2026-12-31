// ============================================================
// The launch gift, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The gift is named as in the header's tip: a song split into voice and music.
// `Les {goal}` are the songs of the title.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LaunchGiftMessages } from './launch-gift.messages'

export const MESSAGES = registerCatalog('i18n:launch-gift.fr', {
  title: plural({
    one: 'Sépare gratuitement la voix et la musique de {n}\u00a0chanson',
    many: 'Sépare gratuitement la voix et la musique, jusqu’à {n}\u00a0de\u00a0chansons',
    other:
      'Sépare gratuitement la voix et la musique, jusqu’à {n}\u00a0chansons',
  }),
  body: 'Chante tes chansons préférées dans Karaoke Night et découvre ton\u00a0score.',
  arrives:
    'Le cadeau est à toi dès que ton adresse e-\u2060mail est\u00a0confirmée.',
  offer: plural({
    one: 'Utilise les {goal} d’ici au {day} et ton prochain pack de crédits contiendra {n}\u00a0crédit de\u00a0plus.',
    many: 'Utilise les {goal} d’ici au {day} et ton prochain pack de crédits contiendra {n}\u00a0de\u00a0crédits de\u00a0plus.',
    other:
      'Utilise les {goal} d’ici au {day} et ton prochain pack de crédits contiendra {n}\u00a0crédits de\u00a0plus.',
  }),
} satisfies Translation<LaunchGiftMessages>)
