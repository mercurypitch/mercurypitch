// ============================================================
// The weekly Check-up by name, in German (de-DE)
// ============================================================
//
// A `Check` is a quick look at how something is doing. The `Check-up` and the
// `Vorsorge` are a doctor's (docs/i18n/glossary-de.md, section 4.9).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CheckUpNameMessages } from './check-up-name.messages'

export const MESSAGES = registerCatalog('i18n:check-up-name.de', {
  weekly: 'Wochen-Check',
} satisfies Translation<CheckUpNameMessages>)
