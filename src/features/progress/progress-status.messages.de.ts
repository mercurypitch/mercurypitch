// ============================================================
// The Progress record's reading, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ProgressStatusMessages } from './progress-status.messages'

export const MESSAGES = registerCatalog('i18n:progress-status.de', {
  failed:
    '„Fortschritt“ konnte nicht geladen werden. Alles, was du geübt hast, ist unverändert gespeichert.',
  partial: '{what}. Was verfügbar ist, siehst du weiterhin.',
  partialTwo: '{first}. {second}. Was verfügbar ist, siehst du weiterhin.',
  partialUnnamed: 'Einige neue Daten konnten nicht geladen werden.',
} satisfies Translation<ProgressStatusMessages>)
