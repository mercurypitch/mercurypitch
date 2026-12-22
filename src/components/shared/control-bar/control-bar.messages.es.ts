// ============================================================
// The control bar, in Spanish (es-ES): its loop buttons, grip and steppers
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ControlBarMessages } from './control-bar.messages'

export const MESSAGES = registerCatalog('i18n:control-bar.es', {
  // ── The loop buttons ──
  setLoopStart: 'Marcar el inicio del bucle (A)',
  setLoopEnd: 'Marcar el final del bucle (B)',
  disableLoop: 'Desactivar el bucle',
  enableLoop: 'Activar el bucle',
  clearLoop: 'Borrar los puntos del bucle',

  // ── The bar's grip, and its hide and show buttons ──
  moveBar: 'Mover la barra de control',
  moveBarHow: 'Arrastra para moverla · toca para pasarla arriba o abajo',
  hideControls: 'Ocultar los controles',
  showControls: 'Mostrar los controles',

  // ── A number's up and down buttons ──
  increase: 'Aumentar',
  decrease: 'Reducir',
} satisfies Translation<ControlBarMessages>)
