// ============================================================
// The onboarding's skip question, in French (fr-FR)
// ============================================================
//
// The web intro asks the same question, so its French, once it has one,
// uses these words (docs/i18n/glossary-fr.md has the terms).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SkipAskMessages } from './skip-ask.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-skip-ask.fr', {
  title: 'Passer l’empreinte vocale\u00a0?',
  body: 'Chante environ 20 secondes et tu auras ta tessiture, ton empreinte vocale et ta voix jumelle.',
  // With its "Non": alone, the word can also mean "go ahead".
  keep: 'Non, continuer',
  skip: 'Oui, passer',
} satisfies Translation<SkipAskMessages>)
