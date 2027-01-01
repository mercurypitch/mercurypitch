// ============================================================
// The line for a computer under a phone's sheet, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DesktopHintMessages } from './desktop-hint.messages'

export const MESSAGES = registerCatalog('i18n:desktop-hint.es', {
  studio:
    'En el ordenador tienes el estudio completo: editor de piano roll, análisis de la voz y mezcla de\u00a0pistas.',
  copyLink: 'Copiar enlace',
  copied: 'Enlace copiado. Ábrelo en tu\u00a0ordenador',
} satisfies Translation<DesktopHintMessages>)
