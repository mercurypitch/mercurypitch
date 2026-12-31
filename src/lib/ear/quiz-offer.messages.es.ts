// ============================================================
// The Ear Quiz's offer in the app, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { QuizOfferMessages } from './quiz-offer.messages'

export const MESSAGES = registerCatalog('i18n:ear-quiz-offer.es', {
  ask: '¿Tienes buen oído?',
  what: 'Ear Quiz · unos\u00a03\u00a0min',
  mention: '¿Tienes buen oído? Haz el Ear\u00a0Quiz',
  close: 'Cerrar la propuesta del Ear Quiz',
} satisfies Translation<QuizOfferMessages>)
