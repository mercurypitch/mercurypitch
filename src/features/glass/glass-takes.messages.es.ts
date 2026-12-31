// ============================================================
// Break glass with your voice, the takes, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). `Añicos` on the take that broke the glass needs no agreement:
// the glass broke, not the take.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassTakesMessages } from './glass-takes.messages'

export const MESSAGES = registerCatalog('i18n:glass-takes.es', {
  takes: 'Tus tomas grabadas',

  // ── On a card ──
  take: 'Toma {n}',
  shattered: 'Añicos',
  seconds: '{n}\u00a0s',
  play: select({
    play: 'Reproducir la toma {n}',
    pause: 'Pausar la toma {n}',
  }),
  keep: select({
    idle: 'Guardar',
    saving: 'Guardando…',
    saved: 'Guardada',
    error: 'Reintentar',
  }),
  keepName: select({
    keep: 'Guardar la toma {n} en el historial de voz',
    kept: 'Toma {n} guardada en el historial de voz',
    retry: 'Reintentar guardar la toma {n} en el historial de voz',
  }),
  remove: 'Eliminar la toma {n}',
  removeHint: 'Eliminar esta toma (tus resultados se quedan)',
  slowSave:
    'Se sigue guar\u00addando: la primera vez tras una actuali\u00adzación se reordenan las graba\u00adciones de este dispo\u00adsitivo. Puede tardar un minuto; no se pierde nada.',

  // ── Notices, after Keep ──
  kept: 'Toma guardada en Escúchate, en este\u00a0dispositivo.',
  noRoom:
    'En este dispositivo, al navegador no le queda espacio para guardar la toma. Exporta grabaciones o libera espacio y vuelve a intentarlo.',
  notKept:
    'No se ha podido guardar la toma. La copia de esta sesión sigue aquí: vuelve a intentarlo antes de salir de la\u00a0página.',
} satisfies Translation<GlassTakesMessages>)
