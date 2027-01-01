// ============================================================
// The button behind the microphone's hint, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicInsightHintMessages } from './mic-insight-hint.messages'

export const MESSAGES = registerCatalog('i18n:mic-insight-hint.it', {
  dontShowAgain: 'Non mostrare più',
} satisfies Translation<MicInsightHintMessages>)
