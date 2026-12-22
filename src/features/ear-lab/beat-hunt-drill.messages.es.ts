// ============================================================
// Beat Hunt, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A pair `tiene batimientos`: `batir`, said of two tones, is a tuner's word.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { BeatHuntDrillMessages } from './beat-hunt-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-hunt-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · batimientos',
  description:
    'Dos pares de sonidos. Uno está afinado; en el otro, un sonido se desvía unos cents y aparecen batimientos: el volumen crece y mengua despacio, porque las dos ondas se juntan y se separan. Encuentra ese par. La desafinación se reduce hasta el batimiento más lento que tu oído aún capta. Ese número, en cents, es tu lectura.',

  // ── Before the first question ──
  prompt: 'Dos pares de sonidos. ¿Cuál tenía batimientos?',

  // ── The answer is due ──
  question: '¿Qué par tenía batimientos, el primero o el segundo?',
  padsName: '¿Qué par tenía batimientos?',
  pad: select({ first: 'El primero', second: 'El segundo' }),

  // ── The staircase's level ──
  caption: 'Desafinación',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Sí. Era el primer par: {rate} con {detune} de diferencia.',
    second: 'Sí. Era el segundo par: {rate} con {detune} de diferencia.',
  }),
  wrong: select({
    first:
      'Era el primer par: {rate} con {detune} de diferencia. La desafinación aumenta.',
    second:
      'Era el segundo par: {rate} con {detune} de diferencia. La desafinación aumenta.',
  }),
} satisfies Translation<BeatHuntDrillMessages>)
