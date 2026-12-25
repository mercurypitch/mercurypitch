// ============================================================
// The Language screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LanguageMessages } from './language.messages'

export const MESSAGES = registerCatalog('i18n:language.de', {
  title: 'Sprache (Language)',
  matchPhone: 'Wie auf diesem Handy ({language})',
  matchIPad: 'Wie auf diesem iPad ({language})',
  matchTablet: 'Wie auf diesem Tablet ({language})',
  inProgress: 'Übersetzung in Arbeit. Einige Seiten sind noch auf Englisch.',
} satisfies Translation<LanguageMessages>)
