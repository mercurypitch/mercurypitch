// ============================================================
// The onboarding's skip question, in Italian (it-IT)
// ============================================================
//
// The web intro asks the same question, so its Italian, once it has one,
// uses these words (docs/i18n/glossary-it.md has the terms).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SkipAskMessages } from './skip-ask.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-skip-ask.it', {
  title: 'Saltare l’impronta vocale?',
  // The store listing's sentence.
  body: 'Circa 20\u00a0secondi di canto ti danno la tua estensione, l’impronta vocale e la voce gemella.',
  // With its "No": alone, the word can also mean "go ahead".
  keep: 'No, continua',
  skip: 'Sì, salta',
} satisfies Translation<SkipAskMessages>)
