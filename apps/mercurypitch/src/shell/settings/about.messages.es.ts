// ============================================================
// The About screen, in Spanish (es-ES): the version and the links
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// privacy notice and the terms stay in English, and their rows say so.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AboutMessages } from './about.messages'

export const MESSAGES = registerCatalog(
  'i18n:about.es',
  {
    name: 'MercuryPitch',
    version: 'Versión {version}',
    versionUnread: 'Versión no disponible',
    // ── The rows ──
    privacyPolicy: 'Aviso de privacidad (en inglés)',
    terms: 'Términos de uso (en inglés)',
    accountDeletion: 'Eliminación de la cuenta',
    contact: 'Contacto',
    licenses: 'Licencias y créditos',
  } satisfies Translation<AboutMessages>,
  { sameAsEnglish: ['name'] },
)
