// ============================================================
// The Ear Quiz's offer in the app, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { QuizOfferMessages } from './quiz-offer.messages'

export const MESSAGES = registerCatalog('i18n:ear-quiz-offer.it', {
  ask: 'Che orecchio hai?',
  what: 'Ear Quiz · circa\u00a03\u00a0min',
  mention: 'Che orecchio hai? Fai l’Ear\u00a0Quiz',
  close: 'Chiudi l’invito all’Ear Quiz',
} satisfies Translation<QuizOfferMessages>)
