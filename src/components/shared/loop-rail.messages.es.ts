// ============================================================
// The loop rails, in Spanish (es-ES): a song's timeline and its A-B loop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LoopRailMessages } from './loop-rail.messages'

export const MESSAGES = registerCatalog('i18n:loop-rail.es', {
  // ── The loop's two markers ──
  loopStart: 'Marca de inicio del bucle',
  loopEnd: 'Marca de final del bucle',
  markerValue: plural({
    one: '{n} tiempo',
    many: '{n} de tiempos',
    other: '{n} tiempos',
  }),
  dragStart: 'Arrastra para mover el inicio del bucle (A)',
  dragEnd: 'Arrastra para mover el final del bucle (B)',

  // ── The timeline ──
  seek: 'Ir a un punto de la canción',
  position: 'Posición en la canción',

  // ── The close-up of the loop ──
  lens: 'Editor ampliado del bucle A B',
  lensLabel: 'Detalle A-B',
  focus: 'Ver el bucle A B en detalle',
  focusTitle: 'Ver A-B en detalle',
  unfocus: 'Cerrar el editor ampliado del bucle',
  unfocusTitle: 'Canción entera',
} satisfies Translation<LoopRailMessages>)
