// ============================================================
// Contour, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A way has its verb on a pad and alone (`Sube`), and a noun inside a
// sentence: `Era una subida`, `te ha sonado a una bajada`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDrillMessages } from './contour-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dirección',
  description:
    'Dos sonidos rápidos: ¿el segundo sube, baja o es igual? Es fácil hasta que las diferencias se encogen: en el nivel más alto son de un cuarto de tono o menos, y ahí seguir el contorno ya es distinguir dos sonidos casi iguales.',

  // ── Before a run ──
  prompt: 'Dos sonidos rápidos. ¿Hacia dónde ha ido el segundo?',

  // ── The answer is due ──
  question: '¿Hacia dónde ha ido?',

  // ── The answer, in the verdict and after it ──
  alone: select({ up: 'Sube', down: 'Baja', same: 'Igual' }),
  inLine: select({
    up: 'una subida',
    down: 'una bajada',
    same: 'una nota repetida',
  }),

  // ── After a miss ──
  compareAnswer: select({
    up: 'la subida',
    down: 'la bajada',
    same: 'la nota repetida',
  }),
  comparePick: select({
    up: 'una subida',
    down: 'una bajada',
    same: 'una nota repetida',
  }),
} satisfies Translation<ContourDrillMessages>)
