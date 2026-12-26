// ============================================================
// The About screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The policy and the terms open in English, so their rows say so.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AboutMessages } from './about.messages'

export const MESSAGES = registerCatalog(
  'i18n:about.it',
  {
    name: 'MercuryPitch',
    version: 'Versione {version}',
    versionUnread: 'Versione non disponibile',
    // ── The rows ──
    privacyPolicy: 'Privacy (in\u00a0inglese)',
    terms: 'Termini di utilizzo (in\u00a0inglese)',
    accountDeletion: 'Eliminazione dell’account',
    contact: 'Contatti',
    licenses: 'Licenze e crediti',
  } satisfies Translation<AboutMessages>,
  { sameAsEnglish: ['name'] },
)
