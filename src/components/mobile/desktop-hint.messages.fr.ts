// ============================================================
// The line for a computer under a phone's sheet, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DesktopHintMessages } from './desktop-hint.messages'

export const MESSAGES = registerCatalog('i18n:desktop-hint.fr', {
  studio:
    'Le studio complet est sur ordinateur\u00a0: éditeur piano roll, analyse de la voix et mixage des\u00a0pistes.',
  copyLink: 'Copier le lien',
  copied: 'Lien copié. Ouvre-le sur ton ordinateur',
} satisfies Translation<DesktopHintMessages>)
