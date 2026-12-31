// ============================================================
// The notices in the corner of a page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NotificationsMessages } from './notifications.messages'

export const MESSAGES = registerCatalog('i18n:notifications.es', {
  name: 'Notificaciones',
  dismiss: 'Cerrar la notificación',
} satisfies Translation<NotificationsMessages>)
