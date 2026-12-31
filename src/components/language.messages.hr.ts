// ============================================================
// The Language screen, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LanguageMessages } from './language.messages'

export const MESSAGES = registerCatalog('i18n:language.hr', {
  title: 'Jezik (Language)',
  matchPhone: 'Kao na telefonu ({language})',
  matchIPad: 'Kao na iPadu ({language})',
  matchTablet: 'Kao na tabletu ({language})',
  inProgress: 'Prijevod je u izradi. Neke stranice su još na\u00a0engleskom.',
} satisfies Translation<LanguageMessages>)
