// ============================================================
// The switch for controls that hide, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HideControlsMessages } from './hide-controls.messages'

export const MESSAGES = registerCatalog('i18n:hide-controls.de', {
  singing: 'Singen',
  hideControls: 'Bedienung beim Singen ausblenden',
} satisfies Translation<HideControlsMessages>)
