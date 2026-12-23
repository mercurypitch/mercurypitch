// ============================================================
// The seek bar, in German (de-DE): its name
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ScrubberMessages } from './scrubber.messages'

export const MESSAGES = registerCatalog('i18n:scrubber.de', {
  position: 'Wiedergabeposition',
} satisfies Translation<ScrubberMessages>)
