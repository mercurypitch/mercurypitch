// ============================================================
// The onboarding's skip question, in Croatian (hr-HR)
// ============================================================
//
// The web intro asks the same question, so its Croatian, once it has one,
// uses these words (docs/i18n/glossary-hr.md has the terms).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SkipAskMessages } from './skip-ask.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-skip-ask.hr', {
  title: 'Preskočiti otisak glasa?',
  body: 'Pjevaj oko 20\u00a0sekundi i\u00a0dobit ćeš svoj raspon, otisak glasa i\u00a0glas\u00a0blizanac.',
  // With its "Ne": alone, the word can also mean "go ahead".
  keep: 'Ne, nastavi',
  skip: 'Da, preskoči',
} satisfies Translation<SkipAskMessages>)
