// ============================================================
// The badges, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A badge's name says what was done, not who did it, so it gives nobody a
// gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BadgesMessages } from './badges.messages'

export const MESSAGES = registerCatalog('i18n:badges.fr', {
  // ── The first challenge of a kind ──
  'First Victory': 'Première victoire',
  'First Victory: line': 'Un défi de base réussi',
  'First Victory: how': 'Réussis n’importe quel défi de base',
  // To win with ease, and high up in the word itself.
  'High & Mighty': 'Haut la main',
  'High & Mighty: line': 'Un défi dans l’aigu réussi',
  'High & Mighty: how': 'Réussis n’importe quel défi dans l’aigu',
  'Bass Foundation': 'Fondations solides',
  'Bass Foundation: line': 'Un défi dans le grave réussi',
  'Bass Foundation: how': 'Réussis n’importe quel défi dans le\u00a0grave',
  'Speed Demon': 'À toute vitesse',
  'Speed Demon: line': 'Un défi de vitesse réussi',
  'Speed Demon: how': 'Réussis n’importe quel défi de vitesse',
  // The bull's eye.
  'Perfect Start': 'Dans le mille',
  'Perfect Start: line': 'Un défi de justesse réussi',
  'Perfect Start: how': 'Réussis n’importe quel défi de justesse',
  // Of the finest quality, and the top of the scale.
  'Scale Scholar': 'Haut de gamme',
  'Scale Scholar: line': 'Un défi de gammes réussi',
  'Scale Scholar: how': 'Réussis n’importe quel défi de gammes',
  // `As` has one form for everybody.
  'Interval Ace': 'As des intervalles',
  'Interval Ace: line': 'Un défi d’intervalles réussi',
  'Interval Ace: how': 'Réussis n’importe quel défi d’intervalles',
  // A musician's name for a triad, and people who agree.
  'Harmony Builder': 'Accord parfait',
  'Harmony Builder: line': 'Un défi d’harmonie réussi',
  'Harmony Builder: how': 'Réussis n’importe quel défi d’harmonie',
  'Agile Voice': 'Voix agile',
  'Agile Voice: line': 'Un défi d’agilité réussi',
  'Agile Voice: how': 'Réussis n’importe quel défi d’agilité',
  'Full Spectrum': 'Du grave à l’aigu',
  'Full Spectrum: line': 'Un défi de tessiture réussi',
  'Full Spectrum: how': 'Réussis n’importe quel défi de tessiture',
  // Said of what is done with finesse. `Nuances` are the loud and the soft.
  'Dynamic Control': 'Tout en nuances',
  'Dynamic Control: line': 'Un défi de nuances réussi',
  'Dynamic Control: how': 'Réussis n’importe quel défi de nuances',
  // To answer right away.
  'Echo Artist': 'Du tac au tac',
  'Echo Artist: line': 'Un défi de question-réponse réussi',
  'Echo Artist: how': 'Réussis n’importe quel défi de question-réponse',

  // ── Challenges and streaks ──
  'First Steps': 'Premiers pas',
  'First Steps: line': 'Premier défi réussi',
  'First Steps: how': 'Réussis 1\u00a0défi',
  // The passion an artist has, which is a fire.
  'On Fire': 'Le feu sacré',
  'On Fire: line': '7\u00a0jours d’entraînement d’affilée',
  'On Fire: how': 'Entraîne-toi 7\u00a0jours d’affilée',
  // Without a rest: a theater's day off is its `relâche`.
  'Streak Master': 'Sans relâche',
  'Streak Master: line': '14\u00a0jours d’entraînement d’affilée',
  'Streak Master: how': 'Entraîne-toi 14\u00a0jours d’affilée',
  // A shower of stars.
  'All Star': 'Pluie d’étoiles',
  'All Star: line': 'Tous les badges de bronze obtenus, sauf celui de Legend',
  'All Star: how': 'Obtiens tous les badges de bronze, sauf celui de Legend',

  // ── A place on a Legend's board ──
  // A `deuxième voix` is a duet's second part, so the metal says the place.
  'First Voice': 'Voix d’or',
  'First Voice: line': 'Première place au classement d’une mélodie Legend',
  'First Voice: how':
    'Finis à la première place d’une mélodie Legend, à la clôture du classement',
  'Second Voice': 'Voix d’argent',
  'Second Voice: line': 'Deuxième place au classement d’une mélodie Legend',
  'Second Voice: how':
    'Finis à la deuxième place d’une mélodie Legend, à la clôture du classement',
  'Third Voice': 'Voix de bronze',
  'Third Voice: line': 'Troisième place au classement d’une mélodie Legend',
  'Third Voice: how':
    'Finis à la troisième place d’une mélodie Legend, à la clôture du classement',
} satisfies Translation<BadgesMessages>)
