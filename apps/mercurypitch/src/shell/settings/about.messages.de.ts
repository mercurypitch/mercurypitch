// ============================================================
// The About screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// privacy notice and the terms stay in English, and their rows say so.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AboutMessages } from './about.messages'

export const MESSAGES = registerCatalog(
  'i18n:about.de',
  {
    name: 'MercuryPitch',
    version: 'Version {version}',
    versionUnread: 'Version nicht verfügbar',
    // ── The rows ──
    privacyPolicy: 'Datenschutzhinweise (auf Englisch)',
    terms: 'Nutzungsbedingungen (auf Englisch)',
    accountDeletion: 'Löschung des Kontos',
    contact: 'Kontakt',
    licenses: 'Lizenzen und Nachweise',
  } satisfies Translation<AboutMessages>,
  { sameAsEnglish: ['name', 'version'] },
)
