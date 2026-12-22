// ============================================================
// The Long note demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:long-note-demo.es', {
  // ── The tooltips, in the order they come ──
  lineYours: 'Esta línea es tu nota: {note}.',
  lineNote: 'Esta línea es la nota: {note}.',
  stops: 'Fuera de la línea, deja de llenarse.',
  breath: 'La nota acaba si respiras.',
  fills: 'Quédate en la línea y seguirá llenándose.',
  twelve: '12 segundos en la línea lo llenan hasta la mitad.',
  steady: 'Después se llena hasta arriba según lo estable que cantes.',
  // Short: a longer line is squeezed between the lantern's handle and
  // `Omitir`, which is wider than "Skip".
  score: 'Más estable, más puntos.',

  // ── The room's own words beside the demo kit's ──
  fast: 'x4',
  fastLabel: 'Cuatro veces más rápido',
  micHint: 'Toca el micrófono y luego mantén tu nota.',
} satisfies Translation<LongNoteDemoMessages>)
