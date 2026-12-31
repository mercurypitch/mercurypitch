// ============================================================
// About, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The two legal pages are in English, and their rows say so.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AboutMessages } from './about.messages'

export const MESSAGES = registerCatalog(
  'i18n:about.hr',
  {
    name: 'MercuryPitch',
    version: 'Verzija {version}',
    versionUnread: 'Verzija nije dostupna',
    // ── The rows ──
    privacyPolicy: 'Privatnost (na\u00a0engleskom)',
    terms: 'Uvjeti korištenja (na\u00a0engleskom)',
    accountDeletion: 'Brisanje računa',
    contact: 'Kontakt',
    licenses: 'Licence i zahvale',
  } satisfies Translation<AboutMessages>,
  { sameAsEnglish: ['name'] },
)
