// ============================================================
// Then and now: what a week of Check-ups moved, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). A change is `de plus` or `de moins`, behind its number, and
// nothing says that one of the two is better. A practice session is `une
// séance`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ThenAndNowMessages } from './then-and-now.messages'

export const MESSAGES = registerCatalog('i18n:then-and-now.fr', {
  // ── The panel ──
  title: 'Avant et maintenant',
  side: select({ then: 'Avant', now: 'Maintenant' }),
  noRange: 'Pas assez nette',
  notMeasured: 'Aucun résultat',
  wider: plural({
    one: '{n}\u00a0demi-ton de\u00a0plus',
    many: '{n}\u00a0de demi-tons de\u00a0plus',
    other: '{n}\u00a0demi-tons de\u00a0plus',
  }),
  narrower: plural({
    one: '{n}\u00a0demi-ton de\u00a0moins',
    many: '{n}\u00a0de demi-tons de\u00a0moins',
    other: '{n}\u00a0demi-tons de\u00a0moins',
  }),
  up: '{n}\u00a0de\u00a0plus',
  down: '{n}\u00a0de\u00a0moins',
  sameScore: 'À peu près pareil\u00a0: {then} et {now}',
  sameSpan: plural({
    one: 'À peu près pareil\u00a0: {then} et {n}\u00a0demi-ton',
    many: 'À peu près pareil\u00a0: {then} et {n}\u00a0de demi-tons',
    other: 'À peu près pareil\u00a0: {then} et {n}\u00a0demi-tons',
  }),
  aboutTheSame: 'À peu près pareil',
  practice: plural({
    one: '{n}\u00a0séance entre les deux',
    many: '{n}\u00a0de séances entre les deux',
    other: '{n}\u00a0séances entre les deux',
  }),
  thisBrowser:
    'Ces résultats viennent de ce navigateur. Si quelqu’un d’autre y chante, les siens s’y\u00a0ajoutent.',
  share: 'Partager la comparaison',
  singAgain: 'Chanter encore une fois',
  better:
    'Ton point voix garde la meilleure de tes deux dernières prises de la\u00a0semaine.',
  delivered: select({
    shared: 'Partage réussi.',
    downloaded: 'Image téléchargée.',
    failed: 'La carte n’a pas pu être créée. Réessaie.',
  }),
  staysHere:
    'Les résultats de ton point voix restent dans ce navigateur. Avec un compte gratuit, tu les gardes tous, sur chacun de tes\u00a0appareils.',
  createAccount: 'Créer un compte gratuit',

  // ── The picture ──
  claim: 'Mon point voix, avant\u00a0et\u00a0maintenant',
  shareText: 'Mon point voix, avant et maintenant\u00a0: {link}',
  scoreMoved: select({
    'accuracy-up': 'précision\u00a0: {n}\u00a0de\u00a0plus',
    'accuracy-down': 'précision\u00a0: {n}\u00a0de\u00a0moins',
    'steadiness-up': 'stabilité\u00a0: {n}\u00a0de\u00a0plus',
    'steadiness-down': 'stabilité\u00a0: {n}\u00a0de\u00a0moins',
  }),
  practiceUnder: plural({
    one: 'séance entre les deux',
    many: 'de séances entre les deux',
    other: 'séances entre les deux',
  }),
  readingNow: select({
    range: 'tessiture actuelle',
    accuracy: 'précision actuelle',
    steadiness: 'stabilité actuelle',
  }),
} satisfies Translation<ThenAndNowMessages>)
