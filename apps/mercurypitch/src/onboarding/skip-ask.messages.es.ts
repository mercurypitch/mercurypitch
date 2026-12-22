// ============================================================
// The onboarding's skip question, in Spanish (es-ES)
// ============================================================
//
// The web intro asks the same question, so its Spanish, once it has one,
// uses these words (docs/i18n/glossary-es.md has the terms).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SkipAskMessages } from './skip-ask.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-skip-ask.es', {
  title: '¿Omitir tu huella vocal?',
  body: 'Canta unos 20 segundos y tendrás tu rango, tu huella vocal y tu voz gemela.',
  // With its "No": alone, the word can also mean "go ahead".
  keep: 'No, seguir',
  skip: 'Sí, omitir',
} satisfies Translation<SkipAskMessages>)
