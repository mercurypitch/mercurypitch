// ============================================================
// The notices in the corner of a page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NotificationsMessages } from './notifications.messages'

export const MESSAGES = registerCatalog('i18n:notifications.it', {
  name: 'Notifiche',
  dismiss: 'Chiudi la notifica',
} satisfies Translation<NotificationsMessages>)
