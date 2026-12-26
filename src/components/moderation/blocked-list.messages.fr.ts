// ============================================================
// The singers this account blocked, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// singer is `une personne`: the noun is said again rather than `elle`, which
// would tell of a woman, and nothing agrees with a name.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BlockedListMessages } from './blocked-list.messages'

export const MESSAGES = registerCatalog('i18n:blocked-list.fr', {
  about:
    'Une personne que tu bloques ne voit ni ton nom ni tes publications, et tu ne vois pas les siens. Débloque-la pour que tout redevienne visible.',
  empty:
    'Tu n’as bloqué personne. Si tu bloques quelqu’un depuis un classement, son nom apparaît ici.',
  loading: 'Chargement des personnes bloquées',
  listTitle: 'Personnes bloquées',

  // ── Under each singer: when they were blocked ──
  // The title over the list says what: each line says since when.
  blockedToday: 'Depuis aujourd’hui',
  blockedYesterday: 'Depuis hier',
  blockedDaysAgo: plural({
    one: 'Depuis {n} jour',
    many: 'Depuis {n} de jours',
    other: 'Depuis {n} jours',
  }),
  blockedAMonthAgo: 'Depuis un mois',
  blockedMonthsAgo: plural({
    one: 'Depuis {n} mois',
    many: 'Depuis {n} de mois',
    other: 'Depuis {n} mois',
  }),
  blocked: 'Personne bloquée',

  // ── Each singer's button ──
  unblock: 'Débloquer',
  unblockName: 'Débloquer {name}',
  unblocking: 'Déblocage…',

  // ── An unblock that failed ──
  unblockSignIn: 'Connecte-toi à nouveau pour débloquer {name}.',
  unblockBusy:
    'Tu as bloqué ou débloqué beaucoup de personnes au cours de la dernière heure. Réessaie plus tard.',
  unblockServer:
    'Impossible de débloquer {name}. Mercury Pitch ne répond pas en ce moment. Réessaie dans un instant.',
  unblockFailed:
    'Impossible de débloquer {name}. Vérifie ta connexion internet et réessaie.',

  // ── In place of the list: a title, then a line or two ──
  signedOutTitle: 'Connecte-toi pour voir qui tu as bloqué',
  signedOut: 'Ta liste de personnes bloquées est gardée dans ton compte.',
  refusedTitle: 'Connecte-toi à nouveau',
  refused:
    'Cet appareil n’est plus connecté à ton compte. Connecte-toi à nouveau pour voir qui tu as bloqué.',
  accountTitle: 'Pour bloquer, il faut un compte',
  account:
    'Connecte-toi ou crée un compte pour bloquer quelqu’un et voir qui tu as bloqué.',
  suspendedTitle: 'Ce compte est suspendu',
  suspended:
    'Avec un compte suspendu, tu ne peux ni voir ni modifier ta liste de personnes bloquées. Si tu penses que c’est une erreur, écris-nous par le formulaire de contact.',
  failedTitle: 'La liste des personnes bloquées n’a pas pu être chargée.',
  server: 'Mercury Pitch ne répond pas en ce moment. Réessaie dans un instant.',
  failed: 'Vérifie ta connexion internet et réessaie.',
  tryAgain: 'Réessayer',
  signIn: 'Se connecter',
  contactUs: 'Écrire à Mercury Pitch',
} satisfies Translation<BlockedListMessages>)
