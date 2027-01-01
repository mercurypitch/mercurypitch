// ============================================================
// The TV's stage, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvStageMessages } from './tv-stage.messages'

export const MESSAGES = registerCatalog('i18n:tv-stage.es', {
  paused: 'En pausa',
  ready: 'Todo listo para cantar',
  next: 'Siguiente verso',
  press: select({
    phone: 'Toca «Reproducir» en tu teléfono para empezar',
    iPad: 'Toca «Reproducir» en tu iPad para empezar',
    tablet: 'Toca «Reproducir» en tu tableta para empezar',
  }),
  choose: select({
    phone: 'Elige una canción en tu teléfono',
    iPad: 'Elige una canción en tu iPad',
    tablet: 'Elige una canción en tu tableta',
  }),
  sing: 'Canta para puntuar',
  noVocals: 'Esta canción no tiene voz, así que no hay notas que seguir.',
} satisfies Translation<TvStageMessages>)
