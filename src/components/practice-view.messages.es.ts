// ============================================================
// The Piano room's two views, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeViewMessages } from './practice-view.messages'

export const MESSAGES = registerCatalog('i18n:practice-view.es', {
  lanes: 'Carriles de tono en directo que muestran si vas a tiempo',
  score: 'Partitura legible, sincronizada con la reproducción',

  views: 'Vista de las notas',
  melody: 'Melodía',
  melodyTip: 'Mostrar la guía de la melodía en movimiento',
  notation: 'Partitura',
  notationTip: 'Mostrar la notación musical',
} satisfies Translation<PracticeViewMessages>)
