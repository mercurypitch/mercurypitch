// ============================================================
// The onboarding's skip question, in German (de-DE)
// ============================================================
//
// The web intro asks the same question, so its German, once it has one,
// uses these words (docs/i18n/glossary-de.md has the terms).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SkipAskMessages } from './skip-ask.messages'

export const MESSAGES = registerCatalog('i18n:onboarding-skip-ask.de', {
  title: 'Stimmabdruck überspringen?',
  body: 'Sing etwa 20 Sekunden, und du hast deinen Stimmumfang, deinen Stimmabdruck und deinen Stimmzwilling.',
  // With its "Nein": alone, the word can also mean "go ahead".
  keep: 'Nein, weitermachen',
  skip: 'Ja, überspringen',
} satisfies Translation<SkipAskMessages>)
