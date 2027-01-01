// ============================================================
// The switch for controls that hide, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HideControlsMessages } from './hide-controls.messages'

export const MESSAGES = registerCatalog('i18n:hide-controls.es', {
  singing: 'Canto',
  hideControls: 'Ocultar controles al cantar',
} satisfies Translation<HideControlsMessages>)
