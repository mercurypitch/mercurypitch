// ============================================================
// Home's and Gravity's line about a refused microphone, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarMicRefusedMessages } from './mic-refused.messages'

export const MESSAGES = registerCatalog('i18n:ear-mic-refused.de', {
  refused:
    'Das Mikrofon ist für Mercury Pitch ausgeschaltet, deshalb hat nichts begonnen. Schalte es in den Einstellungen ein und tippe noch mal auf „Starten“, oder antworte mit Tippen.',
} satisfies Translation<EarMicRefusedMessages>)
