// ============================================================
// The seek bar, in French (fr-FR): its name
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ScrubberMessages } from './scrubber.messages'

export const MESSAGES = registerCatalog('i18n:scrubber.fr', {
  position: 'Position de lecture',
} satisfies Translation<ScrubberMessages>)
