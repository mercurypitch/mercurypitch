// ============================================================
// The two stores' chips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// badges' words are the stores' own: each writes its badge in Spanish.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StoreChipsMessages } from './store-chips.messages'

export const MESSAGES = registerCatalog('i18n:store-chips.es', {
  name: 'Apps de MercuryPitch para el teléfono',
  soon: 'Próximamente',
  soonName:
    'Próximamente: {store}. Se abre un vídeo de la app en YouTube, en una pestaña nueva.',
  badge: select({
    'app-store': 'Consíguelo en el App Store',
    'google-play': 'Disponible en Google Play',
  }),
} satisfies Translation<StoreChipsMessages>)
