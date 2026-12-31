// ============================================================
// The Ear Quiz's offer in the app, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { QuizOfferMessages } from './quiz-offer.messages'

export const MESSAGES = registerCatalog('i18n:ear-quiz-offer.hr', {
  ask: 'Kakav sluh imaš?',
  what: 'Kviz za sluh · oko\u00a03\u00a0min',
  mention: 'Kakav sluh imaš? Riješi kviz za\u00a0sluh',
  close: 'Zatvori poziv na kviz za sluh',
} satisfies Translation<QuizOfferMessages>)
