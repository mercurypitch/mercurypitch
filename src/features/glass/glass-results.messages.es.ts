// ============================================================
// Break glass with your voice, the results, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). `En la nota` is the best lock: the longest time the voice
// stayed on it. `Cristal intacto` is the room's `Integridad`, and names what
// is still whole.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassResultsMessages } from './glass-results.messages'

export const MESSAGES = registerCatalog('i18n:glass-results.es', {
  outcome: select({
    broke: 'el cristal ha cedido',
    held: 'esta vez el cristal ha\u00a0aguantado',
  }),
  firstTry: 'Hecho añicos a la\u00a0primera',
  onRep: 'Hecho añicos en la\u00a0ronda\u00a0{rep}',
  waiting: 'El {note} te sigue esperando',

  // ── The numbers of the last rep ──
  target: 'Objetivo',
  reps: 'Rondas',
  precision: 'Desviación',
  bestLock: 'En la nota',
  integrity: 'Cristal intacto',

  tighter:
    'Un {percent} más cerca de la nota que en la ronda 1. Repetir ha dado resultado.',
  newGlass:
    'Las grietas son de verdad, pero cada sesión empieza con un cristal nuevo.',

  // ── Buttons ──
  share: 'Compartir la tarjeta',
  copy: 'Copiar la tarjeta',
  copyHint: 'Copiar la imagen de la tarjeta al portapapeles',
  story: select({
    on: 'Formato de historia: activado',
    off: 'Formato de historia: desactivado',
  }),
  storyHint:
    'Exportar una tarjeta vertical de 9:16, para historias, en lugar de la cuadrada',
  again: 'Volver a cantar',
  train: 'Entrenar en MercuryPitch',
} satisfies Translation<GlassResultsMessages>)
