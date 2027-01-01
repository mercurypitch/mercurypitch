// ============================================================
// The switch for controls that hide, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HideControlsMessages } from './hide-controls.messages'

export const MESSAGES = registerCatalog('i18n:hide-controls.hr', {
  singing: 'Pjevanje',
  hideControls: 'Sakrij kontrole dok pjevaš',
} satisfies Translation<HideControlsMessages>)
