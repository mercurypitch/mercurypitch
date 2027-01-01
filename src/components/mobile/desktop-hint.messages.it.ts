// ============================================================
// The line for a computer under a phone's sheet, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DesktopHintMessages } from './desktop-hint.messages'

export const MESSAGES = registerCatalog('i18n:desktop-hint.it', {
  studio:
    'Lo studio completo è sul computer: editor piano roll, analisi della voce e mixaggio delle\u00a0tracce.',
  copyLink: 'Copia il link',
  copied: 'Link copiato. Aprilo sul computer',
} satisfies Translation<DesktopHintMessages>)
