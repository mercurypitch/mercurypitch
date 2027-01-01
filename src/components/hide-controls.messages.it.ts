// ============================================================
// The switch for controls that hide, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HideControlsMessages } from './hide-controls.messages'

export const MESSAGES = registerCatalog('i18n:hide-controls.it', {
  singing: 'Canto',
  hideControls: 'Nascondi i controlli mentre canti',
} satisfies Translation<HideControlsMessages>)
