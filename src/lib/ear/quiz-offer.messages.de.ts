// ============================================================
// The Ear Quiz's offer in the app, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { QuizOfferMessages } from './quiz-offer.messages'

export const MESSAGES = registerCatalog('i18n:ear-quiz-offer.de', {
  ask: 'Wie fein ist dein Gehör?',
  what: 'Ear Quiz · etwa\u00a03\u00a0min',
  mention: 'Wie fein ist dein Gehör? Mach das Ear\u00a0Quiz',
  close: 'Hinweis auf das Ear Quiz schließen',
} satisfies Translation<QuizOfferMessages>)
