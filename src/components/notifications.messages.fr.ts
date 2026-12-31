// ============================================================
// The notices in the corner of a page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NotificationsMessages } from './notifications.messages'

export const MESSAGES = registerCatalog(
  'i18n:notifications.fr',
  {
    name: 'Notifications',
    dismiss: 'Fermer la notification',
  } satisfies Translation<NotificationsMessages>,
  { sameAsEnglish: ['name'] },
)
