// ============================================================
// The Ear Lab stage's own words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A trial and a round are both `la question`, and the two ways to answer are
// where the answer is given: `sur les touches`, `au micro`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStageMessages } from './ear-stage.messages'

export const MESSAGES = registerCatalog('i18n:ear-stage.fr', {
  begin: 'Lancer',

  autoAdvance: 'Suite automatique',
  autoAdvanceOn:
    'Suite automatique activée\u00a0: la question suivante arrive après la solution',
  autoAdvanceOff:
    'Suite automatique désactivée\u00a0: chaque solution attend «\u00a0Suivant\u00a0»',

  phraseSoFar: 'Ta réponse jusqu’ici',
  micSoFar: 'Ce que le micro a entendu jusqu’ici',
  phraseCount: plural({
    one: '{count}\u00a0sur\u00a0{n}',
    many: '{count}\u00a0sur\u00a0{n}',
    other: '{count}\u00a0sur\u00a0{n}',
  }),
  takeOneBack: 'Effacer la dernière note',
  topRung:
    '8 est à nouveau la maison, une octave plus haut\u00a0: tout en haut de la gamme.',

  answerTap: 'Sur les touches',
  answerSing: 'Au micro',
  useTap: 'Répondre sur les touches',
} satisfies Translation<EarStageMessages>)
