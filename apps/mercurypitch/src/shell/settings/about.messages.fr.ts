// ============================================================
// The About screen, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The policy and the terms open in English, so their rows say so.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AboutMessages } from './about.messages'

export const MESSAGES = registerCatalog(
  'i18n:about.fr',
  {
    name: 'MercuryPitch',
    version: 'Version {version}',
    versionUnread: 'Version indisponible',
    // ── The rows ──
    privacyPolicy: 'Confidentialité (en\u00a0anglais)',
    terms: 'Conditions (en\u00a0anglais)',
    accountDeletion: 'Suppression du compte',
    contact: 'Contact',
    licenses: 'Licences et crédits',
  } satisfies Translation<AboutMessages>,
  { sameAsEnglish: ['name', 'version'] },
)
