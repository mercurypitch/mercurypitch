// ============================================================
// Google Play's review access, in French (fr-FR): a code that gives a few
// songs
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The review is `la vérification`, and the line under the row says by whom,
// so that nobody else looks for a use.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ReviewAccessMessages } from './review-access.cloud.messages'

export const MESSAGES = registerCatalog('i18n:review-access-cloud.fr', {
  // ── In Settings, Karaoke ──
  group: 'Vérification de l’app',
  row: 'Accès pour la vérification',
  rowNote: 'Pour la vérification par Google\u00a0Play',
  code: 'Code d’accès',
  redeem: 'Utiliser le code',
  checking: 'Vérification…',

  // ── What the server answered ──
  // What the code gave, which is not all the singer has: hence `de plus`.
  granted: plural({
    one: 'Tu as {n}\u00a0chanson de\u00a0plus.',
    many: 'Tu as {n} de chansons de\u00a0plus.',
    other: 'Tu as {n}\u00a0chansons de\u00a0plus.',
  }),
  already: 'Ce compte a déjà reçu ses chansons pour la\u00a0vérification.',
  wrongCode: 'Ce n’est pas le bon code.',
  tooManyTries: 'Trop d’essais. Réessaie dans une\u00a0heure.',
  usedUp: 'Ce code a déjà servi le nombre de fois\u00a0prévu.',
  notAvailable:
    'L’accès pour la vérification n’est pas encore\u00a0disponible.',
  notChecked: 'Le code n’a pas pu être vérifié.\u00a0Réessaie.',
  noAnswer: 'Mercury Pitch ne répond pas.\u00a0Réessaie.',
} satisfies Translation<ReviewAccessMessages>)
