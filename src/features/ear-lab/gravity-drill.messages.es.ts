// ============================================================
// Gravity's own words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The question is about a note, so its counts are feminine (`las doce`).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GravityDrillMessages } from './gravity-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-gravity-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · escala cromática',
  description:
    'Una cadencia fija la tonalidad y suena una nota (cualquiera de las doce, no solo las de la escala). Di cuál es: las siete de la escala, por su número; las demás, según hacia dónde tiran (♭2, ♭3, ♯4, ♭6, ♭7). Las respuestas en pantalla cuentan para el índice de Gravedad, y al azar se acierta una de cada doce; las cantadas o tocadas llevan un índice aparte y nunca cambian la dificultad de las preguntas.',

  // ── Before a run ──
  prompt: 'Una cadencia y después una nota (cualquiera de las doce). ¿Cuál?',
  promptOf: 'Una cadencia y después una nota ({list}). ¿Cuál?',

  // ── The answer is due ──
  question: '¿Cuál de las doce era?',
  questionOf: select({
    '2': '¿Cuál de las dos era?',
    '3': '¿Cuál de las tres era?',
    '4': '¿Cuál de las cuatro era?',
    '5': '¿Cuál de las cinco era?',
    '6': '¿Cuál de las seis era?',
    '7': '¿Cuál de las siete era?',
    '8': '¿Cuál de las ocho era?',
    '9': '¿Cuál de las nueve era?',
    '10': '¿Cuál de las diez era?',
    '11': '¿Cuál de las once era?',
  }),
  questionOfMany: plural({
    one: '¿Cuál de las {n} era?',
    many: '¿Cuál de las {n} era?',
    other: '¿Cuál de las {n} era?',
  }),
} satisfies Translation<GravityDrillMessages>)
