// ============================================================
// What a drill of the Ear Lab says of a refused microphone, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarMicRefusedMessages } from './mic-refused.messages'

export const MESSAGES = registerCatalog('i18n:ear-mic-refused.fr', {
  refused:
    'Le micro est désactivé pour Mercury Pitch, donc rien n’a commencé. Active-le dans les réglages et recommence, ou réponds sur les\u00a0touches.',
} satisfies Translation<EarMicRefusedMessages>)
