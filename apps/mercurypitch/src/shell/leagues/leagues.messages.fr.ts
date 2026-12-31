// ============================================================
// The Leagues screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Who moves up and who drops are `places`, so that no word gives the singers a
// gender, and a place `fait monter`. The rungs keep their English names, bare
// after `en`: `monter en Skyvox`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LeaguesMessages } from './leagues.messages'

export const MESSAGES = registerCatalog('i18n:leagues.fr', {
  // ── With no account ──
  invite: 'Monte d’un échelon chaque\u00a0semaine',
  inviteBody:
    'Les ligues demandent un compte. Tes séances rapportent des points toute la semaine et, chaque lundi, les premières places de chaque ligue font monter d’un\u00a0échelon.',
  signIn: 'Se connecter',

  // ── No league to show, and why ──
  unavailable: 'Les ligues ne sont pas encore sur ce\u00a0serveur.',
  registeredOnly: 'Les ligues demandent un\u00a0compte.',
  loading: 'Chargement de ta ligue',
  failedLead: 'Ta ligue n’a pas pu être chargée.',
  failedRest: 'Vérifie ta connexion internet et\u00a0réessaie.',
  tryAgain: 'Réessayer',

  // ── The singer's league ──
  yours: 'Ta ligue',
  place: '{place} sur {size} cette semaine, {points}',
  // A row of the standings has 12 characters, so the form for a million
  // leaves its `de` out.
  points: plural({
    one: '{n}\u00a0point',
    many: '{n}\u00a0points',
    other: '{n}\u00a0points',
  }),
  noPoints: 'Pas encore de\u00a0points cette\u00a0semaine',

  // ── This week ──
  thisWeek: 'Cette semaine',
  movingUp: 'Cette place te fait monter d’un\u00a0échelon',
  movingUpTo: 'Cette place te fait monter en\u00a0{rung}',
  dropping: 'Cette place te fait descendre d’un\u00a0échelon',
  droppingTo: 'Cette place te fait descendre en\u00a0{rung}',
  holding: 'Tu gardes ton échelon',
  topMove: plural({
    one: '{n}\u00a0place fait monter d’un échelon\u00a0: la première, avec au moins un\u00a0point.',
    many: 'Avec au moins un point, les {n} de premières places font monter d’un\u00a0échelon.',
    other:
      'Avec au moins un point, les {n}\u00a0premières places font monter d’un\u00a0échelon.',
  }),
  topMoveTo: plural({
    one: '{n}\u00a0place fait monter en {rung}\u00a0: la première, avec au moins un\u00a0point.',
    many: 'Avec au moins un point, les {n} de premières places font monter en\u00a0{rung}.',
    other:
      'Avec au moins un point, les {n}\u00a0premières places font monter en\u00a0{rung}.',
  }),
  highest:
    'C’est l’échelon le plus haut que tu puisses atteindre\u00a0: garde-\u2060le.',
  bottomDrop: plural({
    one: '{n}\u00a0place fait descendre d’un échelon\u00a0: la\u00a0dernière.',
    many: 'Les {n} de dernières places font descendre d’un\u00a0échelon.',
    other: 'Les {n}\u00a0dernières places font descendre d’un\u00a0échelon.',
  }),
  bottomDropTo: plural({
    one: '{n}\u00a0place fait descendre en {rung}\u00a0: la\u00a0dernière.',
    many: 'Les {n} de dernières places font descendre en\u00a0{rung}.',
    other: 'Les {n}\u00a0dernières places font descendre en\u00a0{rung}.',
  }),
  nobodyDrops: 'Personne ne descend de cet\u00a0échelon.',
  nextCut: 'Prochaine clôture dans {time}',

  // ── The standings ──
  standings: 'Classement',
  you: 'Toi',
  aboveLine: 'Au-dessus de cette ligne, on monte d’un\u00a0échelon',
  aboveLineTo: 'Au-dessus de cette ligne, on monte en\u00a0{rung}',
  belowLine: 'Sous cette ligne, on descend d’un\u00a0échelon',
  belowLineTo: 'Sous cette ligne, on descend en\u00a0{rung}',
  loadingStandings: 'Chargement du classement',
  standingsLater: 'Le classement s’affichera ici dès qu’il sera\u00a0chargé.',
  nobodyYet:
    'Personne n’a encore de points cette semaine. Termine un exercice ou un défi pour ouvrir le\u00a0classement.',

  // ── The ladder, highest rung first ──
  ladder: 'L’échelle',
  nobodyMovesUp: 'Personne ne monte à cet\u00a0échelon',
  reach: 'Monte en {rung} pour dévoiler son\u00a0trophée',
} satisfies Translation<LeaguesMessages>)
