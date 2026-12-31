// ============================================================
// The Ear Quiz's offer in the app, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { QuizOfferMessages } from './quiz-offer.messages'

export const MESSAGES = registerCatalog('i18n:ear-quiz-offer.fr', {
  ask: 'Tu as l’oreille fine\u00a0?',
  what: 'Ear Quiz · environ\u00a03\u00a0min',
  mention: 'Tu as l’oreille fine\u00a0? Fais l’Ear\u00a0Quiz',
  close: 'Fermer l’invitation à l’Ear Quiz',
} satisfies Translation<QuizOfferMessages>)
