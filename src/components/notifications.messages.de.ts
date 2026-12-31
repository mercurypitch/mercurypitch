// ============================================================
// The notices in the corner of a page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NotificationsMessages } from './notifications.messages'

export const MESSAGES = registerCatalog('i18n:notifications.de', {
  name: 'Mitteilungen',
  dismiss: 'Mitteilung schließen',
} satisfies Translation<NotificationsMessages>)
