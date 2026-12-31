// ============================================================
// The notices in the corner of a page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NotificationsMessages } from './notifications.messages'

export const MESSAGES = registerCatalog('i18n:notifications.hr', {
  name: 'Obavijesti',
  dismiss: 'Zatvori obavijest',
} satisfies Translation<NotificationsMessages>)
