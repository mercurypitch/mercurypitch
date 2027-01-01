// ============================================================
// The switch for controls that hide, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HideControlsMessages } from './hide-controls.messages'

export const MESSAGES = registerCatalog('i18n:hide-controls.fr', {
  singing: 'Chant',
  hideControls: 'Masquer les commandes en chantant',
} satisfies Translation<HideControlsMessages>)
