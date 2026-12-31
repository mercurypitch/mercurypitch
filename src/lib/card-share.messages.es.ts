// ============================================================
// A picture that was shared, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Every line speaks of `la imagen`, which is true of each page's card. The
// two buttons are named as the pages have them: `Compartir`, `Copiar enlace`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CardShareMessages } from './card-share.messages'

export const MESSAGES = registerCatalog('i18n:card-share.es', {
  shared: '¡Imagen compartida!',
  // Two rows under the quiz's buttons, as in English.
  'downloaded-link-copied':
    'Imagen guardada y enlace copiado. Pégalo al\u00a0lado.',
  linkNotCopied: 'Imagen guardada. Falta el enlace: usa\u00a0«Copiar enlace».',
  downloaded: 'Imagen guardada. Publícala donde\u00a0quieras.',
  copied: '¡Imagen copiada al portapapeles!',
  unsupported: 'Aquí no se puede copiar. Usa\u00a0«Compartir».',
  failed: 'No se ha podido copiar. Usa\u00a0«Compartir».',
} satisfies Translation<CardShareMessages>)
