// ============================================================
// The seek bar, in Italian (it-IT): its name
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ScrubberMessages } from './scrubber.messages'

export const MESSAGES = registerCatalog('i18n:scrubber.it', {
  position: 'Posizione di riproduzione',
} satisfies Translation<ScrubberMessages>)
