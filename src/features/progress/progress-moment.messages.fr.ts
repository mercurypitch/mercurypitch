// ============================================================
// The moment on a share card, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// The name of a run may hold a colon of its own ("Exercice : Note tenue"), so
// it stands in quotation marks and never after a colon. A singer's name has
// none, and follows one.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressMomentMessages } from './progress-moment.messages'

export const MESSAGES = registerCatalog('i18n:progress-moment.fr', {
  unlocked: 'Tu as obtenu «\u00a0{name}\u00a0»',

  best: 'Nouveau record pour «\u00a0{name}\u00a0»',
  bestBy: plural({
    one: '{n}\u00a0point de plus que ton ancien record.',
    many: '{n} de points de plus que ton ancien record.',
    other: '{n}\u00a0points de plus que ton ancien record.',
  }),

  voiceMoved: 'Ton empreinte vocale a\u00a0changé',
  rangeBy: plural({
    one: '{n}\u00a0demi-ton de tessiture',
    many: '{n} de demi-tons de tessiture',
    other: '{n}\u00a0demi-tons de tessiture',
  }),
  accuracyBy: plural({
    one: '{n}\u00a0point de précision',
    many: '{n} de points de précision',
    other: '{n}\u00a0points de précision',
  }),
  steadinessBy: plural({
    one: '{n}\u00a0point de stabilité',
    many: '{n} de points de stabilité',
    other: '{n}\u00a0points de stabilité',
  }),

  streak: plural({
    one: '{n}\u00a0jour d’entraînement',
    many: '{n} de jours d’entraînement d’affilée',
    other: '{n}\u00a0jours d’entraînement d’affilée',
  }),
  streakLine: 'Tu gardes ton rythme d’entraînement.',

  scored: '{percent} pour «\u00a0{name}\u00a0»',
  challengeLine: select({
    weekly: 'Ta dernière tentative Legend.',
    challenge: 'Ton dernier défi.',
  }),

  cameBack: 'Te revoilà',
  cameBackLine: plural({
    one: 'Cette séance vient après {n}\u00a0jour de pause.',
    many: 'Cette séance vient après {n} de jours de pause.',
    other: 'Cette séance vient après {n}\u00a0jours de pause.',
  }),

  latest: 'Dernière séance comptée',
  latestScored: 'Dernière séance\u00a0: {percent}',

  voiceSaved: 'Ton empreinte vocale est gardée',
  voiceTwin: 'Ta voix jumelle\u00a0: {singer}',
  voiceRange: 'Tessiture de {low} à {high}',

  // ── A place in the league ──
  league: 'Ligue',
  leagueTitle: 'Cette semaine, tu es dans la ligue {league}.',
  leagueUnnamed: 'Ta semaine en cours dans la ligue est comptée.',
  leagueReason:
    'Ta place actuelle dans la ligue est ton résultat récent le plus\u00a0net.',
  leagueRank: 'Place actuelle',
  leaguePoints: 'Points dans la ligue',
} satisfies Translation<ProgressMomentMessages>)
