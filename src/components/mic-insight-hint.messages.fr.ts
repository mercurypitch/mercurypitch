// ============================================================
// The button behind the microphone's hint, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicInsightHintMessages } from './mic-insight-hint.messages'

export const MESSAGES = registerCatalog('i18n:mic-insight-hint.fr', {
  dontShowAgain: 'Ne plus afficher',
} satisfies Translation<MicInsightHintMessages>)
