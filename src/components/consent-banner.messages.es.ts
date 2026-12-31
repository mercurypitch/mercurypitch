// ============================================================
// The cookie banner and Cookie settings, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). A
// legal text: each line says what the English says, no more and no less, and
// neither answer sounds like the better one.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConsentBannerMessages } from './consent-banner.messages'

export const MESSAGES = registerCatalog('i18n:consent-banner.es', {
  name: 'Consentimiento de cookies',
  ask: 'Nos gustaría usar cookies de Google para medir el rendimiento de nuestros anuncios y ver cómo se usa el sitio.',
  onDevice:
    'La detección del tono se hace en tu dispositivo, elijas lo que elijas.',
  privacyNotice: 'Aviso de\u00a0privacidad',
  decline: 'Rechazar',
  accept: 'Aceptar',

  // ── Cookie settings ──
  close: 'Cerrar los ajustes de cookies',
  unchosen: 'Aún no has elegido nada para este sitio.',
  accepted: 'Aceptaste las cookies el {date}.',
  declined: 'Rechazaste las cookies el {date}.',
  acceptedUndated: 'Has aceptado las cookies en este sitio.',
  declinedUndated: 'Has rechazado las cookies en este sitio.',
  off: 'Las cookies de Google están desactivadas en este sitio.',
} satisfies Translation<ConsentBannerMessages>)
