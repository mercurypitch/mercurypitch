// ============================================================
// Leap, the drill, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// An interval inside a sentence takes its article: `C’était une quinte.`,
// `tu as entendu un triton`. `Juste` is left out of the fourth and the fifth,
// as a musician leaves it out.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapDrillMessages } from './leap-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-leap-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · intervalle',
  description:
    'Deux notes, une distance. Nomme l’intervalle. Un exercice de vocabulaire, en complément\u00a0: «\u00a0Maison\u00a0» fait travailler l’oreille qui te sert dans la vraie musique, et «\u00a0Saut\u00a0» met un nom sur les distances qu’elle y rencontre.',

  // ── Before a run ──
  prompt: 'Deux notes. Nomme la distance entre\u00a0elles.',

  // ── The answer is due ──
  question: 'C’était quel intervalle\u00a0?',

  // ── An interval in a sentence ──
  inLine: select({
    'leap:m2': 'une seconde mineure',
    'leap:M2': 'une seconde majeure',
    'leap:m3': 'une tierce mineure',
    'leap:M3': 'une tierce majeure',
    'leap:P4': 'une quarte',
    'leap:TT': 'un triton',
    'leap:P5': 'une quinte',
    'leap:m6': 'une sixte mineure',
    'leap:M6': 'une sixte majeure',
    'leap:m7': 'une septième mineure',
    'leap:M7': 'une septième majeure',
    'leap:P8': 'une octave',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'leap:m2': 'la seconde mineure',
    'leap:M2': 'la seconde majeure',
    'leap:m3': 'la tierce mineure',
    'leap:M3': 'la tierce majeure',
    'leap:P4': 'la quarte',
    'leap:TT': 'le triton',
    'leap:P5': 'la quinte',
    'leap:m6': 'la sixte mineure',
    'leap:M6': 'la sixte majeure',
    'leap:m7': 'la septième mineure',
    'leap:M7': 'la septième majeure',
    'leap:P8': 'l’octave',
  }),
  comparePick: select({
    'leap:m2': 'une seconde mineure',
    'leap:M2': 'une seconde majeure',
    'leap:m3': 'une tierce mineure',
    'leap:M3': 'une tierce majeure',
    'leap:P4': 'une quarte',
    'leap:TT': 'un triton',
    'leap:P5': 'une quinte',
    'leap:m6': 'une sixte mineure',
    'leap:M6': 'une sixte majeure',
    'leap:m7': 'une septième mineure',
    'leap:M7': 'une septième majeure',
    'leap:P8': 'une octave',
  }),
  wider: select({
    '1': 'Un demi-ton de plus que ta\u00a0réponse.',
    '2': 'Deux demi-tons de plus que ta\u00a0réponse.',
    '3': 'Trois demi-tons de plus que ta\u00a0réponse.',
    '4': 'Quatre demi-tons de plus que ta\u00a0réponse.',
    '5': 'Cinq demi-tons de plus que ta\u00a0réponse.',
    '6': 'Six demi-tons de plus que ta\u00a0réponse.',
    '7': 'Sept demi-tons de plus que ta\u00a0réponse.',
    '8': 'Huit demi-tons de plus que ta\u00a0réponse.',
    '9': 'Neuf demi-tons de plus que ta\u00a0réponse.',
    '10': 'Dix demi-tons de plus que ta\u00a0réponse.',
    '11': 'Onze demi-tons de plus que ta\u00a0réponse.',
  }),
  narrower: select({
    '1': 'Un demi-ton de moins que ta\u00a0réponse.',
    '2': 'Deux demi-tons de moins que ta\u00a0réponse.',
    '3': 'Trois demi-tons de moins que ta\u00a0réponse.',
    '4': 'Quatre demi-tons de moins que ta\u00a0réponse.',
    '5': 'Cinq demi-tons de moins que ta\u00a0réponse.',
    '6': 'Six demi-tons de moins que ta\u00a0réponse.',
    '7': 'Sept demi-tons de moins que ta\u00a0réponse.',
    '8': 'Huit demi-tons de moins que ta\u00a0réponse.',
    '9': 'Neuf demi-tons de moins que ta\u00a0réponse.',
    '10': 'Dix demi-tons de moins que ta\u00a0réponse.',
    '11': 'Onze demi-tons de moins que ta\u00a0réponse.',
  }),
} satisfies Translation<LeapDrillMessages>)
